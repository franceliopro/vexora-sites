export type PropertyCategory = "urbano" | "rural";
export type PropertyOperation = "venda" | "aluguel" | "venda_e_aluguel";
export type PropertyStatus = "rascunho" | "publicado" | "arquivado" | "vendido" | "alugado";
export type CustomFieldType =
  | "text" | "textarea" | "number" | "currency" | "boolean"
  | "select" | "multiselect" | "date" | "image" | "gallery";

export interface PropertyImageDTO {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
  isCover: boolean;
  storageProvider?: string;
  filename?: string;
  sizeBytes?: number;
}

export interface CustomFieldDTO {
  id: string;
  key: string;
  label: string;
  type: CustomFieldType;
  helpText: string;
  placeholder: string;
  required: boolean;
  active: boolean;
  sortOrder: number;
  options: string[];
  config: Record<string, unknown>;
  showOnCard: boolean;
  showOnDetail: boolean;
  filterable: boolean;
  deletedAt?: string | null;
  valuesCount?: number;
}

export interface CustomValueDTO {
  field: CustomFieldDTO;
  value: unknown;
  display: string;
}

export interface PropertyDTO {
  id: string;
  slug: string;
  code: string;
  title: string;
  summary: string;
  description: string;
  category: PropertyCategory;
  type: string;
  typeId?: string | null;
  operation: PropertyOperation;
  status: PropertyStatus;
  featured: boolean;
  sample: boolean;
  price: number | null;
  rentPrice: number | null;
  condoFee: number | null;
  iptu: number | null;
  area: number | null;
  builtArea: number | null;
  landArea: number | null;
  areaUnit: "m²" | "ha";
  bedrooms: number;
  suites: number;
  bathrooms: number;
  garage: number;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  condominium: string;
  region: string;
  latitude: number | null;
  longitude: number | null;
  videoUrl: string;
  virtualTourUrl: string;
  contactPhone: string;
  contactWhatsapp: string;
  seoTitle: string;
  seoDescription: string;
  departmentId?: string | null;
  teamId?: string | null;
  categoryId?: string | null;
  purposeId?: string | null;
  features: string[];
  images: PropertyImageDTO[];
  customValues: CustomValueDTO[];
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export const operationLabel = (operation: PropertyOperation): string =>
  operation === "aluguel" ? "Para alugar" : operation === "venda_e_aluguel" ? "Venda e locação" : "À venda";

export const statusLabel = (status: PropertyStatus): string =>
  ({ rascunho: "Rascunho", publicado: "Publicado", arquivado: "Arquivado", vendido: "Vendido", alugado: "Alugado" })[status];

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90) || "imovel";
}

export function parseMoneyToCents(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? Math.round(value * 100) : null;
  const raw = String(value).trim().replace(/[R$\s]/g, "");
  if (!raw) return null;
  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(raw)
      ? raw.replace(/\./g, "")
      : raw;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) : null;
}

export function centsToReais(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed / 100 : null;
}

export function parseOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const raw = String(value).trim().replace(/\s/g, "");
  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(raw)
      ? raw.replace(/\./g, "")
      : raw;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseNonNegativeInt(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.trunc(parsed) : fallback;
}

export interface PropertyFilters {
  q: string;
  code: string;
  city: string;
  purpose: string;
  category: string;
  type: string;
  condominium: string;
  region: string;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  areaMin: number;
  areaMax: number;
  minPrice: number | null;
  maxPrice: number | null;
  order: string;
  custom: Record<string, string>;
}

export function parsePropertyFilters(params: URLSearchParams, forcedCategory = ""): PropertyFilters {
  const range = params.get("price_range") || "";
  const [rangeMin, rangeMax] = range.split("-");
  const minFromRange = rangeMin ? Number(rangeMin) : null;
  const maxFromRange = rangeMax ? Number(rangeMax) : null;
  const minPriceInput = parseMoneyToCents(params.get("min_price"));
  const maxPriceInput = parseMoneyToCents(params.get("max_price"));
  const custom: Record<string, string> = {};
  params.forEach((value, key) => {
    if (key.startsWith("cf_") && value) custom[key.slice(3)] = value;
  });
  return {
    q: (params.get("q") || "").trim(),
    code: (params.get("code") || "").trim(),
    city: (params.get("city_id") || params.get("city") || "").trim(),
    purpose: (params.get("purpose") || "").trim().toLowerCase(),
    category: forcedCategory || (params.get("category") || "").trim(),
    type: (params.get("property_type") || params.get("type") || "").trim(),
    condominium: (params.get("condominium") || "").trim(),
    region: (params.get("region") || "").trim(),
    neighborhood: (params.get("neighborhood") || "").trim(),
    bedrooms: parseNonNegativeInt(params.get("bedrooms")),
    bathrooms: parseNonNegativeInt(params.get("bathrooms")),
    parking: parseNonNegativeInt(params.get("parking")),
    areaMin: parseOptionalNumber(params.get("area_min")) || 0,
    areaMax: parseOptionalNumber(params.get("area_max")) || 0,
    minPrice: Math.max(minFromRange ? minFromRange * 100 : 0, minPriceInput || 0) || null,
    maxPrice: [maxFromRange ? maxFromRange * 100 : null, maxPriceInput]
      .filter((v): v is number => v !== null && v > 0)
      .sort((a, b) => a - b)[0] ?? null,
    order: params.get("order") || "recent",
    custom,
  };
}

