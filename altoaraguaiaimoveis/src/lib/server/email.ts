import {
  base64Utf8, buildMimeMessage, defaultEmailSettings, parseEmailMessage,
  normalizeEmailPassword, sanitizeEmailSettings, validateImapSettings, validateSmtpSettings,
  type EmailSettingsInput, type OutgoingEmail,
} from "../email-model.ts";
import { getEnv, requireDb } from "./env.ts";
import { randomToken, sha256Hex } from "./http.ts";

export interface StoredEmailSettings extends EmailSettingsInput {
  smtpPasswordEncrypted?: string;
  imapPasswordEncrypted?: string;
  lastSmtpTestAt?: string;
  lastSmtpTestOk?: boolean;
  lastImapTestAt?: string;
  lastImapTestOk?: boolean;
  lastSyncAt?: string;
  lastSmtpError?: string;
  lastImapError?: string;
}
export interface EmailTransport {
  readLine(): Promise<string>;
  readExact(bytes: number): Promise<string>;
  write(text: string): Promise<void>;
  startTls(): Promise<EmailTransport>;
  close(): Promise<void>;
}
type Connector = (host: string, port: number, security: string) => Promise<EmailTransport>;

const SETTING_KEY = "email_settings";

export async function ensureEmailTables(): Promise<void> {
  const db = await requireDb();
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS email_messages (
      id TEXT PRIMARY KEY, mailbox TEXT NOT NULL, uidvalidity TEXT NOT NULL DEFAULT '',
      uid INTEGER NOT NULL, message_id TEXT NOT NULL DEFAULT '', sender TEXT NOT NULL DEFAULT '',
      recipients TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL DEFAULT '', body_text TEXT NOT NULL DEFAULT '',
      message_date TEXT NOT NULL DEFAULT '', synced_at TEXT NOT NULL DEFAULT(datetime('now')),
      UNIQUE(mailbox,uidvalidity,uid))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS user_invites (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sent','failed','accepted')),
      expires_at TEXT NOT NULL, sent_at TEXT, last_error TEXT NOT NULL DEFAULT '',
      created_by_user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT(datetime('now')), updated_at TEXT NOT NULL DEFAULT(datetime('now')))`),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_user_invites_user ON user_invites(user_id,created_at)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_email_messages_synced ON email_messages(synced_at)"),
  ]);
}

async function encryptionKey(): Promise<CryptoKey | null> {
  const env = await getEnv();
  const secret = String(env.EMAIL_SETTINGS_SECRET || env.ADMIN_SETUP_TOKEN || "");
  if (secret.length < 24) return null;
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode("alto-araguaia-email-settings-v1"), iterations: 100_000 },
    material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"],
  );
}
const bytesToBase64 = (bytes: Uint8Array) => {
  let binary = ""; bytes.forEach((byte) => { binary += String.fromCharCode(byte); }); return btoa(binary);
};
const base64ToBytes = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

export async function encryptEmailPassword(password: string): Promise<string> {
  const key = await encryptionKey();
  if (!key) throw new Error("Chave de criptografia ausente na Cloudflare. Configure EMAIL_SETTINGS_SECRET (ou mantenha ADMIN_SETUP_TOKEN) antes de salvar a senha.");
  const iv = new Uint8Array(12); crypto.getRandomValues(iv);
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(password));
  return `v1.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(encrypted))}`;
}
export async function decryptEmailPassword(value?: string): Promise<string> {
  if (!value) return "";
  const key = await encryptionKey();
  if (!key) throw new Error("Chave de criptografia ausente na Cloudflare; não foi possível ler a senha salva.");
  const [, iv, encrypted] = value.split(".");
  if (!iv || !encrypted) throw new Error("Senha de e-mail salva está inválida; informe-a novamente.");
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(iv) as BufferSource }, key, base64ToBytes(encrypted) as BufferSource);
    return normalizeEmailPassword(new TextDecoder().decode(plain));
  } catch {
    throw new Error("Não foi possível descriptografar a senha salva. A chave da Cloudflare pode ter mudado; informe a senha novamente.");
  }
}

export async function getStoredEmailSettings(): Promise<StoredEmailSettings> {
  try {
    const db = await requireDb();
    const row = await db.prepare("SELECT value_json FROM site_settings WHERE setting_key=?").bind(SETTING_KEY).first<any>();
    const parsed = row ? JSON.parse(row.value_json || "{}") : {};
    return { ...sanitizeEmailSettings(parsed),
      smtpPasswordEncrypted: typeof parsed.smtpPasswordEncrypted === "string" ? parsed.smtpPasswordEncrypted : "",
      imapPasswordEncrypted: typeof parsed.imapPasswordEncrypted === "string" ? parsed.imapPasswordEncrypted : "",
      lastSmtpTestAt: typeof parsed.lastSmtpTestAt === "string" ? parsed.lastSmtpTestAt : "",
      lastSmtpTestOk: Boolean(parsed.lastSmtpTestOk),
      lastImapTestAt: typeof parsed.lastImapTestAt === "string" ? parsed.lastImapTestAt : "",
      lastImapTestOk: Boolean(parsed.lastImapTestOk),
      lastSyncAt: typeof parsed.lastSyncAt === "string" ? parsed.lastSyncAt : "",
      lastSmtpError: typeof parsed.lastSmtpError === "string" ? parsed.lastSmtpError : "",
      lastImapError: typeof parsed.lastImapError === "string" ? parsed.lastImapError : "" };
  } catch { return { ...defaultEmailSettings }; }
}
export async function publicEmailSettings() {
  const settings = await getStoredEmailSettings();
  const { smtpPasswordEncrypted, imapPasswordEncrypted, ...safe } = settings;
  return { ...safe, hasSmtpPassword: Boolean(smtpPasswordEncrypted), hasImapPassword: Boolean(imapPasswordEncrypted),
    encryptionReady: Boolean(await encryptionKey()) };
}
export async function saveEmailSettings(userId: string, input: Record<string, unknown>): Promise<StoredEmailSettings> {
  const current = await getStoredEmailSettings();
  const next: StoredEmailSettings = { ...current, ...sanitizeEmailSettings(input) };
  const smtpPassword = normalizeEmailPassword(String(input.smtpPassword || ""));
  const imapPassword = normalizeEmailPassword(String(input.imapPassword || ""));
  if (smtpPassword) next.smtpPasswordEncrypted = await encryptEmailPassword(smtpPassword);
  if (input.clearSmtpPassword === true) next.smtpPasswordEncrypted = "";
  if (imapPassword) next.imapPasswordEncrypted = await encryptEmailPassword(imapPassword);
  if (input.clearImapPassword === true) next.imapPasswordEncrypted = "";
  if (input.useSmtpPasswordForImap === true && smtpPassword) next.imapPasswordEncrypted = next.smtpPasswordEncrypted;
  const db = await requireDb();
  await db.prepare(`INSERT INTO site_settings(setting_key,value_json,updated_by_user_id,updated_at)
    VALUES(?,?,?,datetime('now')) ON CONFLICT(setting_key) DO UPDATE SET
    value_json=excluded.value_json,updated_by_user_id=excluded.updated_by_user_id,updated_at=datetime('now')`)
    .bind(SETTING_KEY, JSON.stringify(next), userId).run();
  return next;
}
async function markTest(kind: "smtp" | "imap", ok: boolean, error = "") {
  const settings = await getStoredEmailSettings();
  if (kind === "smtp") { settings.lastSmtpTestAt = new Date().toISOString(); settings.lastSmtpTestOk = ok; settings.lastSmtpError = ok ? "" : error.slice(0, 500); }
  else { settings.lastImapTestAt = new Date().toISOString(); settings.lastImapTestOk = ok; settings.lastImapError = ok ? "" : error.slice(0, 500); }
  const db = await requireDb();
  await db.prepare("UPDATE site_settings SET value_json=?,updated_at=datetime('now') WHERE setting_key=?")
    .bind(JSON.stringify(settings), SETTING_KEY).run().catch(() => undefined);
}

class SocketTransport implements EmailTransport {
  private reader: ReadableStreamDefaultReader<Uint8Array>;
  private writer: WritableStreamDefaultWriter<Uint8Array>;
  private buffer = new Uint8Array();
  private socket: any;
  constructor(socket: any) {
    this.socket = socket;
    this.reader = socket.readable.getReader();
    this.writer = socket.writable.getWriter();
  }
  private async fill(minimum = 1) {
    while (this.buffer.length < minimum) {
      const { done, value } = await this.reader.read();
      if (done) throw new Error("Conexão de e-mail encerrada pelo servidor.");
      const merged = new Uint8Array(this.buffer.length + value.length);
      merged.set(this.buffer); merged.set(value, this.buffer.length); this.buffer = merged;
    }
  }
  async readLine(): Promise<string> {
    for (;;) {
      const index = this.buffer.findIndex((byte, i) => byte === 10 && i > 0 && this.buffer[i - 1] === 13);
      if (index >= 0) {
        const line = new TextDecoder().decode(this.buffer.slice(0, index - 1));
        this.buffer = this.buffer.slice(index + 1);
        return line;
      }
      if (this.buffer.length > 1024 * 1024) throw new Error("Resposta do servidor de e-mail muito grande.");
      await this.fill(this.buffer.length + 1);
    }
  }
  async readExact(bytes: number): Promise<string> {
    await this.fill(bytes);
    const value = new TextDecoder().decode(this.buffer.slice(0, bytes));
    this.buffer = this.buffer.slice(bytes);
    return value;
  }
  async write(text: string) { await this.writer.write(new TextEncoder().encode(text)); }
  async startTls(): Promise<EmailTransport> {
    this.reader.releaseLock(); this.writer.releaseLock();
    return new SocketTransport(this.socket.startTls());
  }
  async close() { try { await this.socket.close(); } catch { /* already closed */ } }
}

const cloudflareConnector: Connector = async (host, port, security) => {
  // Dynamic import keeps local tests/build tooling from requiring the Workers runtime at module load.
  const sockets = await import("cloudflare:sockets");
  const socket = sockets.connect({ hostname: host, port }, {
    secureTransport: security === "tls" ? "on" : security === "starttls" ? "starttls" : "off",
    allowHalfOpen: false,
  });
  return new SocketTransport(socket);
};
const withTimeout = async <T>(promise: Promise<T>, label: string): Promise<T> => Promise.race([
  promise,
  new Promise<T>((_resolve, reject) => setTimeout(() => reject(new Error(`${label} demorou demais. Confira host, porta e segurança.`)), 20_000)),
]);

async function readSmtpResponse(transport: EmailTransport) {
  const lines: string[] = [];
  for (;;) {
    const line = await transport.readLine(); lines.push(line);
    if (/^\d{3} /.test(line) || /^\d{3}$/.test(line)) break;
    if (!/^\d{3}-/.test(line)) break;
  }
  return { code: Number(lines.at(-1)?.slice(0, 3) || 0), text: lines.join("\n") };
}
async function smtpCommand(transport: EmailTransport, command: string, expected: number[]) {
  await transport.write(`${command}\r\n`);
  const response = await readSmtpResponse(transport);
  if (!expected.includes(response.code)) throw new Error(`SMTP recusou a operação (${response.code}): ${response.text.slice(0, 300)}`);
  return response;
}
export async function runSmtp(settings: EmailSettingsInput, password: string, message?: OutgoingEmail, connector: Connector = cloudflareConnector) {
  const errors = validateSmtpSettings(settings, Boolean(password));
  if (errors.length) throw new Error(errors.join(" "));
  let transport = await connector(settings.smtpHost, settings.smtpPort, settings.smtpSecurity);
  try {
    let greeting = await readSmtpResponse(transport);
    if (greeting.code !== 220) throw new Error(`SMTP não respondeu como esperado: ${greeting.text.slice(0, 300)}`);
    let ehlo = await smtpCommand(transport, "EHLO altoaraguaiaimoveis.com.br", [250]);
    if (settings.smtpSecurity === "starttls") {
      if (!/STARTTLS/i.test(ehlo.text)) throw new Error("Servidor SMTP não anunciou STARTTLS nesta porta.");
      await smtpCommand(transport, "STARTTLS", [220]);
      transport = await transport.startTls();
      ehlo = await smtpCommand(transport, "EHLO altoaraguaiaimoveis.com.br", [250]);
    }
    if (/AUTH[^\n]*PLAIN/i.test(ehlo.text)) {
      await smtpCommand(transport, `AUTH PLAIN ${base64Utf8(`\0${settings.smtpUsername}\0${password}`)}`, [235]);
    } else {
      await smtpCommand(transport, "AUTH LOGIN", [334]);
      await smtpCommand(transport, base64Utf8(settings.smtpUsername), [334]);
      await smtpCommand(transport, base64Utf8(password), [235]);
    }
    if (message) {
      await smtpCommand(transport, `MAIL FROM:<${settings.fromEmail}>`, [250]);
      await smtpCommand(transport, `RCPT TO:<${message.to}>`, [250, 251]);
      await smtpCommand(transport, "DATA", [354]);
      const mime = buildMimeMessage(settings, message).replace(/^\./gm, "..");
      await transport.write(`${mime}\r\n.\r\n`);
      const sent = await readSmtpResponse(transport);
      if (sent.code !== 250) throw new Error(`SMTP não aceitou a mensagem (${sent.code}): ${sent.text.slice(0, 300)}`);
    }
    await smtpCommand(transport, "QUIT", [221]).catch(() => undefined);
    return { ok: true };
  } finally { await transport.close().catch(() => undefined); }
}
function withAuthHint(error: unknown, kind: "smtp" | "imap"): Error {
  const message = error instanceof Error ? error.message : String(error);
  if (/535|534|authentication|auth.*fail|login.*fail|invalid credentials|badcredentials|username and password not accepted/i.test(message)) {
    return new Error(`${message} — Confira: o usuário precisa ser o e-mail completo da conta; no Google, use uma senha de aplicativo de 16 caracteres (sem espaços) gerada nessa mesma conta, com a verificação em duas etapas ativa.`);
  }
  if (kind === "imap" && /imap.*disabled|disabled.*imap/i.test(message)) {
    return new Error(`${message} — Ative o IMAP nas configurações do Gmail (Ver todas as configurações → Encaminhamento e POP/IMAP → Ativar IMAP).`);
  }
  return error instanceof Error ? error : new Error(message);
}
export async function testSmtp() {
  const settings = await getStoredEmailSettings();
  try {
    const password = await decryptEmailPassword(settings.smtpPasswordEncrypted);
    await withTimeout(runSmtp(settings, password), "Teste SMTP");
    await markTest("smtp", true); return { ok: true, message: "SMTP conectado e autenticado com sucesso." };
  } catch (error) { const hinted = withAuthHint(error, "smtp"); await markTest("smtp", false, hinted.message); throw hinted; }
}
export async function sendEmail(message: OutgoingEmail) {
  const settings = await getStoredEmailSettings();
  if (!settings.enabled) throw new Error("SMTP ainda não está ativado no painel (marque “Ativar envio por SMTP” e salve).");
  try {
    const password = await decryptEmailPassword(settings.smtpPasswordEncrypted);
    const result = await withTimeout(runSmtp(settings, password, message), "Envio de e-mail");
    await markTest("smtp", true);
    return result;
  } catch (error) { const hinted = withAuthHint(error, "smtp"); await markTest("smtp", false, hinted.message); throw hinted; }
}

const imapQuote = (value: string) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
async function readImapTagged(transport: EmailTransport, tag: string) {
  const lines: string[] = []; const literals: string[] = [];
  for (;;) {
    const line = await transport.readLine(); lines.push(line);
    const literal = line.match(/\{(\d+)\}$/);
    if (literal) {
      const size = Number(literal[1]);
      if (size > 1024 * 1024) throw new Error("Mensagem IMAP maior que 1 MB foi ignorada por segurança.");
      literals.push(await transport.readExact(size));
      continue;
    }
    if (line.startsWith(`${tag} `)) {
      if (!line.startsWith(`${tag} OK`)) throw new Error(`IMAP recusou a operação: ${line.slice(0, 300)}`);
      return { lines, literals };
    }
  }
}
async function imapCommand(transport: EmailTransport, tag: string, command: string) {
  await transport.write(`${tag} ${command}\r\n`);
  return readImapTagged(transport, tag);
}
export async function runImap(settings: EmailSettingsInput, password: string, sync = false, connector: Connector = cloudflareConnector) {
  const errors = validateImapSettings(settings, Boolean(password));
  if (errors.length) throw new Error(errors.join(" "));
  let transport = await connector(settings.imapHost, settings.imapPort, settings.imapSecurity);
  let counter = 0; const tag = () => `A${String(++counter).padStart(3, "0")}`;
  try {
    const greeting = await transport.readLine();
    if (!/^\* OK/i.test(greeting)) throw new Error(`IMAP não respondeu como esperado: ${greeting.slice(0, 300)}`);
    if (settings.imapSecurity === "starttls") {
      await imapCommand(transport, tag(), "STARTTLS");
      transport = await transport.startTls();
    }
    await imapCommand(transport, tag(), `LOGIN ${imapQuote(settings.imapUsername)} ${imapQuote(password)}`);
    const selected = await imapCommand(transport, tag(), `SELECT ${imapQuote(settings.imapMailbox || "INBOX")}`);
    const uidvalidity = selected.lines.join("\n").match(/UIDVALIDITY\s+(\d+)/i)?.[1] || "";
    if (!sync) {
      await imapCommand(transport, tag(), "LOGOUT").catch(() => undefined);
      return { ok: true, messages: [] as any[], uidvalidity };
    }
    const search = await imapCommand(transport, tag(), "UID SEARCH ALL");
    const uids = (search.lines.join(" ").match(/\* SEARCH([\d ]*)/i)?.[1] || "").trim().split(/\s+/).filter(Boolean).map(Number);
    const chosen = uids.slice(-settings.syncLimit);
    const messages: any[] = [];
    for (const uid of chosen) {
      const fetched = await imapCommand(transport, tag(), `UID FETCH ${uid} (UID BODY.PEEK[])`);
      const raw = fetched.literals.sort((a, b) => b.length - a.length)[0] || "";
      if (raw) messages.push({ uid, uidvalidity, ...parseEmailMessage(raw) });
    }
    await imapCommand(transport, tag(), "LOGOUT").catch(() => undefined);
    return { ok: true, messages, uidvalidity };
  } finally { await transport.close().catch(() => undefined); }
}
export async function testImap() {
  const settings = await getStoredEmailSettings();
  try {
    const password = await decryptEmailPassword(settings.imapPasswordEncrypted);
    await withTimeout(runImap(settings, password, false), "Teste IMAP");
    await markTest("imap", true); return { ok: true, message: "IMAP conectado, autenticado e caixa aberta com sucesso." };
  } catch (error) { const hinted = withAuthHint(error, "imap"); await markTest("imap", false, hinted.message); throw hinted; }
}
export async function syncImapInbox() {
  const settings = await getStoredEmailSettings();
  if (!settings.imapEnabled) throw new Error("IMAP ainda não está ativado no painel (marque “Ativar leitura/sincronização IMAP” e salve).");
  let result;
  try {
    const password = await decryptEmailPassword(settings.imapPasswordEncrypted);
    result = await withTimeout(runImap(settings, password, true), "Sincronização IMAP");
  } catch (error) { const hinted = withAuthHint(error, "imap"); await markTest("imap", false, hinted.message); throw hinted; }
  await ensureEmailTables();
  const db = await requireDb();
  for (const message of result.messages) {
    await db.prepare(`INSERT INTO email_messages(id,mailbox,uidvalidity,uid,message_id,sender,recipients,subject,body_text,message_date)
      VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(mailbox,uidvalidity,uid) DO UPDATE SET
      message_id=excluded.message_id,sender=excluded.sender,recipients=excluded.recipients,
      subject=excluded.subject,body_text=excluded.body_text,message_date=excluded.message_date,synced_at=datetime('now')`)
      .bind(crypto.randomUUID(), settings.imapMailbox, message.uidvalidity, message.uid, message.messageId,
        message.from, message.to, message.subject, message.body, message.date).run();
  }
  settings.lastSyncAt = new Date().toISOString();
  await db.prepare("UPDATE site_settings SET value_json=?,updated_at=datetime('now') WHERE setting_key=?")
    .bind(JSON.stringify(settings), SETTING_KEY).run().catch(() => undefined);
  await markTest("imap", true);
  return { ok: true, synced: result.messages.length, message: `Caixa sincronizada: ${result.messages.length} mensagem(ns) mais recente(s) trazida(s) para o painel, listadas abaixo.` };
}
export async function listSyncedEmails(limit = 50) {
  await ensureEmailTables();
  const db = await requireDb();
  const { results } = await db.prepare(
    "SELECT id,mailbox,uid,sender,recipients,subject,body_text,message_date,synced_at FROM email_messages ORDER BY synced_at DESC,uid DESC LIMIT ?",
  ).bind(Math.min(100, Math.max(1, limit))).all<any>();
  return results;
}

export async function createInviteToken(userId: string, createdBy: string) {
  await ensureEmailTables();
  const db = await requireDb();
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await db.batch([
    db.prepare("UPDATE password_reset_tokens SET used_at=datetime('now') WHERE user_id=? AND used_at IS NULL").bind(userId),
    db.prepare("INSERT INTO password_reset_tokens(id,user_id,token_hash,expires_at,created_by_user_id) VALUES(?,?,?,?,?)")
      .bind(crypto.randomUUID(), userId, await sha256Hex(token), expiresAt, createdBy),
    db.prepare(`INSERT INTO user_invites(id,user_id,status,expires_at,created_by_user_id)
      VALUES(?,?,'pending',?,?)`).bind(crypto.randomUUID(), userId, expiresAt, createdBy),
  ]);
  return { token, expiresAt };
}
export async function sendUserInvite(input: {
  userId: string; name: string; email: string; temporaryPassword: string; token: string; expiresAt: string; origin: string;
}) {
  const db = await requireDb();
  const link = `${input.origin.replace(/\/$/, "")}/admin/redefinir-senha/?token=${encodeURIComponent(input.token)}`;
  try {
    await sendEmail({
      to: input.email,
      subject: "Seu acesso ao painel Alto Araguaia Imóveis",
      text: [
        `Olá, ${input.name}!`, "",
        "Seu acesso ao painel Alto Araguaia Imóveis foi criado.", "",
        `Painel: ${input.origin.replace(/\/$/, "")}/admin/`,
        `Login (seu e-mail): ${input.email}`,
        `Senha temporária: ${input.temporaryPassword}`, "",
        "Como entrar:",
        "1. Abra o painel no endereço acima.",
        "2. Entre com o seu e-mail e a senha temporária.",
        "3. O painel pedirá para você definir a sua própria senha antes de continuar.", "",
        "Se preferir, defina sua senha direto por este link único (válido por 24 horas):",
        link, "",
        "Se você não esperava este convite, ignore esta mensagem.",
      ].join("\n"),
    });
    await db.prepare(`UPDATE user_invites SET status='sent',sent_at=datetime('now'),last_error='',updated_at=datetime('now')
      WHERE id=(SELECT id FROM user_invites WHERE user_id=? ORDER BY created_at DESC LIMIT 1)`).bind(input.userId).run();
    return { status: "sent" as const, message: "Convite enviado por e-mail com senha temporária e link único." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "SMTP não configurado.";
    await db.prepare(`UPDATE user_invites SET status='pending',last_error=?,updated_at=datetime('now')
      WHERE id=(SELECT id FROM user_invites WHERE user_id=? ORDER BY created_at DESC LIMIT 1)`)
      .bind(message.slice(0, 500), input.userId).run().catch(() => undefined);
    return { status: "pending" as const, message: `Usuário criado, mas o convite ficou pendente: ${message} Configure o SMTP e clique em “Reenviar convite”. A senha temporária não é exibida no painel.` };
  }
}
