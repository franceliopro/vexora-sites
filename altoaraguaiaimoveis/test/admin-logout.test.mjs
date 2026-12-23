import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("um único botão Sair por tela: topo do painel e barra do editor", () => {
  const layout = read("src/layouts/AdminLayout.astro");
  // Só o Sair do topo (ao lado do nome); nada de duplicar no menu lateral
  // nem na caixinha do usuário embaixo.
  assert.equal((layout.match(/data-logout>Sair<\/button>/g) || []).length, 1);
  assert.match(layout, /class="admin-topbar-logout" data-logout>Sair<\/button>/);
  assert.doesNotMatch(layout, /admin-nav-logout/);
  assert.match(layout, /querySelectorAll<HTMLButtonElement>\("\[data-logout\]"\)/);
  assert.match(layout, /fetch\("\/api\/admin\/logout\/", \{ method: "POST"/);
  assert.match(layout, /window\.location\.href = "\/admin\/login\/"/);

  const editor = read("src/pages/admin/aparencia/index.astro");
  assert.equal((editor.match(/data-logout>Sair<\/button>/g) || []).length, 1);
  assert.match(editor, /<button type="button" data-logout>Sair<\/button>/);

  const css = read("src/styles/admin.css");
  // A barra lateral rola por dentro: o fim do menu não cai fora da tela.
  assert.match(css, /\.admin-sidebar\{[^}]*overflow-y:auto/);
  assert.match(css, /\.admin-topbar\{position:sticky/);
});

test("logout encerra a sessão no servidor e limpa os cookies", () => {
  const auth = read("src/lib/server/auth.ts");
  assert.match(auth, /DELETE FROM admin_sessions WHERE token_hash=\?/);
  assert.match(auth, /SESSION_COOKIE\}=; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=0/);
  assert.match(auth, /CSRF_COOKIE\}=; Path=\/; Secure; SameSite=Lax; Max-Age=0/);

  const api = read("src/pages/api/admin/logout.ts");
  assert.match(api, /requireCsrf\(request\)/);
  assert.match(api, /await logout\(request\)/);
});