const isEmptyValue = (value: unknown): boolean =>
  value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

export interface NormalizedCustomValue {
  fieldId: string;
  valueText: string | null;
  valueNumber: number | null;
  valueBoolean: number | null;
  valueDate: string | null;
  valueJson: string | null;
  value: unknown;
}

export function validateCustomValues(
  fields: CustomFieldDTO[],
  input: Record<string, unknown>,
): { values: NormalizedCustomValue[]; errors: string[] } {
  const values: NormalizedCustomValue[] = [];
  const errors: string[] = [];

  for (const field of fields.filter((item) => item.active && !item.deletedAt)) {
    let raw = input[field.key];
    if (field.type === "boolean" && raw === undefined) raw = false;
    if (isEmptyValue(raw)) {
      if (field.required) errors.push(`Preencha o campo “${field.label}”.`);
      continue;
    }

    const base: NormalizedCustomValue = {
      fieldId: field.id,
      valueText: null,
      valueNumber: null,
      valueBoolean: null,
      valueDate: null,
      valueJson: null,
      value: raw,
    };

    switch (field.type) {
      case "text":
      case "textarea": {
        const text = String(raw).trim();
        const max = field.type === "text" ? 500 : 5000;
        if (text.length > max) errors.push(`“${field.label}” deve ter no máximo ${max} caracteres.`);
        else values.push({ ...base, value: text, valueText: text });
        break;
      }
      case "number": {
        const number = parseOptionalNumber(raw);
        if (number === null) errors.push(`“${field.label}” deve ser um número válido.`);
        else values.push({ ...base, value: number, valueNumber: number });
        break;
      }
      case "currency": {
        const cents = parseMoneyToCents(raw);
        if (cents === null) errors.push(`“${field.label}” deve ser um valor válido.`);
        else values.push({ ...base, value: cents / 100, valueNumber: cents });
        break;
      }
      case "boolean": {
        const bool = raw === true || raw === "true" || raw === "1" || raw === "on" || raw === "sim";
        if (field.required && !bool) errors.push(`Marque “${field.label}” para continuar.`);
        else values.push({ ...base, value: bool, valueBoolean: bool ? 1 : 0, valueText: bool ? "Sim" : "Não" });
        break;
      }
      case "select": {
        const text = String(raw).trim();
        if (field.options.length && !field.options.includes(text)) {
          errors.push(`Selecione uma opção válida em “${field.label}”.`);
        } else values.push({ ...base, value: text, valueText: text });
        break;
      }
      case "multiselect": {
        const list = (Array.isArray(raw) ? raw : [raw]).map(String).map((v) => v.trim()).filter(Boolean);
        const invalid = field.options.length ? list.filter((v) => !field.options.includes(v)) : [];
        if (invalid.length) errors.push(`Há opção inválida em “${field.label}”.`);
        else values.push({ ...base, value: list, valueText: list.join(", "), valueJson: JSON.stringify(list) });
        break;
      }
      case "date": {
        const text = String(raw).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) {
          errors.push(`“${field.label}” deve ser uma data válida.`);
        } else values.push({ ...base, value: text, valueDate: text, valueText: text });
        break;
      }
      case "image": {
        const text = String(raw).trim();
        if (text.length > 1000) errors.push(`Imagem inválida em “${field.label}”.`);
        else values.push({ ...base, value: text, valueText: text, valueJson: JSON.stringify([text]) });
        break;
      }
      case "gallery": {
        const list = (Array.isArray(raw) ? raw : String(raw).split("\n"))
          .map(String).map((v) => v.trim()).filter(Boolean).slice(0, 30);
        values.push({ ...base, value: list, valueText: list.join(", "), valueJson: JSON.stringify(list) });
        break;
      }
    }
  }
  return { values, errors };
}

export function formatCustomValue(field: CustomFieldDTO, value: unknown): string {
  if (isEmptyValue(value)) return "";
  if (field.type === "boolean") return value ? "Sim" : "Não";
  if (field.type === "currency") {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value));
  }
  if (field.type === "date") {
    const date = new Date(`${String(value)}T12:00:00`);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("pt-BR");
  }
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

export function customFieldTypeLabel(type: CustomFieldType): string {
  return {
    text: "Texto curto",
    textarea: "Texto longo",
    number: "Número",
    currency: "Valor em reais",
    boolean: "Sim ou não",
    select: "Escolha uma opção",
    multiselect: "Escolha várias opções",
    date: "Data",
    image: "Uma imagem",
    gallery: "Galeria de imagens",
  }[type];
}
