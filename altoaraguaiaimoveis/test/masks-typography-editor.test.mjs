import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("máscaras brasileiras cobrem moeda, telefone, CEP, CPF/CNPJ e decimais", () => {
  const masks = read("src/lib/masks.ts");
  for (const fn of ["formatPhoneBR", "formatCurrencyFromDigits", "formatCurrencyFromReais",
    "formatDecimalBR", "formatCep", "formatCpf", "formatCnpj", "whatsappRaw", "applyMask"]) {
    assert.match(masks, new RegExp(`export function ${fn}`));
  }
  const client = read("src/scripts/admin-masks.ts");
  assert.match(client, /MutationObserver/); // campos dinâmicos do editor
  assert.match(client, /"paste"/);
  assert.match(client, /formatInput\(input, true\)/); // registro existente ao editar
  assert.match(read("src/layouts/AdminLayout.astro"), /initAdminMasks\(\)/);
});

test("formulário de imóvel usa máscaras em valores, áreas, CEP e contatos", () => {
  const form = read("src/components/admin/PropertyForm.astro");
  for (const mask of ["currency", "decimal", "cep", "phone", "whatsapp", "uf", "integer", "decimal-signed"]) {
    assert.match(form, new RegExp(`data-mask="${mask}"`));
  }
  assert.match(form, /field\.type === "currency" \? "currency"/);
});

test("servidor interpreta valores formatados em pt-BR sem duplicar", () => {
  const model = read("src/lib/property-model.ts");
  assert.match(model, /parseOptionalNumber/);
  assert.match(model, /replace\(\/\\\.\/g, ""\)/);
});

test("tracejado de edição não existe fora do editor", () => {
  const bridge = read("src/components/EditorBridge.astro");
  assert.doesNotMatch(bridge, /<style/); // Astro não coleta CSS global do componente
  assert.match(bridge, /window\.parent === window/);
  assert.match(bridge, /html\.alto-editor-mode \[data-editor-id\]:hover/);
  const global = read("src/styles/global.css");
  assert.doesNotMatch(global, /data-editor-id/);
});

test("tipografia leve: sem pesos 800/900 no site e no painel", () => {
  for (const path of ["src/styles/global.css", "src/styles/admin.css"]) {
    const css = read(path);
    assert.doesNotMatch(css, /font-weight:\s*(800|900)/, path);
    assert.match(css, /Leveza tipográfica/);
  }
  assert.match(read("src/styles/admin.css"), /\.admin-field \{ font-weight: 500/);
  assert.match(read("src/styles/global.css"), /strong, b \{ font-weight: 600; \}/);
});
