import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { userManagementBlock, validateTransferRecipient } from "../src/lib/access-model.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const superAdmin = { id: "super-1", role: "super_admin" };
const commonAdmin = { id: "admin-1", role: "admin" };
const editor = { id: "editor-1", role: "editor" };

test("administrador comum gerencia usuário comum; super admin protegido", () => {
  // Admin comum (com módulo concedido) exclui/altera usuário comum e outro admin.
  assert.equal(userManagementBlock(commonAdmin, editor, "delete"), null);
  assert.equal(userManagementBlock(commonAdmin, { id: "admin-2", role: "admin" }, "delete"), null);
  assert.equal(userManagementBlock(commonAdmin, editor, "update"), null);
  // Mas não mexe em super administrador.
  assert.match(userManagementBlock(commonAdmin, superAdmin, "delete"), /super administrador/);
  assert.match(userManagementBlock(commonAdmin, superAdmin, "update"), /super administrador/);
  // Super administrador mexe em todos, menos excluir a si mesmo.
  assert.equal(userManagementBlock(superAdmin, { id: "super-2", role: "super_admin" }, "delete"), null);
  assert.match(userManagementBlock(superAdmin, superAdmin, "delete"), /próprio usuário/);
  assert.match(userManagementBlock(commonAdmin, commonAdmin, "delete"), /próprio usuário/);
});

test("transferência: destino vazio mantém sem dono; destino igual ao excluído é rejeitado", () => {
  assert.equal(validateTransferRecipient("editor-1", ""), null);
  assert.equal(validateTransferRecipient("editor-1", "admin-1"), null);
  assert.match(validateTransferRecipient("editor-1", "editor-1"), /outro usuário/);
});

test("API de exclusão transfere imóveis e mídias ou mantém sem dono, com auditoria", () => {
  const api = read("src/pages/api/admin/users/index.ts");
  assert.match(api, /transferToUserId/);
  assert.match(api, /UPDATE properties SET owner_user_id=\? WHERE owner_user_id=\?/);
  assert.match(api, /UPDATE media_assets SET uploaded_by_user_id=\? WHERE uploaded_by_user_id=\?/);
  assert.match(api, /UPDATE properties SET owner_user_id=NULL WHERE owner_user_id=\?/);
  assert.match(api, /Escolha um usuário ativo para receber os imóveis/);
  assert.match(api, /transferredToUserId: recipient\?\.id \|\| null/);
  assert.match(api, /userManagementBlock\(user, target, "delete"\)/);
  assert.match(api, /Não é possível excluir o último super administrador ativo/);
  // Criar/redefinir/excluir exigem o módulo de usuários (concedido ou super admin).
  assert.equal((api.match(/requirePermission\(user, "users", "manage"\)/g) || []).length, 4);
});

test("permissão de usuários vem de concessão do super admin, não do papel admin sozinho", () => {
  const permissions = read("src/lib/server/permissions.ts");
  assert.match(permissions, /user\.role === "super_admin"\) return true/);
  assert.match(permissions, /FROM user_permissions WHERE user_id=\? AND module=\?/);
  const adminDefaults = permissions.slice(permissions.indexOf("admin: ["), permissions.indexOf("editor: ["));
  assert.doesNotMatch(adminDefaults, /users:manage/);
});

test("tela mostra destino da transferência com quantidade e concessão clara", () => {
  const page = read("src/pages/admin/usuarios/index.astro");
  assert.match(page, /data-transfer-to/);
  assert.match(page, /Manter no site, sem dono/);
  assert.match(page, /Transferir para \{other\.name\}/);
  assert.match(page, /os \{item\.properties_count\} imóvel\(is\) dele vão para/);
  assert.match(page, /transferToUserId/);
  assert.match(page, /Gerenciar usuários \(criar, redefinir senha, excluir e transferir imóveis\)/);
  assert.match(page, /Gerencia usuários/);
});
