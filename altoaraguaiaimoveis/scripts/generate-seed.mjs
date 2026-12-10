import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const propertiesDir = path.join(root, "src/content/properties");
const output = path.join(root, "migrations/0002_seed_existing.sql");

const sql = (value) => value === null || value === undefined
  ? "NULL"
  : typeof value === "number"
    ? String(value)
    : `'${String(value).replace(/'/g, "''")}'`;

function parseValue(raw) {
  const value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"')) return JSON.parse(value);
  if (value.startsWith("[") && value.endsWith("]")) {
    return value.slice(1, -1).split(",").map((item) => item.trim().replace(/^"|"$/g, "")).filter(Boolean);
  }
  if (value === "true") return true;
  if (value === "false") return false;
  const number = Number(value);
  return Number.isFinite(number) && value !== "" ? number : value;
}

function parseMarkdown(file) {
  const raw = fs.readFileSync(file, "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`Frontmatter inválido: ${file}`);
  const data = {};
  const lines = match[1].split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const field = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!field) continue;
    if (field[2] === "") {
      const list = [];
      while (lines[i + 1]?.match(/^\s+-\s+/)) {
        i += 1;
        list.push(lines[i].replace(/^\s+-\s+/, "").replace(/^"|"$/g, ""));
      }
      data[field[1]] = list;
    } else {
      data[field[1]] = parseValue(field[2]);
    }
  }
  return { data, body: match[2].trim(), slug: path.basename(file, ".md") };
}

const operationMap = { Venda: "venda", Aluguel: "aluguel", "Venda e locação": "venda_e_aluguel" };
const properties = fs.readdirSync(propertiesDir)
  .filter((file) => file.endsWith(".md"))
  .sort()
  .map((file) => parseMarkdown(path.join(propertiesDir, file)));

const types = [...new Map(properties.map(({ data }) => [data.type, data.category])).entries()];
const locations = [...new Map(properties.map(({ data }) => [
  `${data.city}|${data.state}|${data.neighborhood}`,
  data,
])).values()];

const lines = [
  "-- Seed idempotente dos imóveis que já existiam no site.",
  "-- Todos estavam marcados como sample=true; a flag é preservada para revisão no painel.",
  "-- Rodar novamente não sobrescreve edições feitas no painel (ON CONFLICT DO NOTHING).",
  "",
];

for (const [index, [name, category]] of types.entries()) {
  const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  lines.push(`INSERT INTO property_types(id,name,slug,category,sort_order) VALUES(${sql(`type-${slug}`)},${sql(name)},${sql(slug)},${sql(category)},${index}) ON CONFLICT(name) DO NOTHING;`);
}
for (const [index, data] of locations.entries()) {
  lines.push(`INSERT INTO locations(id,city,state,neighborhood,sort_order) VALUES(${sql(`loc-${index + 1}`)},${sql(data.city)},${sql(data.state)},${sql(data.neighborhood)},${index}) ON CONFLICT(city,state,neighborhood) DO NOTHING;`);
}
lines.push("");

for (const { data, body, slug } of properties) {
  const id = `seed-${data.code.toLowerCase()}`;
  const priceCents = Math.round(Number(data.price) * 100);
  const rentCents = data.rentPrice ? Math.round(Number(data.rentPrice) * 100) : null;
  lines.push(
    `INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES(` +
    [id, slug, data.code, data.title, data.summary, body, data.category, data.type, operationMap[data.operation],
      "publicado", data.featured ? 1 : 0, data.sample ? 1 : 0, priceCents, rentCents, data.area, data.areaUnit,
      data.bedrooms || 0, data.bathrooms || 0, data.garage || 0, data.neighborhood, data.city, data.state]
      .map(sql).join(",") +
    `,datetime('now')) ON CONFLICT(code) DO NOTHING;`,
  );
  for (const [index, feature] of (data.features || []).entries()) {
    lines.push(`INSERT INTO property_features(property_id,feature,sort_order) SELECT id,${sql(feature)},${index} FROM properties WHERE code=${sql(data.code)} ON CONFLICT(property_id,feature) DO NOTHING;`);
  }
  for (const [index, image] of (data.images || []).entries()) {
    lines.push(
      `INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) ` +
      `SELECT ${sql(`${id}-img-${index + 1}`)},id,'property','external',${sql(image)},${sql(path.basename(image))},'image/webp',${sql(data.title)},${index},${index === 0 ? 1 : 0} ` +
      `FROM properties WHERE code=${sql(data.code)} ON CONFLICT(id) DO NOTHING;`,
    );
  }
  lines.push("");
}

lines.push(
  "-- Campos personalizados de exemplo: desativados por padrão para não alterar o cadastro atual.",
  "INSERT INTO custom_fields(id,field_key,label,field_type,help_text,active,sort_order,options_json,show_on_card,show_on_detail,filterable) VALUES",
  "('field-aceita-financiamento','aceita_financiamento','Aceita financiamento','boolean','Exemplo: ative em Painel > Campos do imóvel.',0,100,'[]',1,1,1),",
  "('field-mobiliado','mobiliado','Mobiliado','boolean','Exemplo de campo sim/não.',0,101,'[]',0,1,1),",
  "('field-padrao-acabamento','padrao_acabamento','Padrão de acabamento','select','Exemplo de campo de escolha.',0,102,'[\"Simples\",\"Médio\",\"Alto padrão\"]',0,1,1)",
  "ON CONFLICT(field_key) DO NOTHING;",
  "",
);

fs.writeFileSync(output, lines.join("\n"));
console.log(`Seed gerado: ${output} (${properties.length} imóveis)`);
