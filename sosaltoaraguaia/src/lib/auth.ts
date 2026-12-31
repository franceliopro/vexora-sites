// Admin auth: PBKDF2 (100k iterations = Cloudflare Workers limit),
// session in D1, HttpOnly cookie, CSRF token per session.
import { getDb, getEnv } from './db';

const enc = new TextEncoder();
function b64(buf: ArrayBuffer | Uint8Array) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ''; bytes.forEach(b => s += String.fromCharCode(b));
  return btoa(s);
}
function unb64(s: string) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return `pbkdf2$100000$${b64(salt)}$${b64(bits)}`;
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [, iter, saltB64, hashB64] = String(stored || '').split('$');
  if (!saltB64 || !hashB64) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: unb64(saltB64), iterations: Math.min(parseInt(iter) || 100000, 100000), hash: 'SHA-256' }, key, 256);
  const a = new Uint8Array(bits), b = unb64(hashB64);
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
export function randomToken(bytes = 32) {
  return b64(crypto.getRandomValues(new Uint8Array(bytes))).replace(/[+/=]/g, '');
}
export async function createSession(userId: number) {
  const db = await getDb(); if (!db) throw new Error('Banco D1 não ligado');
  const id = randomToken(); const csrf = randomToken(24);
  await db.prepare(`INSERT INTO sessions(id,user_id,csrf_token,expires_at) VALUES(?,?,?,datetime('now','+7 days'))`)
    .bind(id, userId, csrf).run();
  return { id, csrf };
}
export function sessionCookie(id: string, secure: boolean) {
  return `sos_session=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}${secure ? '; Secure' : ''}`;
}
export async function currentUser(request: Request) {
  const db = await getDb(); if (!db) return null;
  const cookie = request.headers.get('cookie') || '';
  const id = cookie.match(/sos_session=([^;]+)/)?.[1];
  if (!id) return null;
  try {
    return await db.prepare(
      `SELECT u.id,u.name,u.email,u.role,u.must_change_password,u.permissions,s.csrf_token FROM sessions s JOIN users u ON u.id=s.user_id
       WHERE s.id=? AND s.expires_at>datetime('now') AND u.active=1`).bind(id).first();
  } catch { return null; }
}
export async function requireUser(request: Request) {
  const user = await currentUser(request);
  return user as any;
}
export function checkCsrf(request: Request, form: FormData, user: any) {
  return !!user && form.get('_csrf') === user.csrf_token;
}
export async function setupTokenOk(token: string) {
  const env = await getEnv();
  return !!env.ADMIN_SETUP_TOKEN && token.length > 0 && token === env.ADMIN_SETUP_TOKEN;
}
export async function userCount() {
  const db = await getDb(); if (!db) return -1;
  try { const r = await db.prepare('SELECT COUNT(*) n FROM users').first(); return r?.n ?? 0; }
  catch { return -1; }
}

// Permissões por módulo/ação. Super admin (Francélio) tem tudo.
// Módulos: posts, categories, pages, files, users. Ações: view, edit, delete.
export const MODULES = [
  { key: 'posts', label: 'Matérias' },
  { key: 'categories', label: 'Editorias' },
  { key: 'pages', label: 'Páginas' },
  { key: 'files', label: 'File Manager' },
  { key: 'banners', label: 'Banners da capa' },
  { key: 'users', label: 'Usuários e acessos' },
] as const;
export function isSuper(user: any) { return user?.role === 'super_admin'; }
export function can(user: any, module: string, action: 'view'|'edit'|'delete' = 'view') {
  if (!user) return false;
  if (isSuper(user)) return true;
  if (module === 'users') return false; // só super admin concede/mexe em acessos
  let perms: any = {};
  try { perms = JSON.parse(user.permissions || '{}'); } catch {}
  if (perms[module] && typeof perms[module] === 'object') return !!perms[module][action];
  // Padrões por papel quando nada foi configurado
  if (user.role === 'admin') return true;
  return action !== 'delete'; // editor: vê e edita, não exclui
}
export function guardPasswordChange(user: any, pathname: string) {
  return !!user?.must_change_password && !pathname.startsWith('/admin/trocar-senha') && !pathname.startsWith('/admin/logout');
}
