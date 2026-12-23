export type EmailSecurity = "tls" | "starttls" | "none";

export interface EmailSettingsInput {
  enabled: boolean;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecurity: EmailSecurity;
  smtpUsername: string;
  imapEnabled: boolean;
  imapHost: string;
  imapPort: number;
  imapSecurity: EmailSecurity;
  imapUsername: string;
  imapMailbox: string;
  syncLimit: number;
}

export const defaultEmailSettings: EmailSettingsInput = {
  enabled: false,
  fromName: "Alto Araguaia Imóveis",
  fromEmail: "",
  replyTo: "",
  smtpHost: "",
  smtpPort: 587,
  smtpSecurity: "starttls",
  smtpUsername: "",
  imapEnabled: false,
  imapHost: "",
  imapPort: 993,
  imapSecurity: "tls",
  imapUsername: "",
  imapMailbox: "INBOX",
  syncLimit: 20,
};

const clean = (value: unknown, max = 300) => String(value ?? "").replace(/[\r\n<>]/g, "").trim().slice(0, max);
const email = (value: unknown) => {
  const raw = clean(value, 254).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : "";
};
const host = (value: unknown) => clean(value, 253).toLowerCase().replace(/[^a-z0-9.-]/g, "");
const port = (value: unknown, fallback: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 65535 ? number : fallback;
};
const security = (value: unknown, fallback: EmailSecurity): EmailSecurity =>
  value === "tls" || value === "starttls" || value === "none" ? value : fallback;

export function sanitizeEmailSettings(raw: unknown): EmailSettingsInput {
  const input = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  return {
    enabled: input.enabled === true,
    fromName: clean(input.fromName, 120) || defaultEmailSettings.fromName,
    fromEmail: email(input.fromEmail),
    replyTo: email(input.replyTo),
    smtpHost: host(input.smtpHost),
    smtpPort: port(input.smtpPort, 587),
    smtpSecurity: security(input.smtpSecurity, "starttls"),
    smtpUsername: clean(input.smtpUsername, 254),
    imapEnabled: input.imapEnabled === true,
    imapHost: host(input.imapHost),
    imapPort: port(input.imapPort, 993),
    imapSecurity: security(input.imapSecurity, "tls"),
    imapUsername: clean(input.imapUsername, 254),
    imapMailbox: clean(input.imapMailbox, 120) || "INBOX",
    syncLimit: Math.min(50, Math.max(1, Math.round(Number(input.syncLimit) || 20))),
  };
}

export function isBlockedEmailHost(value: string): boolean {
  const hostname = host(value);
  if (!hostname || hostname === "localhost" || hostname.endsWith(".local") || hostname === "metadata.google.internal") return true;
  const ipv4 = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;
  const [a, b] = ipv4.slice(1).map(Number);
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224;
}

export function validateSmtpSettings(settings: EmailSettingsInput, hasPassword: boolean): string[] {
  const errors: string[] = [];
  if (!settings.fromEmail) errors.push("Informe o e-mail remetente válido.");
  if (!settings.smtpHost || isBlockedEmailHost(settings.smtpHost)) errors.push("Informe um host SMTP público válido.");
  if (settings.smtpPort === 25) errors.push("A Cloudflare bloqueia a porta 25; use 587 com STARTTLS ou 465 com TLS.");
  if (!settings.smtpUsername) errors.push("Informe o usuário SMTP.");
  if (!hasPassword) errors.push("Informe a senha de aplicativo SMTP.");
  if (settings.smtpSecurity === "none") errors.push("Por segurança, use STARTTLS (587) ou TLS (465); senha não é enviada sem criptografia.");
  return errors;
}

export function validateImapSettings(settings: EmailSettingsInput, hasPassword: boolean): string[] {
  const errors: string[] = [];
  if (!settings.imapHost || isBlockedEmailHost(settings.imapHost)) errors.push("Informe um host IMAP público válido.");
  if (!settings.imapUsername) errors.push("Informe o usuário IMAP.");
  if (!hasPassword) errors.push("Informe a senha de aplicativo IMAP.");
  if (settings.imapSecurity === "none") errors.push("Por segurança, use TLS (993) ou STARTTLS (143); senha não é enviada sem criptografia.");
  return errors;
}

