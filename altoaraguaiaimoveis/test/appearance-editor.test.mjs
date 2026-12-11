import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defaultAppearance, sanitizeAppearance } from "../src/lib/appearance-model.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("aparência antiga é convertida sem perder textos, ordem e visibilidade", () => {
  const value = sanitizeAppearance({
    logoUrl: "/logo-antiga.svg",
    primaryColor: "#123456",
    heroTitle: "Título já publicado",
    bannerTitle: "Banner antigo",
    bannerText: "Texto do banner",
    homeSectionsOrder: "depoimentos,categorias,destaques,rural,beneficios,anuncie",
    showCategories: false,
    phone: "(66) 3481-2792",
    whatsapp: "556634812792",
  });
  assert.equal(value.logoUrl, "/logo-antiga.svg");
  assert.equal(value.primaryColor, "#123456");
  assert.equal(value.heroTitle, "Título já publicado");
  assert.equal(value.blocks[0].type, "banner");
  assert.equal(value.blocks[1].id, "depoimentos");
  assert.equal(value.blocks.find((block) => block.id === "categorias").visible, false);
  assert.equal(value.channels.urban.whatsapp, "556634812792");
});

test("sanitização bloqueia script, URLs perigosas e valores fora do limite", () => {
  const value = sanitizeAppearance({
    siteName: "<script>alert(1)</script>Alto Araguaia",
    logoUrl: "javascript:alert(1)",
    heroImageUrl: "http://example.com/foto.jpg",
    headerCtaHref: "javascript:alert(1)",
    primaryColor: "red; background:url(javascript:alert(1))",
    fontFamily: "DM Sans; } body{display:none}",
    baseFontSize: 99,
    containerWidth: 9999,
    email: "nao-e-email",
    blocks: [
      { id: "x", type: "script", title: "<img src=x onerror=alert(1)>Texto", buttonHref: "data:text/html,oi" },
      { id: "x", type: "text", title: "Duplicado" },
    ],
    menuItems: [{ label: "Perigoso", href: "javascript:alert(1)", visible: true }],
  });
  assert.equal(value.siteName, "alert(1)Alto Araguaia");
  assert.equal(value.logoUrl, defaultAppearance.logoUrl);
  assert.equal(value.heroImageUrl, defaultAppearance.heroImageUrl);
  assert.equal(value.headerCtaHref, "/anuncie-seu-imovel/");
  assert.equal(value.primaryColor, defaultAppearance.primaryColor);
  assert.doesNotMatch(value.fontFamily, /[;{}]/);
  assert.equal(value.baseFontSize, 22);
  assert.equal(value.containerWidth, 1600);
  assert.equal(value.email, defaultAppearance.email);
  assert.equal(value.blocks[0].type, "text");
  assert.doesNotMatch(value.blocks[0].title, /<|>/);
  assert.equal(value.blocks[0].buttonHref, "");
  assert.notEqual(value.blocks[0].id, value.blocks[1].id);
  assert.equal(value.menuItems[0].href, "/");
});

test("canais urbano e rural são independentes e CRECI vazio continua oculto", () => {
  const value = sanitizeAppearance({
    creci: "",
    channels: {
      urban: { label: "Urbanos", phone: "(66) 3481-2792", whatsapp: "+55 (66) 3481-2792", creci: "" },
      rural: { label: "Rurais", phone: "(66) 99999-0000", whatsapp: "5566999990000", creci: "" },
    },
  });
  assert.equal(value.channels.urban.whatsapp, "556634812792");
  assert.equal(value.channels.rural.whatsapp, "5566999990000");
  assert.equal(value.creci, "");
  assert.match(read("src/components/Footer.astro"), /appearance\?\.creci &&/);
  assert.match(read("src/pages/contato.astro"), /appearance\.creci &&/);
});

test("editor usa site real, seleção, breadcrumb, dispositivos, blocos e publicação", () => {
  const editor = read("src/pages/admin/aparencia/index.astro");
  const bridge = read("src/components/EditorBridge.astro");
  assert.match(editor, /editor=1&draft=1/);
  assert.match(editor, /editor-breadcrumb/);
  assert.match(editor, /data-device="tablet"/);
  assert.match(editor, /data-device="mobile"/);
  assert.match(editor, /data-add-block/);
  assert.match(editor, /Publicar alterações/);
  assert.match(editor, /Restaurar aparência padrão/);
  assert.match(bridge, /data-editor-id/);
  assert.match(bridge, /editor-selected/);
  assert.match(bridge, /scrollIntoView/);
  assert.match(bridge, /reorder-block/);
  assert.match(bridge, /Arrastar seção/);
});

test("rascunho só aparece para quem pode ver aparência e salvar exige edit", () => {
  const settings = read("src/lib/server/settings.ts");
  const api = read("src/pages/api/admin/appearance/index.ts");
  assert.match(settings, /appearance_draft/);
  assert.match(settings, /hasPermission\(user, "appearance", "view"\)/);
  assert.match(settings, /appearance_history/);
  assert.match(api, /requirePermission\(user, "appearance", "view"\)/);
  assert.equal((api.match(/requirePermission\(user, "appearance", "edit"\)/g) || []).length, 2);
  assert.match(api, /action === "publish"/);
  assert.match(api, /action === "restore"/);
});

test("aviso rural depende do canal salvo e upload exige permissão adequada", () => {
  assert.match(read("src/pages/admin/index.astro"), /appearance\.channels\.rural\.whatsapp/);
  const upload = read("src/pages/api/admin/media/upload.ts");
  assert.match(upload, /hasPermission\(user, "media", "create"\)/);
  assert.match(upload, /hasPermission\(user, "appearance", "edit"\)/);
});
