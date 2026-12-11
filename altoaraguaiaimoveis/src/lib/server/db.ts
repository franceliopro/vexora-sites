import {
  centsToReais,
  formatCustomValue,
  parseMoneyToCents,
  parseNonNegativeInt,
  parseOptionalNumber,
  slugify,
  validateCustomValues,
  type CustomFieldDTO,
  type CustomFieldType,
  type PropertyDTO,
  type PropertyFilters,
  type PropertyImageDTO,
} from "../property-model";
import { getEnv, requireDb } from "./env";
import type { AdminUser } from "./auth";
import { hasPermission, matchesScopes, userScopes } from "./permissions";

const nowSql = "datetime('now')";
const bool = (value: unknown) => Number(value) === 1;
const text = (value: unknown) => String(value ?? "");

export async function databaseReady(): Promise<boolean> {
  const env = await getEnv();
  if (!env.DB) return false;
  try {
    await env.DB.prepare("SELECT id FROM properties LIMIT 1").first();
    return true;
  } catch {
    return false;
  }
}

function mapCustomField(row: any): CustomFieldDTO {
  let options: string[] = [];
  let config: Record<string, unknown> = {};
  try { options = JSON.parse(row.options_json || "[]"); } catch { options = []; }
  try { config = JSON.parse(row.config_json || "{}"); } catch { config = {}; }
  return {
    id: row.id,
    key: row.field_key,
    label: row.label,
    type: row.field_type as CustomFieldType,
    helpText: text(row.help_text),
    placeholder: text(row.placeholder),
    required: bool(row.required),
    active: bool(row.active),
    sortOrder: Number(row.sort_order || 0),
    options: Array.isArray(options) ? options.map(String) : [],
    config,
    showOnCard: bool(row.show_on_card),
    showOnDetail: bool(row.show_on_detail),
    filterable: bool(row.filterable),
    deletedAt: row.deleted_at || null,
    valuesCount: row.values_count === undefined ? undefined : Number(row.values_count || 0),
  };
}

export async function listCustomFields(includeDeleted = false): Promise<CustomFieldDTO[]> {
  const db = await requireDb();
  const { results } = await db.prepare(
    `SELECT f.*, COUNT(v.property_id) AS values_count
     FROM custom_fields f LEFT JOIN custom_field_values v ON v.field_id=f.id
     ${includeDeleted ? "" : "WHERE f.deleted_at IS NULL"}
     GROUP BY f.id ORDER BY f.sort_order, f.created_at`,
  ).all<any>();
  return results.map(mapCustomField);
}

export async function activeCustomFields(): Promise<CustomFieldDTO[]> {
  return (await listCustomFields()).filter((field) => field.active);
}

function mapImage(row: any): PropertyImageDTO {
  return {
    id: row.id,
    url: row.url || `/api/media/${row.id}/`,
    alt: text(row.alt_text),
    sortOrder: Number(row.sort_order || 0),
    isCover: bool(row.is_cover),
    storageProvider: row.storage_provider,
    filename: text(row.filename),
    sizeBytes: Number(row.size_bytes || 0),
  };
}

