import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_INITIAL_PASSWORD,
  buildAccessSummary,
  resolveInitialPassword,
  validateChosenPassword,
} from "../src/lib/access-model.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("criar sem senha definida usa a padrão 123456; com senha definida usa a do admin", () => {
  assert.equal(DEFAULT_INITIAL_PASSWORD, "123456");
  assert.equal(resolveInitialPassword(""), "123456");
  assert.equal(resolveInitialPassword(undefined), "123456");
  assert.equal(resolveInitialPassword("   "), "123456");
  assert.equal(resolveInitialPassword("senha-do-cliente"), "senha-do-cliente");
});

test("troca no primeiro acesso rejeita 123456, senha curta e repetir a inicial", () => {
  assert.match(validateChosenPassword("123456", "123456"), /não pode ser a senha padrão/);
  assert.match(validateChosenPassword("123456", "outra-inicial"), /não pode ser a senha padrão/);
  assert.match(validateChosenPassword("curta", "123456"), /pelo menos 8/);
  assert.match(validateChosenPassword("senha-inicial", "senha-inicial"), /diferente da senha inicial/);
  assert.equal(validateChosenPassword("minha-senha-nova", "123456"), null);
});

test("resumo copiável traz nome, painel, login e senha inicial", () => {
  const summary = buildAccessSummary({
    name: "Maria", email: "maria@exemplo.com", initialPassword: "123456",
    origin: "https://altoaraguaiaimoveis.com.br",
  });
  assert.match(summary, /Olá, Maria!/);
  assert.match(summary, /Painel: https:\/\/altoaraguaiaimoveis\.com\.br\/admin\//);
  assert.match(summary, /Login \(seu e-mail\): maria@exemplo\.com/);
  assert.match(summary, /Senha inicial: 123456/);
  assert.match(summary, /criar a sua própria senha/);
});

test("cadastro não depende de e-mail e força troca; redefinição gera resumo", () => {
  const api = read("src/pages/api/admin/users/index.ts");
  assert.doesNotMatch(api, /sendUserInvite|createInviteToken/);
  assert.match(api, /resolveInitialPassword\(body\.initialPassword\)/);
  assert.match(api, /must_change_password\) VALUES\(\?,\?,\?,\?,\?,1\)/);
  assert.match(api, /resetPassword/);
  assert.match(api, /buildAccessSummary/);
  assert.match(api, /accessDelivery: "manual"/);
  // Auditoria nunca registra a senha.
  assert.doesNotMatch(api, /audit\([^)]*[{,]\s*initialPassword\s*[,}]/);
});

test("troca de senha usa a validação que rejeita a padrão", () => {
  const change = read("src/pages/api/admin/change-password.ts");
  assert.match(change, /validateChosenPassword\(next, current\)/);
  assert.match(change, /must_change_password=0/);
});

test("tela de usuários: senha inicial opcional, resumo copiável e status sem convite pendente", () => {
  const page = read("src/pages/admin/usuarios/index.astro");
  assert.match(page, /name="initialPassword"/);
  assert.match(page, /Deixe vazio para usar 123456/);
  assert.match(page, /data-access-summary/);
  assert.match(page, /data-copy-summary/);
  assert.match(page, /data-reset-initial/);
  assert.match(page, /Aguardando primeiro acesso \/ troca de senha/);
  assert.doesNotMatch(page, /Convite ainda não entregue/);
  assert.doesNotMatch(page, /Adicionar usuário e enviar convite/);
});