export const base64Utf8 = (value: string) => {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
};
export const encodeHeader = (value: string) =>
  /^[\x20-\x7e]*$/.test(value) ? value.replace(/[\r\n]/g, "") : `=?UTF-8?B?${base64Utf8(value.replace(/[\r\n]/g, ""))}?=`;

export interface OutgoingEmail { to: string; subject: string; text: string; replyTo?: string }
export function buildMimeMessage(settings: EmailSettingsInput, message: OutgoingEmail, date = new Date()): string {
  const body = base64Utf8(message.text.replace(/\r?\n/g, "\r\n")).replace(/(.{76})/g, "$1\r\n");
  return [
    `From: ${encodeHeader(settings.fromName)} <${settings.fromEmail}>`,
    `To: <${email(message.to)}>`,
    ...(message.replyTo || settings.replyTo ? [`Reply-To: <${email(message.replyTo || settings.replyTo)}>`] : []),
    `Subject: ${encodeHeader(message.subject)}`,
    `Date: ${date.toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${settings.fromEmail.split("@")[1] || "localhost"}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    body,
    "",
  ].join("\r\n");
}

// Senhas de aplicativo do Google são exibidas em 4 grupos de 4 caracteres
// separados por espaço; coladas assim, o Gmail recusa a autenticação.
// Remove espaços das pontas e os internos desse formato exato.
export function normalizeEmailPassword(value: string): string {
  const trimmed = String(value ?? "").trim();
  return /^[a-z]{4}( [a-z]{4}){3}$/i.test(trimmed) ? trimmed.replace(/ /g, "") : trimmed;
}

export function generateTemporaryPassword(length = 16): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => alphabet[byte % alphabet.length]).join("");
}

export function parseEmailMessage(raw: string) {
  const [headerPart, ...bodyParts] = raw.split(/\r?\n\r?\n/);
  const headers = new Map<string, string>();
  let current = "";
  for (const line of (headerPart || "").split(/\r?\n/)) {
    if (/^[ \t]/.test(line) && current) headers.set(current, `${headers.get(current)} ${line.trim()}`);
    else {
      const index = line.indexOf(":");
      if (index > 0) { current = line.slice(0, index).toLowerCase(); headers.set(current, line.slice(index + 1).trim()); }
    }
  }
  const decodeWords = (value = "") => value.replace(/=\?UTF-8\?([BQ])\?([^?]+)\?=/gi, (_all, encoding, data) => {
    try {
      const binary = encoding.toUpperCase() === "B" ? atob(data) : data.replace(/_/g, " ").replace(/=([0-9A-F]{2})/gi, (_m: string, hex: string) => String.fromCharCode(parseInt(hex, 16)));
      return new TextDecoder().decode(Uint8Array.from(binary, (char: string) => char.charCodeAt(0)));
    } catch { return data; }
  });
  let body = bodyParts.join("\n\n");
  const contentType = headers.get("content-type") || "";
  const boundary = contentType.match(/boundary="?([^";]+)"?/i)?.[1];
  if (boundary) {
    const parts = body.split(`--${boundary}`);
    const plain = parts.find((part) => /content-type:\s*text\/plain/i.test(part)) || parts[1] || body;
    body = plain.split(/\r?\n\r?\n/).slice(1).join("\n\n");
    if (/content-transfer-encoding:\s*base64/i.test(plain)) {
      try { body = new TextDecoder().decode(Uint8Array.from(atob(body.replace(/\s/g, "")), (char: string) => char.charCodeAt(0))); } catch { /* keep raw */ }
    }
  } else if (/content-transfer-encoding:\s*base64/i.test(headerPart || "")) {
    try { body = new TextDecoder().decode(Uint8Array.from(atob(body.replace(/\s/g, "")), (char: string) => char.charCodeAt(0))); } catch { /* keep raw */ }
  }
  body = body
    .replace(/=([0-9A-F]{2})/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 20000);
  return {
    messageId: (headers.get("message-id") || "").slice(0, 300),
    from: decodeWords(headers.get("from") || "").slice(0, 300),
    to: decodeWords(headers.get("to") || "").slice(0, 300),
    subject: decodeWords(headers.get("subject") || "(sem assunto)").slice(0, 500),
    date: (headers.get("date") || "").slice(0, 120),
    body,
  };
}
