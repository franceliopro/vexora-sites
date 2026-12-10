import { getCollection } from "astro:content";
import type { PropertyDTO, PropertyFilters } from "../property-model";
import { databaseReady, featuredProperties, getPropertyBySlug, listPublicProperties, publicFacets, relatedProperties } from "./db";
import { activeCustomFields } from "./db";

const operationMap = { Venda: "venda", Aluguel: "aluguel", "Venda e locação": "venda_e_aluguel" } as const;

async function fallbackProperties(): Promise<PropertyDTO[]> {
  const entries = await getCollection("properties");
  return entries.map((entry) => ({
    id: `seed-${entry.data.code.toLowerCase()}`,
    slug: entry.id,
    code: entry.data.code,
    title: entry.data.title,
    summary: entry.data.summary,
    description: entry.body || entry.data.summary,
    category: entry.data.category,
    type: entry.data.type,
    operation: operationMap[entry.data.operation],
    status: "publicado",
    featured: entry.data.featured,
    sample: entry.data.sample,
    price: entry.data.price,
    rentPrice: entry.data.rentPrice ?? null,
    condoFee: null,
    iptu: null,
    area: entry.data.area,
    builtArea: null,
    landArea: null,
    areaUnit: entry.data.areaUnit,
    bedrooms: entry.data.bedrooms,
    suites: 0,
    bathrooms: entry.data.bathrooms,
    garage: entry.data.garage,
    address: "",
    neighborhood: entry.data.neighborhood,
    city: entry.data.city,
    state: entry.data.state,
    zipCode: "",
    condominium: "",
    region: "",
    latitude: null,
    longitude: null,
    videoUrl: "",
    virtualTourUrl: "",
    contactPhone: "",
    contactWhatsapp: "",
    seoTitle: "",
    seoDescription: "",
    features: entry.data.features,
    images: entry.data.images.map((url, index) => ({
      id: `seed-${entry.data.code.toLowerCase()}-img-${index + 1}`,
      url,
      alt: entry.data.title,
      sortOrder: index,
      isCover: index === 0,
      storageProvider: "external",
    })),
    customValues: [],
  }));
}

function filterFallback(properties: PropertyDTO[], filters: PropertyFilters): PropertyDTO[] {
  const text = (value: string) => value.toLowerCase();
  const filtered = properties.filter((property) => {
    const effectivePrice = filters.purpose === "alugar"
      ? (property.rentPrice ?? (property.operation === "aluguel" ? property.price : null))
      : property.price;
    const areaSqm = property.areaUnit === "ha" ? (property.area || 0) * 10000 : property.area || 0;
    return [
      !filters.category || property.category === filters.category,
      !filters.type || text(property.type) === text(filters.type),
      !filters.city || text(`${property.city} - ${property.state}`).includes(text(filters.city)),
      !filters.neighborhood || text(property.neighborhood).includes(text(filters.neighborhood)),
      !filters.code || text(property.code).includes(text(filters.code)),
      !filters.q || text([property.title, property.code, property.summary, property.neighborhood, property.city, property.type, ...property.features].join(" ")).includes(text(filters.q)),
      !(filters.purpose === "comprar" || filters.purpose === "vender") || property.operation !== "aluguel",
      filters.purpose !== "alugar" || property.operation !== "venda",
      !filters.bedrooms || property.bedrooms >= filters.bedrooms,
      !filters.bathrooms || property.bathrooms >= filters.bathrooms,
      !filters.parking || property.garage >= filters.parking,
      !filters.areaMin || areaSqm >= filters.areaMin,
      !filters.areaMax || areaSqm <= filters.areaMax,
      !filters.minPrice || (effectivePrice !== null && effectivePrice * 100 >= filters.minPrice),
      !filters.maxPrice || (effectivePrice !== null && effectivePrice * 100 <= filters.maxPrice),
    ].every(Boolean);
  });
  if (filters.order === "price_asc") filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
  if (filters.order === "price_desc") filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
  if (filters.order === "area_desc") filtered.sort((a, b) => (b.area || 0) - (a.area || 0));
  return filtered;
}

export async function publicProperties(filters: PropertyFilters): Promise<{ properties: PropertyDTO[]; fromDatabase: boolean }> {
  if (await databaseReady()) {
    try { return { properties: await listPublicProperties(filters), fromDatabase: true }; }
    catch (error) { console.error("D1 list failed, using migrated fallback", error); }
  }
  return { properties: filterFallback(await fallbackProperties(), filters), fromDatabase: false };
}

export async function publicFeatured(limit = 8): Promise<PropertyDTO[]> {
  if (await databaseReady()) {
    try { return await featuredProperties(limit); } catch (error) { console.error("D1 featured failed", error); }
  }
  return (await fallbackProperties()).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, limit);
}

export async function publicProperty(slug: string): Promise<PropertyDTO | null> {
  if (await databaseReady()) {
    try {
      const property = await getPropertyBySlug(slug, true);
      if (property) return property;
    } catch (error) { console.error("D1 detail failed", error); }
  }
  return (await fallbackProperties()).find((property) => property.slug === slug) || null;
}

export async function publicRelated(property: PropertyDTO): Promise<PropertyDTO[]> {
  if (await databaseReady()) {
    try { return await relatedProperties(property); } catch { /* fallback below */ }
  }
  return (await fallbackProperties()).filter((item) => item.id !== property.id && item.category === property.category).slice(0, 3);
}

export async function searchFacets() {
  if (await databaseReady()) {
    try {
      const [facets, customFields] = await Promise.all([publicFacets(), activeCustomFields()]);
      return { ...facets, customFields: customFields.filter((field) => field.filterable), fromDatabase: true };
    } catch (error) { console.error("D1 facets failed", error); }
  }
  const properties = await fallbackProperties();
  return {
    cities: [...new Set(properties.map((p) => `${p.city} - ${p.state}`))].sort(),
    types: [...new Set(properties.map((p) => p.type))].sort(),
    neighborhoods: [...new Set(properties.map((p) => p.neighborhood).filter(Boolean))].sort(),
    customFields: [],
    fromDatabase: false,
  };
}
