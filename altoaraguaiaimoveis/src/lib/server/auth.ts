import { getEnv, requireDb } from "./env";
import { cookieValue, randomToken, sha256Hex, timingSafeEqual } from "./http";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "admin" | "editor";
  mustChangePassword?: boolean;
}

const SESSION_COOKIE = "aa_admin_session";
const CSRF_COOKIE = "aa_csrf";
const SESSION_DAYS = 7;
// Cloudflare Workers/Pages rejeita PBKDF2 acima de 100.000 iterações.
const PBKDF2_ITERATIONS = 100_000;
export const MIN_PASSWORD_LENGTH = 8;
export const passwordTooShort = (password: string) => password.length < MIN_PASSWORD_LENGTH;

function bytesToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}
function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    key,
    256,
  );
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(bits))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iterationsRaw, saltRaw, hashRaw] = stored.split("$");
  if (scheme !== "pbkdf2-sha256" || !saltRaw || !hashRaw) return false;
  const iterations = Number(iterationsRaw);
  if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > PBKDF2_ITERATIONS) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: base64ToBytes(saltRaw) as BufferSource, iterations },
    key,
    256,
  );
  return timingSafeEqual(bytesToBase64(new Uint8Array(bits)), hashRaw);
}

export async function adminCount(): Promise<number> {
  const db = await requireDb();
  const row = await db.prepare("SELECT COUNT(*) AS total FROM admin_users WHERE active = 1").first<{ total: number }>();
  return Number(row?.total || 0);
}

export async function setupTokenConfigured(): Promise<boolean> {
  const env = await getEnv();
  return Boolean(env.ADMIN_SETUP_TOKEN && String(env.ADMIN_SETUP_TOKEN).length >= 24);
}

export async function validSetupToken(token: string): Promise<boolean> {
  const env = await getEnv();
  const expected = String(env.ADMIN_SETUP_TOKEN || "");
  if (expected.length < 24 || !token) return false;
  return timingSafeEqual(await sha256Hex(token), await sha256Hex(expected));
}

async function ipHash(request: Request): Promise<string> {
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  return sha256Hex(ip.split(",")[0].trim());
}

export async function login(request: Request, email: string, password: string): Promise<{ user: AdminUser; headers: Headers } | { error: string; status: number }> {
  const db = await requireDb();
  const normalizedEmail = email.trim().toLowerCase();
  const hash = await ipHash(request);
  const recent = await db.prepare(
    `SELECT COUNT(*) AS total FROM login_attempts
     WHERE email = ? AND ip_hash = ? AND success = 0 AND created_at >= datetime('now','-15 minutes')`,
  ).bind(normalizedEmail, hash).first<{ total: number }>();
  if (Number(recent?.total || 0) >= 8) {
    return { error: "Muitas tentativas. Aguarde 15 minutos e tente novamente.", status: 429 };
  }

  const row = await db.prepare(
    "SELECT id,email,name,password_hash,role,active,must_change_password FROM admin_users WHERE email = ?",
  ).bind(normalizedEmail).first<any>();
  const ok = Boolean(row?.active) && await verifyPassword(password, String(row.password_hash));
  await db.prepare("INSERT INTO login_attempts(email,ip_hash,success) VALUES(?,?,?)")
    .bind(normalizedEmail, hash, ok ? 1 : 0).run();
  if (!ok) return { error: "E-mail ou senha incorretos.", status: 401 };

  const user: AdminUser = { id: row.id, email: row.email, name: row.name, role: row.role, mustChangePassword: Boolean(row.must_change_password) };
  const headers = await createSession(user.id);
  await db.prepare("UPDATE admin_users SET last_login_at=datetime('now'), updated_at=datetime('now') WHERE id=?")
    .bind(user.id).run();
  return { user, headers };
}

export async function createSession(userId: string): Promise<Headers> {
  const db = await requireDb();
  const token = randomToken(32);
  const csrf = randomToken(24);
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.prepare(
    "INSERT INTO admin_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)",
  ).bind(crypto.randomUUID(), userId, await sha256Hex(token), expires.toISOString()).run();
  const headers = new Headers();
  const secure = "; Secure";
  headers.append("Set-Cookie", `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
  headers.append("Set-Cookie", `${CSRF_COOKIE}=${encodeURIComponent(csrf)}; Path=/;${secure}; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
  return headers;
}

export async function currentAdmin(request: Request): Promise<AdminUser | null> {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  try {
    const db = await requireDb();
    const row = await db.prepare(
      `SELECT u.id,u.email,u.name,u.role,u.must_change_password
       FROM admin_sessions s JOIN admin_users u ON u.id=s.user_id
       WHERE s.token_hash=? AND s.expires_at > datetime('now') AND u.active=1`,
    ).bind(await sha256Hex(token)).first<any>();
    return row ? { id: row.id, email: row.email, name: row.name, role: row.role, mustChangePassword: Boolean(row.must_change_password) } : null;
  } catch {
    return null;
  }
}

export async function logout(request: Request): Promise<Headers> {
  const token = cookieValue(request, SESSION_COOKIE);
  if (token) {
    try {
      const db = await requireDb();
      await db.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await sha256Hex(token)).run();
    } catch { /* cookie removal below is still useful */ }
  }
  const headers = new Headers();
  headers.append("Set-Cookie", `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  headers.append("Set-Cookie", `${CSRF_COOKIE}=; Path=/; Secure; SameSite=Lax; Max-Age=0`);
  return headers;
}

export function csrfToken(request: Request): string {
  return cookieValue(request, CSRF_COOKIE);
}

export async function audit(userId: string | null, action: string, entity: string, entityId = "", details: unknown = {}): Promise<void> {
  try {
    const db = await requireDb();
    await db.prepare("INSERT INTO audit_log(user_id,action,entity,entity_id,details_json) VALUES(?,?,?,?,?)")
      .bind(userId, action, entity, entityId, JSON.stringify(details).slice(0, 4000)).run();
  } catch { /* audit must never break the main operation */ }
}