async function hydrateProperties(rows: any[]): Promise<PropertyDTO[]> {
  if (!rows.length) return [];
  const db = await requireDb();
  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(",");
  const [featuresResult, imagesResult, fields, valuesResult] = await Promise.all([
    db.prepare(`SELECT property_id,feature FROM property_features WHERE property_id IN (${placeholders}) ORDER BY sort_order`).bind(...ids).all<any>(),
    db.prepare(`SELECT * FROM media_assets WHERE property_id IN (${placeholders}) AND purpose='property' ORDER BY is_cover DESC, sort_order, created_at`).bind(...ids).all<any>(),
    listCustomFields(true),
    db.prepare(`SELECT * FROM custom_field_values WHERE property_id IN (${placeholders})`).bind(...ids).all<any>(),
  ]);
  const fieldById = new Map(fields.map((field) => [field.id, field]));
  const features = new Map<string, string[]>();
  for (const row of featuresResult.results) {
    features.set(row.property_id, [...(features.get(row.property_id) || []), row.feature]);
  }
  const images = new Map<string, PropertyImageDTO[]>();
  for (const row of imagesResult.results) {
    images.set(row.property_id, [...(images.get(row.property_id) || []), mapImage(row)]);
  }
  const custom = new Map<string, PropertyDTO["customValues"]>();
  for (const row of valuesResult.results) {
    const field = fieldById.get(row.field_id);
    if (!field || field.deletedAt || !field.active) continue;
    let value: unknown = row.value_text;
    if (field.type === "number") value = row.value_number;
    else if (field.type === "currency") value = row.value_number === null ? null : Number(row.value_number) / 100;
    else if (field.type === "boolean") value = bool(row.value_boolean);
    else if (field.type === "date") value = row.value_date;
    else if (field.type === "multiselect" || field.type === "gallery") {
      try { value = JSON.parse(row.value_json || "[]"); } catch { value = []; }
    } else if (field.type === "image") value = row.value_text;
    const list = custom.get(row.property_id) || [];
    list.push({ field, value, display: formatCustomValue(field, value) });
    custom.set(row.property_id, list);
  }
  for (const list of custom.values()) list.sort((a, b) => a.field.sortOrder - b.field.sortOrder);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    summary: text(row.summary),
    description: text(row.description),
    category: row.category,
    type: row.type_name,
    typeId: row.type_id,
    operation: row.operation,
    status: row.status,
    featured: bool(row.featured),
    sample: bool(row.sample),
    price: centsToReais(row.price_cents),
    rentPrice: centsToReais(row.rent_price_cents),
    condoFee: centsToReais(row.condo_fee_cents),
    iptu: centsToReais(row.iptu_cents),
    area: row.area === null ? null : Number(row.area),
    builtArea: row.built_area === null ? null : Number(row.built_area),
    landArea: row.land_area === null ? null : Number(row.land_area),
    areaUnit: row.area_unit,
    bedrooms: Number(row.bedrooms || 0),
    suites: Number(row.suites || 0),
    bathrooms: Number(row.bathrooms || 0),
    garage: Number(row.garage || 0),
    address: text(row.address),
    neighborhood: text(row.neighborhood),
    city: row.city,
    state: row.state,
    zipCode: text(row.zip_code),
    condominium: text(row.condominium),
    region: text(row.region),
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    videoUrl: text(row.video_url),
    virtualTourUrl: text(row.virtual_tour_url),
    contactPhone: text(row.contact_phone),
    contactWhatsapp: text(row.contact_whatsapp),
    seoTitle: text(row.seo_title),
    seoDescription: text(row.seo_description),
    departmentId: row.department_id || null,
    teamId: row.team_id || null,
    categoryId: row.category_id || null,
    purposeId: row.purpose_id || null,
    features: features.get(row.id) || [],
    images: images.get(row.id) || [],
    customValues: custom.get(row.id) || [],
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

const like = (value: string) => `%${value.replace(/[%_\\]/g, "\\$&")}%`;

export async function listPublicProperties(filters: PropertyFilters, limit = 60): Promise<PropertyDTO[]> {
  const db = await requireDb();
  const where: string[] = ["p.status='publicado'"];
  const binds: unknown[] = [];
  const add = (sql: string, ...values: unknown[]) => { where.push(sql); binds.push(...values); };

  if (filters.category) add("p.category=?", filters.category);
  if (filters.type) add("lower(p.type_name)=lower(?)", filters.type);
  if (filters.city) {
    const city = filters.city.split(" - ")[0].trim();
    add("lower(p.city) LIKE lower(?) ESCAPE '\\'", like(city));
  }
  if (filters.neighborhood) add("lower(p.neighborhood) LIKE lower(?) ESCAPE '\\'", like(filters.neighborhood));
  if (filters.condominium) add("lower(p.condominium) LIKE lower(?) ESCAPE '\\'", like(filters.condominium));
  if (filters.region) add("lower(p.region) LIKE lower(?) ESCAPE '\\'", like(filters.region));
  if (filters.code) add("lower(p.code) LIKE lower(?) ESCAPE '\\'", like(filters.code));
  if (filters.q) {
    const q = like(filters.q);
    add(`(lower(p.title) LIKE lower(?) ESCAPE '\\' OR lower(p.code) LIKE lower(?) ESCAPE '\\'
      OR lower(p.summary) LIKE lower(?) ESCAPE '\\' OR lower(p.description) LIKE lower(?) ESCAPE '\\'
      OR lower(p.neighborhood) LIKE lower(?) ESCAPE '\\' OR lower(p.city) LIKE lower(?) ESCAPE '\\'
      OR lower(p.type_name) LIKE lower(?) ESCAPE '\\'
      OR EXISTS (SELECT 1 FROM property_features f WHERE f.property_id=p.id AND lower(f.feature) LIKE lower(?) ESCAPE '\\'))`,
      q, q, q, q, q, q, q, q);
  }
  if (filters.purpose === "comprar" || filters.purpose === "vender") add("p.operation IN ('venda','venda_e_aluguel')");
  if (filters.purpose === "alugar") add("p.operation IN ('aluguel','venda_e_aluguel')");
  if (filters.bedrooms) add("p.bedrooms>=?", filters.bedrooms);
  if (filters.bathrooms) add("p.bathrooms>=?", filters.bathrooms);
  if (filters.parking) add("p.garage>=?", filters.parking);
  const areaSqm = "CASE WHEN p.area_unit='ha' THEN COALESCE(p.area,0)*10000 ELSE COALESCE(p.area,0) END";
  if (filters.areaMin) add(`${areaSqm}>=?`, filters.areaMin);
  if (filters.areaMax) add(`${areaSqm}<=?`, filters.areaMax);
  const effectivePrice = filters.purpose === "alugar"
    ? "COALESCE(p.rent_price_cents, CASE WHEN p.operation='aluguel' THEN p.price_cents END)"
    : "COALESCE(p.price_cents, p.rent_price_cents)";
  if (filters.minPrice) add(`${effectivePrice}>=?`, filters.minPrice);
  if (filters.maxPrice) add(`${effectivePrice}<=?`, filters.maxPrice);

  const fields = await activeCustomFields();
  for (const [key, raw] of Object.entries(filters.custom)) {
    const field = fields.find((item) => item.key === key && item.filterable);
    if (!field) continue;
    if (field.type === "boolean") {
      add(`EXISTS (SELECT 1 FROM custom_field_values v WHERE v.property_id=p.id AND v.field_id=? AND v.value_boolean=?)`,
        field.id, raw === "sim" || raw === "true" || raw === "1" ? 1 : 0);
    } else if (field.type === "number") {
      const number = parseOptionalNumber(raw);
      if (number !== null) add(`EXISTS (SELECT 1 FROM custom_field_values v WHERE v.property_id=p.id AND v.field_id=? AND v.value_number>=?)`, field.id, number);
    } else if (field.type === "currency") {
      const cents = parseMoneyToCents(raw);
      if (cents !== null) add(`EXISTS (SELECT 1 FROM custom_field_values v WHERE v.property_id=p.id AND v.field_id=? AND v.value_number<=?)`, field.id, cents);
    } else if (field.type === "date") {
      add(`EXISTS (SELECT 1 FROM custom_field_values v WHERE v.property_id=p.id AND v.field_id=? AND v.value_date=?)`, field.id, raw);
    } else {
      add(`EXISTS (SELECT 1 FROM custom_field_values v WHERE v.property_id=p.id AND v.field_id=? AND lower(COALESCE(v.value_text,'')) LIKE lower(?) ESCAPE '\\')`,
        field.id, like(raw));
    }
  }

  const order = filters.order === "price_asc" ? `${effectivePrice} ASC`
    : filters.order === "price_desc" ? `${effectivePrice} DESC`
    : filters.order === "area_desc" ? `${areaSqm} DESC`
    : "p.featured DESC, COALESCE(p.published_at,p.created_at) DESC";
  const { results } = await db.prepare(
    `SELECT p.* FROM properties p WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ?`,
  ).bind(...binds, Math.min(Math.max(limit, 1), 200)).all<any>();
  return hydrateProperties(results);
}

export async function featuredProperties(limit = 8): Promise<PropertyDTO[]> {
  const db = await requireDb();
  const { results } = await db.prepare(
    `SELECT * FROM properties WHERE status='publicado'
     ORDER BY featured DESC, COALESCE(published_at,created_at) DESC LIMIT ?`,
  ).bind(limit).all<any>();
  return hydrateProperties(results);
}

export async function getPropertyBySlug(slug: string, publicOnly = true): Promise<PropertyDTO | null> {
  const db = await requireDb();
  const row = await db.prepare(
    `SELECT * FROM properties WHERE slug=? ${publicOnly ? "AND status IN ('publicado','vendido','alugado')" : ""}`,
  ).bind(slug).first<any>();
  return row ? (await hydrateProperties([row]))[0] : null;
}

export async function getPropertyById(id: string): Promise<PropertyDTO | null> {
  const db = await requireDb();
  const row = await db.prepare("SELECT * FROM properties WHERE id=?").bind(id).first<any>();
  return row ? (await hydrateProperties([row]))[0] : null;
}

export async function relatedProperties(property: PropertyDTO, limit = 3): Promise<PropertyDTO[]> {
  const db = await requireDb();
  const { results } = await db.prepare(
    `SELECT * FROM properties WHERE status='publicado' AND category=? AND id<>?
     ORDER BY featured DESC, COALESCE(published_at,created_at) DESC LIMIT ?`,
  ).bind(property.category, property.id, limit).all<any>();
  return hydrateProperties(results);
}

export async function publicFacets(): Promise<{ cities: string[]; types: string[]; neighborhoods: string[] }> {
  const db = await requireDb();
  const [cities, types, neighborhoods] = await Promise.all([
    db.prepare("SELECT DISTINCT city,state FROM properties WHERE status='publicado' ORDER BY city").all<any>(),
    db.prepare("SELECT DISTINCT type_name FROM properties WHERE status='publicado' ORDER BY type_name").all<any>(),
    db.prepare("SELECT DISTINCT neighborhood FROM properties WHERE status='publicado' AND neighborhood<>'' ORDER BY neighborhood").all<any>(),
  ]);
  return {
    cities: cities.results.map((row) => `${row.city} - ${row.state}`),
    types: types.results.map((row) => row.type_name),
    neighborhoods: neighborhoods.results.map((row) => row.neighborhood),
  };
}

export async function canManageProperty(user: AdminUser, propertyId: string): Promise<boolean> {
  const db = await requireDb();
  const row = await db.prepare("SELECT * FROM properties WHERE id=?").bind(propertyId).first<any>();
  if (!row) return false;
  if (user.role === "super_admin" || user.role === "admin") return true;
  if (row.owner_user_id === user.id) return true;
  if (!(await hasPermission(user, "properties", "manage"))) return false;
  return matchesScopes(await userScopes(user), row);
}

export async function listAdminProperties(user: AdminUser, search = "", status = ""): Promise<PropertyDTO[]> {
  const db = await requireDb();
  const where: string[] = [];
  const binds: unknown[] = [];
  if (search) {
    where.push("(lower(title) LIKE lower(?) OR lower(code) LIKE lower(?) OR lower(city) LIKE lower(?))");
    binds.push(like(search), like(search), like(search));
  }
  if (status) { where.push("status=?"); binds.push(status); }
  const { results } = await db.prepare(
    `SELECT * FROM properties ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY updated_at DESC LIMIT 500`,
  ).bind(...binds).all<any>();
  if (user.role === "super_admin" || user.role === "admin") return hydrateProperties(results.slice(0, 200));
  const canManageScope = await hasPermission(user, "properties", "manage");
  const scopes = await userScopes(user);
  return hydrateProperties(results.filter((row) =>
    row.owner_user_id === user.id || (canManageScope && matchesScopes(scopes, row))).slice(0, 200));
}

export interface PropertyInputResult { id?: string; slug?: string; errors: string[] }

export async function saveProperty(user: AdminUser, input: Record<string, unknown>, existingId?: string): Promise<PropertyInputResult> {
  const db = await requireDb();
  const errors: string[] = [];
  const title = text(input.title).trim();
  const code = text(input.code).trim().toUpperCase();
  const city = text(input.city).trim();
  const state = text(input.state).trim().toUpperCase();
  const typeName = text(input.type).trim();
  const category = text(input.category);
  const operation = text(input.operation);
  const status = text(input.status || "rascunho");
  if (!title) errors.push("Informe o título do imóvel.");
  if (!code) errors.push("Informe o código do imóvel.");
  if (!city || !state) errors.push("Informe cidade e UF.");
  if (!typeName) errors.push("Selecione o tipo do imóvel.");
  if (!["urbano", "rural"].includes(category)) errors.push("Selecione urbano ou rural.");
  if (!["venda", "aluguel", "venda_e_aluguel"].includes(operation)) errors.push("Selecione a pretensão.");
  if (!["rascunho", "publicado", "arquivado", "vendido", "alugado"].includes(status)) errors.push("Status inválido.");

  if (existingId && !(await canManageProperty(user, existingId))) {
    return { errors: ["Você só pode editar imóveis cadastrados por você ou do seu setor autorizado."] };
  }
  if (!existingId && !(await hasPermission(user, "properties", "create"))) {
    return { errors: ["Você não tem permissão para cadastrar imóveis."] };
  }
  if (["publicado","vendido","alugado"].includes(status) && !(await hasPermission(user, "properties", "publish"))) {
    return { errors: ["Você pode salvar como rascunho, mas não tem permissão para publicar."] };
  }
  const scopeCandidate = {
    department_id: text(input.departmentId), team_id: text(input.teamId),
    category_id: text(input.categoryId), purpose_id: text(input.purposeId),
    category, operation, city,
  };
  if (user.role === "editor" && !matchesScopes(await userScopes(user), scopeCandidate)) {
    return { errors: ["Este imóvel está fora dos setores/cidades/categorias atribuídos a você."] };
  }
  const fields = await activeCustomFields();
  const customInput = (input.custom && typeof input.custom === "object" && !Array.isArray(input.custom))
    ? input.custom as Record<string, unknown> : {};
  const custom = validateCustomValues(fields, customInput);
  errors.push(...custom.errors);
  if (errors.length) return { errors };

  const id = existingId || crypto.randomUUID();
  let slug = slugify(text(input.slug).trim() || `${title}-${code}`);
  const slugOwner = await db.prepare("SELECT id FROM properties WHERE slug=? AND id<>?").bind(slug, id).first<any>();
  if (slugOwner) slug = `${slug}-${slugify(code)}`;
  const codeOwner = await db.prepare("SELECT id FROM properties WHERE lower(code)=lower(?) AND id<>?").bind(code, id).first<any>();
  if (codeOwner) return { errors: [`Já existe um imóvel com o código ${code}.`] };

  const typeRow = await db.prepare("SELECT id FROM property_types WHERE lower(name)=lower(?)").bind(typeName).first<any>();
  const values = [
    slug, code, title, text(input.summary).trim(), text(input.description).trim(), category,
    typeRow?.id || null, typeName, operation, status,
    input.featured ? 1 : 0, input.sample ? 1 : 0,
    parseMoneyToCents(input.price), parseMoneyToCents(input.rentPrice),
    parseMoneyToCents(input.condoFee), parseMoneyToCents(input.iptu),
    parseOptionalNumber(input.area), parseOptionalNumber(input.builtArea), parseOptionalNumber(input.landArea),
    input.areaUnit === "ha" ? "ha" : "m²",
    parseNonNegativeInt(input.bedrooms), parseNonNegativeInt(input.suites),
    parseNonNegativeInt(input.bathrooms), parseNonNegativeInt(input.garage),
    text(input.address).trim(), text(input.neighborhood).trim(), city, state,
    text(input.zipCode).trim(), text(input.condominium).trim(), text(input.region).trim(),
    parseOptionalNumber(input.latitude), parseOptionalNumber(input.longitude),
    text(input.videoUrl).trim(), text(input.virtualTourUrl).trim(),
    text(input.contactPhone).trim(), text(input.contactWhatsapp).replace(/\D/g, ""),
    text(input.seoTitle).trim(), text(input.seoDescription).trim(),
    text(input.departmentId).trim() || null, text(input.teamId).trim() || null,
    text(input.categoryId).trim() || null, text(input.purposeId).trim() || null,
  ];
  const columns = `slug,code,title,summary,description,category,type_id,type_name,operation,status,featured,sample,
    price_cents,rent_price_cents,condo_fee_cents,iptu_cents,area,built_area,land_area,area_unit,
    bedrooms,suites,bathrooms,garage,address,neighborhood,city,state,zip_code,condominium,region,
    latitude,longitude,video_url,virtual_tour_url,contact_phone,contact_whatsapp,seo_title,seo_description,department_id,team_id,category_id,purpose_id`;

  if (existingId) {
    const assignments = columns.split(",").map((column) => `${column.trim()}=?`).join(",");
    await db.prepare(
      `UPDATE properties SET ${assignments},
       published_at=CASE WHEN ?='publicado' AND published_at IS NULL THEN ${nowSql} ELSE published_at END,
       updated_at=${nowSql} WHERE id=?`,
    ).bind(...values, status, id).run();
  } else {
    await db.prepare(
      `INSERT INTO properties(id,${columns},owner_user_id,published_at) VALUES(?,${values.map(() => "?").join(",")},?,
       CASE WHEN ?='publicado' THEN ${nowSql} ELSE NULL END)`,
    ).bind(id, ...values, user.id, status).run();
  }

  const features = Array.isArray(input.features)
    ? input.features.map(String)
    : text(input.features).split("\n");
  const cleanFeatures = [...new Set(features.map((item) => item.trim()).filter(Boolean))].slice(0, 40);
  const statements: D1PreparedStatement[] = [
    db.prepare("DELETE FROM property_features WHERE property_id=?").bind(id),
    ...cleanFeatures.map((feature, index) =>
      db.prepare("INSERT INTO property_features(property_id,feature,sort_order) VALUES(?,?,?)").bind(id, feature, index)),
    db.prepare("DELETE FROM custom_field_values WHERE property_id=?").bind(id),
    ...custom.values.map((value) => db.prepare(
      `INSERT INTO custom_field_values(property_id,field_id,value_text,value_number,value_boolean,value_date,value_json)
       VALUES(?,?,?,?,?,?,?)`,
    ).bind(id, value.fieldId, value.valueText, value.valueNumber, value.valueBoolean, value.valueDate, value.valueJson)),
  ];
  await db.batch(statements);
  return { id, slug, errors: [] };
}

export async function deleteProperty(user: AdminUser, id: string): Promise<boolean> {
  if (!(await canManageProperty(user, id))) return false;
  const db = await requireDb();
  await db.prepare("DELETE FROM properties WHERE id=?").bind(id).run();
  return true;
}

export async function saveCustomField(input: Record<string, unknown>, existingId?: string): Promise<{ id?: string; errors: string[] }> {
  const db = await requireDb();
  const label = text(input.label).trim();
  const type = text(input.type) as CustomFieldType;
  const allowed: CustomFieldType[] = ["text", "textarea", "number", "currency", "boolean", "select", "multiselect", "date", "image", "gallery"];
  const errors: string[] = [];
  if (!label) errors.push("Dê um nome ao campo.");
  if (!allowed.includes(type)) errors.push("Escolha o tipo do campo.");
  const options = (Array.isArray(input.options) ? input.options.map(String) : text(input.options).split("\n"))
    .map((item) => item.trim()).filter(Boolean);
  if ((type === "select" || type === "multiselect") && options.length < 2) {
    errors.push("Informe pelo menos duas opções, uma em cada linha.");
  }
  if (errors.length) return { errors };

  if (existingId) {
    const existing = await db.prepare("SELECT * FROM custom_fields WHERE id=?").bind(existingId).first<any>();
    if (!existing) return { errors: ["Campo não encontrado."] };
    if (existing.field_type !== type) {
      const count = await db.prepare("SELECT COUNT(*) AS total FROM custom_field_values WHERE field_id=?").bind(existingId).first<any>();
      if (Number(count?.total || 0) > 0) {
        return { errors: ["Este campo já tem valores cadastrados. Para trocar o tipo sem perder dados, desative-o e crie um novo campo."] };
      }
    }
    await db.prepare(
      `UPDATE custom_fields SET label=?,field_type=?,help_text=?,placeholder=?,required=?,active=?,
       options_json=?,show_on_card=?,show_on_detail=?,filterable=?,deleted_at=NULL,updated_at=${nowSql} WHERE id=?`,
    ).bind(
      label, type, text(input.helpText).trim(), text(input.placeholder).trim(),
      input.required ? 1 : 0, input.active === false ? 0 : 1, JSON.stringify(options),
      input.showOnCard ? 1 : 0, input.showOnDetail === false ? 0 : 1, input.filterable ? 1 : 0, existingId,
    ).run();
    return { id: existingId, errors: [] };
  }

  const baseKey = slugify(label).replace(/-/g, "_");
  let key = baseKey;
  let suffix = 2;
  while (await db.prepare("SELECT id FROM custom_fields WHERE field_key=?").bind(key).first()) {
    key = `${baseKey}_${suffix++}`;
  }
  const max = await db.prepare("SELECT COALESCE(MAX(sort_order),-1) AS value FROM custom_fields").first<any>();
  const id = crypto.randomUUID();
  await db.prepare(
    `INSERT INTO custom_fields(id,field_key,label,field_type,help_text,placeholder,required,active,sort_order,
     options_json,show_on_card,show_on_detail,filterable) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).bind(
    id, key, label, type, text(input.helpText).trim(), text(input.placeholder).trim(),
    input.required ? 1 : 0, input.active === false ? 0 : 1, Number(max?.value || 0) + 1,
    JSON.stringify(options), input.showOnCard ? 1 : 0,
    input.showOnDetail === false ? 0 : 1, input.filterable ? 1 : 0,
  ).run();
  return { id, errors: [] };
}

export async function reorderCustomFields(ids: string[]): Promise<void> {
  const db = await requireDb();
  await db.batch(ids.map((id, index) =>
    db.prepare(`UPDATE custom_fields SET sort_order=?,updated_at=${nowSql} WHERE id=?`).bind(index, id)));
}

export async function setCustomFieldState(id: string, state: "active" | "inactive" | "deleted" | "restored"): Promise<void> {
  const db = await requireDb();
  if (state === "deleted") {
    await db.prepare(`UPDATE custom_fields SET active=0,deleted_at=${nowSql},updated_at=${nowSql} WHERE id=?`).bind(id).run();
  } else if (state === "restored") {
    await db.prepare(`UPDATE custom_fields SET active=1,deleted_at=NULL,updated_at=${nowSql} WHERE id=?`).bind(id).run();
  } else {
    await db.prepare(`UPDATE custom_fields SET active=?,updated_at=${nowSql} WHERE id=?`).bind(state === "active" ? 1 : 0, id).run();
  }
}

export async function listCatalog(): Promise<Record<string, any[]>> {
  const db = await requireDb();
  const queries: Record<string,string> = {
    types: "SELECT * FROM property_types ORDER BY sort_order,name",
    locations: "SELECT * FROM locations ORDER BY sort_order,city,neighborhood",
    departments: "SELECT * FROM departments ORDER BY sort_order,name",
    teams: "SELECT * FROM service_teams ORDER BY sort_order,name",
    categories: "SELECT * FROM property_categories ORDER BY sort_order,name",
    purposes: "SELECT * FROM property_purposes ORDER BY sort_order,name",
  };
  const entries = await Promise.all(Object.entries(queries).map(async ([key, sql]) => {
    try { return [key, (await db.prepare(sql).all<any>()).results] as const; }
    catch { return [key, []] as const; }
  }));
  return Object.fromEntries(entries);
}

const catalogTables: Record<string,string> = {
  type: "property_types", location: "locations", department: "departments",
  team: "service_teams", category: "property_categories", purpose: "property_purposes",
};

export async function saveCatalogItem(kind: string, input: Record<string, unknown>): Promise<{ id?: string; errors: string[] }> {
  const db = await requireDb();
  const table = catalogTables[kind];
  if (!table) return { errors: ["Item inválido."] };
  const id = text(input.id).trim() || crypto.randomUUID();
  const sortOrder = parseNonNegativeInt(input.sortOrder);
  const active = input.active === false ? 0 : 1;
  try {
    if (kind === "location") {
      const city = text(input.city).trim(); const state = text(input.state).trim().toUpperCase();
      if (!city || !state) return { errors: ["Informe cidade e UF."] };
      await db.prepare(`INSERT INTO locations(id,city,state,neighborhood,active,sort_order) VALUES(?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET city=excluded.city,state=excluded.state,neighborhood=excluded.neighborhood,active=excluded.active,sort_order=excluded.sort_order,updated_at=${nowSql}`)
        .bind(id,city,state,text(input.neighborhood).trim(),active,sortOrder).run();
      return { id, errors: [] };
    }
    const name = text(input.name).trim();
    if (!name) return { errors: ["Informe o nome."] };
    const slug = slugify(text(input.slug).trim() || name);
    if (kind === "type") {
      const category = ["urbano","rural","ambos"].includes(text(input.category)) ? text(input.category) : "ambos";
      await db.prepare(`INSERT INTO property_types(id,name,slug,category,active,sort_order) VALUES(?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET name=excluded.name,slug=excluded.slug,category=excluded.category,active=excluded.active,sort_order=excluded.sort_order,updated_at=${nowSql}`)
        .bind(id,name,slug,category,active,sortOrder).run();
    } else if (kind === "department" || kind === "team") {
      const departmentId = kind === "team" ? text(input.departmentId).trim() || null : null;
      const columns = kind === "team" ? "id,name,slug,department_id,phone,whatsapp,email,active,sort_order" : "id,name,slug,phone,whatsapp,email,active,sort_order";
      const values = kind === "team"
        ? [id,name,slug,departmentId,text(input.phone).trim(),text(input.whatsapp).replace(/\D/g,""),text(input.email).trim(),active,sortOrder]
        : [id,name,slug,text(input.phone).trim(),text(input.whatsapp).replace(/\D/g,""),text(input.email).trim(),active,sortOrder];
      const updates = columns.split(",").slice(1).map((c)=>`${c}=excluded.${c}`).join(",");
      await db.prepare(`INSERT INTO ${table}(${columns}) VALUES(${values.map(()=>"?").join(",")})
        ON CONFLICT(id) DO UPDATE SET ${updates},updated_at=${nowSql}`).bind(...values).run();
    } else {
      await db.prepare(`INSERT INTO ${table}(id,name,slug,description,active,sort_order) VALUES(?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET name=excluded.name,slug=excluded.slug,description=excluded.description,active=excluded.active,sort_order=excluded.sort_order,updated_at=${nowSql}`)
        .bind(id,name,slug,text(input.description).trim(),active,sortOrder).run();
    }
    return { id, errors: [] };
  } catch (error) {
    return { errors: [error instanceof Error && error.message.includes("UNIQUE") ? "Já existe um cadastro com este nome." : "Não foi possível salvar o cadastro."] };
  }
}

export async function deleteCatalogItem(kind: string, id: string): Promise<void> {
  const db = await requireDb();
  const table = catalogTables[kind];
  if (!table) return;
  await db.prepare(`UPDATE ${table} SET active=0,updated_at=${nowSql} WHERE id=?`).bind(id).run();
}

export async function createLead(input: Record<string, unknown>): Promise<{ id?: string; errors: string[] }> {
  const db = await requireDb();
  const name = text(input.name).trim();
  const email = text(input.email).trim();
  const phone = text(input.phone).trim();
  const message = text(input.message).trim();
  const errors: string[] = [];
  if (!name) errors.push("Informe seu nome.");
  if (!email && !phone) errors.push("Informe e-mail ou WhatsApp.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Informe um e-mail válido.");
  if (!message) errors.push("Escreva sua mensagem.");
  if (!input.consent) errors.push("Autorize o contato para enviar.");
  if (errors.length) return { errors };
  let propertyId: string | null = null;
  const propertyRef = text(input.propertyRef || input.propertyId).trim();
  if (propertyRef) {
    const property = await db.prepare("SELECT id FROM properties WHERE id=? OR lower(code)=lower(?) OR slug=?")
      .bind(propertyRef, propertyRef, propertyRef).first<any>();
    propertyId = property?.id || null;
  }
  const id = crypto.randomUUID();
  await db.prepare(
    `INSERT INTO leads(id,property_id,kind,name,email,phone,message,source,property_type,city,consent)
     VALUES(?,?,?,?,?,?,?,?,?,?,1)`,
  ).bind(
    id, propertyId, input.kind === "anuncio" ? "anuncio" : "contato", name, email, phone,
    message.slice(0, 4000), text(input.source || "site").slice(0, 300),
    text(input.propertyType).slice(0, 120), text(input.city).slice(0, 120),
  ).run();
  return { id, errors: [] };
}

export async function listLeads(status = ""): Promise<any[]> {
  const db = await requireDb();
  const { results } = await db.prepare(
    `SELECT l.*,p.code AS property_code,p.title AS property_title
     FROM leads l LEFT JOIN properties p ON p.id=l.property_id
     ${status ? "WHERE l.status=?" : ""} ORDER BY l.created_at DESC LIMIT 200`,
  ).bind(...(status ? [status] : [])).all<any>();
  return results;
}

export async function updateLeadStatus(id: string, status: string): Promise<void> {
  if (!["novo", "em_atendimento", "concluido", "arquivado"].includes(status)) throw new Error("Status inválido.");
  const db = await requireDb();
  await db.prepare(`UPDATE leads SET status=?,updated_at=${nowSql} WHERE id=?`).bind(status, id).run();
}

export async function deleteLead(id: string): Promise<any | null> {
  const db = await requireDb();
  const lead = await db.prepare("SELECT id,name,email,kind,status,created_at FROM leads WHERE id=?").bind(id).first<any>();
  if (!lead) return null;
  await db.prepare("DELETE FROM leads WHERE id=?").bind(id).run();
  return lead;
}

export async function dashboardStats(user: AdminUser): Promise<Record<string, number>> {
  const db = await requireDb();
  const scoped = user.role === "editor";
  const owner = scoped ? "WHERE owner_user_id=?" : "";
  const ownerAnd = scoped ? "AND owner_user_id=?" : "";
  const binds = scoped ? [user.id, user.id, user.id, user.id] : [];
  const row = await db.prepare(
    `SELECT
      (SELECT COUNT(*) FROM properties ${owner}) AS properties,
      (SELECT COUNT(*) FROM properties WHERE status='publicado' ${ownerAnd}) AS published,
      (SELECT COUNT(*) FROM properties WHERE status='rascunho' ${ownerAnd}) AS drafts,
      (SELECT COUNT(*) FROM leads WHERE status='novo') AS new_leads,
      (SELECT COUNT(*) FROM custom_fields WHERE deleted_at IS NULL AND active=1) AS custom_fields,
      (SELECT COUNT(*) FROM media_assets m LEFT JOIN properties p ON p.id=m.property_id
       ${scoped ? "WHERE m.uploaded_by_user_id=? OR p.owner_user_id=?" : ""}) AS media`,
  ).bind(...binds, ...(scoped ? [user.id, user.id] : [])).first<any>();
  return Object.fromEntries(Object.entries(row || {}).map(([key, value]) => [key, Number(value || 0)]));
}
