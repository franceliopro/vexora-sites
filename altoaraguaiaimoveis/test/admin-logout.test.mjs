import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("botão Sair visível no menu, no topo do painel e no editor de aparência", () => {
  const layout = read("src/layouts/AdminLayout.astro");
  // Menu lateral (visível também no mobile) e topo fixo da área principal.
  assert.match(layout, /class="admin-nav-logout" data-logout>Sair<\/button>/);
  assert.match(layout, /class="admin-topbar-logout" data-logout>Sair<\/button>/);
  // Todos os botões Sair são ligados, não só o primeiro.
  assert.match(layout, /querySelectorAll<HTMLButtonElement>\("\[data-logout\]"\)/);
  assert.match(layout, /fetch\("\/api\/admin\/logout\/", \{ method: "POST"/);
  assert.match(layout, /window\.location\.href = "\/admin\/login\/"/);

  const editor = read("src/pages/admin/aparencia/index.astro");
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
