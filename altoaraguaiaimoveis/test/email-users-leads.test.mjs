import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  generateTemporaryPassword, sanitizeEmailSettings, validateImapSettings, validateSmtpSettings,
} from "../src/lib/email-model.ts";
import { runImap, runSmtp } from "../src/lib/server/email.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

class FakeTransport {
  constructor(lines, literals = []) { this.lines = [...lines]; this.literals = [...literals]; this.written = []; }
  async readLine() { return this.lines.shift() || ""; }
  async readExact() { return this.literals.shift() || ""; }
  async write(text) { this.written.push(text); }
  async startTls() { this.written.push("[STARTTLS-UPGRADE]"); return this; }
  async close() {}
}

test("SMTP mockado autentica com STARTTLS e envia convite sem expor senha no retorno", async () => {
  const transport = new FakeTransport([
    "220 smtp.exemplo.com", "250-smtp.exemplo.com", "250-STARTTLS", "250 AUTH PLAIN LOGIN",
    "220 Ready", "250-smtp.exemplo.com", "250 AUTH PLAIN LOGIN", "235 Authenticated",
    "250 OK", "250 OK", "354 End with .", "250 Queued", "221 Bye",
  ]);
  const settings = sanitizeEmailSettings({
    enabled: true, fromName: "Alto Araguaia", fromEmail: "contato@exemplo.com",
    smtpHost: "smtp.exemplo.com", smtpPort: 587, smtpSecurity: "starttls", smtpUsername: "contato@exemplo.com",
  });
  const result = await runSmtp(settings, "senha-de-aplicativo", {
    to: "novo@exemplo.com", subject: "Convite", text: "Senha temporária: ABC123\nLink único",
  }, async () => transport);
  assert.equal(result.ok, true);
  assert.ok(transport.written.some((line) => line.startsWith("AUTH PLAIN ")));
  assert.ok(transport.written.some((line) => line.includes("[STARTTLS-UPGRADE]")));
  assert.ok(transport.written.join("").includes("RCPT TO:<novo@exemplo.com>"));
  assert.doesNotMatch(JSON.stringify(result), /senha-de-aplicativo|ABC123/);
});

test("IMAP mockado sincroniza mensagem e valida segurança", async () => {
  const raw = "From: Cliente <cliente@exemplo.com>\r\nTo: contato@exemplo.com\r\nSubject: Interesse\r\nDate: Fri, 11 Dec 2026 10:00:00 -0400\r\nMessage-ID: <1@exemplo.com>\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nQuero visitar o imóvel.";
  const transport = new FakeTransport([
    "* OK IMAP ready", "A001 OK LOGIN completed", "* OK [UIDVALIDITY 123] UIDs valid", "A002 OK SELECT completed",
    "* SEARCH 7", "A003 OK SEARCH completed", `* 1 FETCH (UID 7 BODY[] {${raw.length}}`, ")", "A004 OK FETCH completed",
    "* BYE", "A005 OK LOGOUT completed",
  ], [raw]);
  const settings = sanitizeEmailSettings({
    imapEnabled: true, imapHost: "imap.exemplo.com", imapPort: 993, imapSecurity: "tls",
    imapUsername: "contato@exemplo.com", imapMailbox: "INBOX", syncLimit: 20,
  });
  const result = await runImap(settings, "senha-de-aplicativo", true, async () => transport);
  assert.equal(result.messages.length, 1);
  assert.equal(result.messages[0].subject, "Interesse");
  assert.match(result.messages[0].body, /Quero visitar/);
  assert.ok(validateSmtpSettings({ ...settings, smtpHost: "localhost", smtpPort: 25, smtpSecurity: "none", fromEmail: "a@b.com", smtpUsername: "a" }, true).length >= 3);
  assert.ok(validateImapSettings({ ...settings, imapSecurity: "none" }, true).some((error) => error.includes("criptografia")));
});

test("senha temporária é forte, convite expira em 24h e link é de uso único", () => {
  assert.equal(generateTemporaryPassword().length, 16);
  const email = read("src/lib/server/email.ts");
  assert.match(email, /24 \* 60 \* 60 \* 1000/);
  assert.match(email, /UPDATE password_reset_tokens SET used_at/);
  assert.match(email, /status='pending'/);
  assert.match(email, /Reenviar convite/);
  const reset = read("src/pages/api/admin/reset-password.ts");
  assert.match(reset, /used_at IS NULL AND expires_at > datetime\('now'\)/);
  assert.match(reset, /UPDATE password_reset_tokens SET used_at/);
  assert.match(reset, /status='accepted'/);
  const users = read("src/pages/api/admin/users/index.ts");
  assert.match(users, /generateTemporaryPassword\(\)/);
  assert.match(users, /must_change_password\) VALUES\(\?,\?,\?,\?,\?,1\)/);
  assert.doesNotMatch(users, /temporaryPassword[^\n]*return json|return json\([^\n]*temporaryPassword/);
});

test("mínimo de senha é 8 e olhinho alterna todos os campos de senha", () => {
  assert.match(read("src/lib/server/auth.ts"), /MIN_PASSWORD_LENGTH = 8/);
  assert.match(read("src/lib/server/auth.ts"), /PBKDF2_ITERATIONS = 100_000/);
  assert.match(read("src/lib/server/auth.ts"), />= 8/);
  for (const file of [
    "src/pages/api/admin/setup.ts", "src/pages/api/admin/change-password.ts",
    "src/pages/api/admin/reset-password.ts", "src/pages/api/admin/users/index.ts",
  ]) assert.match(read(file), /MIN_PASSWORD_LENGTH/, file);
  for (const file of [
    "src/pages/admin/setup.astro", "src/pages/admin/trocar-senha/index.astro",
    "src/pages/admin/redefinir-senha/index.astro",
  ]) assert.match(read(file), /minlength="8"/, file);
  const layout = read("src/layouts/AdminLayout.astro");
  assert.match(layout, /input\[type="password"\]/);
  assert.match(layout, /Mostrar senha/);
  assert.match(layout, /Ocultar senha/);
  assert.match(layout, /input\.type = show \? "text" : "password"/);
});

test("excluir lead exige permissão, confirmação e auditoria", () => {
  assert.match(read("src/pages/admin/leads.astro"), /Excluir permanentemente/);
  assert.match(read("src/pages/admin/leads.astro"), /data-delete-lead/);
  const api = read("src/pages/api/admin/leads/index.ts");
  assert.match(api, /export const DELETE/);
  assert.match(api, /requirePermission\(user, "leads", "delete"\)/);
  assert.match(api, /audit\(user\.id, "delete", "lead"/);
  assert.match(read("src/lib/server/db.ts"), /DELETE FROM leads WHERE id=\?/);
});

test("segredo de e-mail é criptografado, não volta na API nem no backup", () => {
  const email = read("src/lib/server/email.ts");
  assert.match(email, /AES-GCM/);
  assert.match(email, /EMAIL_SETTINGS_SECRET/);
  assert.match(email, /smtpPasswordEncrypted, imapPasswordEncrypted, \.\.\.safe/);
  assert.match(read("src/pages/api/admin/backup/index.ts"), /setting_key !== "email_settings"/);
  assert.match(read("src/pages/admin/email/index.astro"), /Senha de aplicativo SMTP/);
  assert.match(read("src/pages/admin/email/index.astro"), /Testar IMAP/);
});
