import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseMoneyToCents,
  parsePropertyFilters,
  slugify,
  validateCustomValues,
} from "../src/lib/property-model.ts";
import { detectImageType } from "../src/lib/image-validation.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("filtros combináveis e campos personalizados são lidos da URL", () => {
  const filters = parsePropertyFilters(new URLSearchParams(
    "q=casa&city_id=Alto+Araguaia+-+MT&purpose=alugar&property_type=Casa&bedrooms=3&area_min=100&min_price=1.000%2C00&cf_aceita_financiamento=sim",
  ));
  assert.equal(filters.q, "casa");
  assert.equal(filters.purpose, "alugar");
  assert.equal(filters.bedrooms, 3);
  assert.equal(filters.minPrice, 100000);
  assert.equal(filters.custom.aceita_financiamento, "sim");
});

test("valores monetários brasileiros viram centavos", () => {
  assert.equal(parseMoneyToCents("650.000,00"), 65000000);
  assert.equal(parseMoneyToCents("1500"), 150000);
  assert.equal(parseMoneyToCents(""), null);
  assert.equal(slugify("Chácara São José"), "chacara-sao-jose");
});

test("campos personalizados validam tipos, opções e obrigatórios", () => {
  const fields = [
    { id: "1", key: "financia", label: "Aceita financiamento", type: "boolean", required: true, active: true, options: [] },
    { id: "2", key: "padrao", label: "Padrão", type: "select", required: true, active: true, options: ["Simples", "Alto"] },
    { id: "3", key: "taxa", label: "Taxa", type: "currency", required: false, active: true, options: [] },
    { id: "4", key: "lazer", label: "Lazer", type: "multiselect", required: false, active: true, options: ["Piscina", "Churrasqueira"] },
  ];
  const ok = validateCustomValues(fields, { financia: true, padrao: "Alto", taxa: "1.250,50", lazer: ["Piscina"] });
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.values.find((item) => item.fieldId === "3").valueNumber, 125050);
  const bad = validateCustomValues(fields, { padrao: "Luxo" });
  assert.ok(bad.errors.some((error) => error.includes("Aceita financiamento")));
  assert.ok(bad.errors.some((error) => error.includes("opção válida")));
});

test("upload aceita somente imagens reconhecidas pela assinatura", () => {
  assert.equal(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(detectImageType(new TextEncoder().encode("<svg></svg>")), null);
});

test("schema D1 cobre imóveis, mídia, campos dinâmicos, leads e admin", () => {
  const migration = read("migrations/0001_initial.sql");
  for (const table of ["admin_users", "admin_sessions", "properties", "media_assets", "custom_fields", "custom_field_values", "leads"]) {
    assert.ok(migration.includes(`CREATE TABLE IF NOT EXISTS ${table}`), table);
  }
  const seed = read("migrations/0002_seed_existing.sql");
  assert.equal((seed.match(/INSERT INTO properties\(/g) || []).length, 8);
  assert.ok(seed.includes("ON CONFLICT(code) DO NOTHING"));
});

test("admin exige login e APIs de escrita exigem CSRF", () => {
  assert.ok(read("src/pages/admin/index.astro").includes('Astro.redirect("/admin/login/")'));
  assert.ok(read("src/lib/server/admin-api.ts").includes("requireCsrf"));
  assert.ok(read("src/lib/server/auth.ts").includes("PBKDF2"));
  assert.match(read("src/lib/server/auth.ts"), /PBKDF2_ITERATIONS = 100_000/);
  assert.ok(read("src/lib/server/auth.ts").includes("HttpOnly"));
});

test("CRECI vazio não aparece no rodapé nem no contato", () => {
  assert.ok(read("src/data/site.config.ts").includes('creci: ""'));
  assert.ok(read("src/components/Footer.astro").includes("{appearance?.creci &&"));
  assert.ok(read("src/pages/contato.astro").includes("{appearance.creci &&"));
});

test("usuário comum só gerencia próprios imóveis/imagens e admin gerencia todos", async () => {
  const schema = read("migrations/0001_initial.sql");
  const db = read("src/lib/server/db.ts");
  const media = read("src/lib/server/media.ts");
  const adminApi = read("src/lib/server/admin-api.ts");
  assert.match(schema, /owner_user_id TEXT REFERENCES admin_users/);
  assert.match(schema, /uploaded_by_user_id TEXT REFERENCES admin_users/);
  assert.match(db, /owner_user_id=\?/);
  assert.match(db, /Você só pode editar imóveis cadastrados por você/);
  assert.match(media, /canManageProperty\(user, propertyId\)/);
  assert.match(media, /canManageMedia\(user, mediaId\)/);
  assert.match(adminApi, /user\.role !== "admin"/);
  for (const rel of ["custom-fields/index.ts", "custom-fields/[id].ts", "catalog/index.ts", "leads/index.ts", "users/index.ts"]) {
    const source = read(`src/pages/api/admin/${rel}`);
    assert.match(source, /requirePermission|requireAdministrator/, rel);
  }
});

test("super admin concede módulos/escopos e cadastros/aparência/backup são editáveis", () => {
  const migration = read("migrations/0003_rbac_catalog_appearance.sql");
  for (const table of ["departments","service_teams","property_categories","property_purposes","user_permissions","user_scopes","site_settings"]) {
    assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`));
  }
  const permissions = read("src/lib/server/permissions.ts");
  assert.match(permissions, /super_admin/);
  assert.match(permissions, /matchesScopes/);
  assert.match(read("src/pages/admin/aparencia/index.astro"), /editor-frame/);
  assert.match(read("src/pages/api/admin/backup/index.ts"), /backup.*export/);
  assert.doesNotMatch(read("src/pages/api/admin/backup/index.ts"), /password_hash|ADMIN_SETUP_TOKEN/);
});

test("filtros avançados recolhidos nas páginas e favicon oficial versionado", async () => {
  const { readFile } = await import("node:fs/promises");
  const panel = await readFile(new URL("../src/components/SearchPanel.astro", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  const layout = await readFile(new URL("../src/layouts/BaseLayout.astro", import.meta.url), "utf8");
  const favicon = await readFile(new URL("../public/favicon.svg", import.meta.url), "utf8");
  assert.match(panel, /data-toggle-advanced/);
  assert.match(panel, /aria-expanded/);
  assert.match(panel, /hidden=\{hasAdvanced \? undefined : true\}/);
  assert.match(panel, /Aplicar filtros/);
  assert.match(panel, /Limpar filtros/);
  assert.match(panel, /Fechar filtros/);
  assert.match(css, /\.search-advanced\[hidden\] \{ display: none !important; \}/);
  assert.match(layout, /favicon\.svg\?v=20261211/);
  assert.match(layout, /apple-touch-icon/);
  assert.match(layout, /site\.webmanifest/);
  assert.match(favicon, /#164f93/);
  assert.doesNotMatch(favicon, /linearGradient/);
});
