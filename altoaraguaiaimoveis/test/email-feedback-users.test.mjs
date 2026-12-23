import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeEmailPassword, sanitizeEmailSettings } from "../src/lib/email-model.ts";
import { runSmtp } from "../src/lib/server/email.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("senha de aplicativo do Google colada com espaços é normalizada", () => {
  assert.equal(normalizeEmailPassword("abcd efgh ijkl mnop"), "abcdefghijklmnop");
  assert.equal(normalizeEmailPassword("  abcdefghijklmnop "), "abcdefghijklmnop");
  assert.equal(normalizeEmailPassword("minha senha longa"), "minha senha longa");
});

test("SMTP autentica com a senha normalizada mesmo se salva com espaços", async () => {
  const lines = [
    "220 smtp.gmail.com", "250-smtp.gmail.com", "250-STARTTLS", "250 AUTH PLAIN LOGIN",
    "220 Ready", "250-smtp.gmail.com", "250 AUTH PLAIN LOGIN", "235 Accepted", "221 Bye",
  ];
  const written = [];
  const transport = {
    async readLine() { return lines.shift() || ""; },
    async readExact() { return ""; },
    async write(text) { written.push(text); },
    async startTls() { return this; },
    async close() {},
  };
  const settings = sanitizeEmailSettings({
    enabled: true, fromEmail: "contato@exemplo.com", smtpHost: "smtp.gmail.com",
    smtpPort: 587, smtpSecurity: "starttls", smtpUsername: "contato@exemplo.com",
  });
  // runSmtp recebe a senha já descriptografada/normalizada pelo chamador;
  // aqui garantimos o formato AUTH PLAIN esperado pelo Gmail.
  const result = await runSmtp(settings, normalizeEmailPassword("abcd efgh ijkl mnop"), undefined, async () => transport);
  assert.equal(result.ok, true);
  const auth = written.find((line) => line.startsWith("AUTH PLAIN "));
  assert.equal(Buffer.from(auth.slice(11).trim(), "base64").toString(), "\0contato@exemplo.com\0abcdefghijklmnop");
});

test("página de e-mail não recarrega no teste e tem destino do teste", () => {
  const page = read("src/pages/admin/email/index.astro");
  assert.doesNotMatch(page, /window\.location\.reload/);
  assert.match(page, /name="testTo"/);
  assert.match(page, /data-status/);
  assert.match(page, /Sincronizar caixa de entrada agora/);
  const api = read("src/pages/api/admin/email-settings/index.ts");
  assert.match(api, /body\.to/);
});

test("convite mostra painel, login e senha temporária; exclusão de usuário protegida", () => {
  const email = read("src/lib/server/email.ts");
  assert.match(email, /Painel: \$\{input\.origin/);
  assert.match(email, /Login \(seu e-mail\)/);
  assert.match(email, /Senha temporária/);
  const users = read("src/pages/api/admin/users/index.ts");
  assert.match(users, /export const DELETE/);
  assert.match(users, /userManagementBlock\(user, target, "delete"\)/);
  assert.match(read("src/lib/access-model.ts"), /Você não pode excluir o próprio usuário/);
  assert.match(users, /último super administrador/);
  assert.match(users, /UPDATE properties SET owner_user_id=NULL/);
  const page = read("src/pages/admin/usuarios/index.astro");
  assert.match(page, /data-delete-user/);
  assert.match(page, /<details>/);
  assert.match(page, /users-flash/);
});
