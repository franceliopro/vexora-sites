import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const form = read("src/components/ContactForm.astro");
const page = read("src/pages/anuncie-seu-imovel.astro");

test("contato e anúncio registram lead na API do próprio site", () => {
  assert.ok(page.includes('PUBLIC_ANNOUNCEMENTS_ENDPOINT || "/api/leads/"'));
  assert.ok(form.includes('PUBLIC_CONTACT_ENDPOINT || "/api/leads/"'));
  assert.ok(form.includes('data-kind={variant === "announce" ? "anuncio" : "contato"}'));
});

test("resposta de sucesso do anúncio diz recebido, não publicado", () => {
  assert.ok(form.includes("Recebemos sua submissão. A equipe irá analisá-la"));
  assert.ok(!form.includes("Anúncio publicado"));
});
