import type { APIRoute } from "astro";
import { parsePropertyFilters } from "../../../lib/property-model";
import { publicProperties, searchFacets } from "../../../lib/server/fallback";
import { json } from "../../../lib/server/http";

export const GET: APIRoute = async ({ url }) => {
  const filters = parsePropertyFilters(url.searchParams);
  const [{ properties, fromDatabase }, facets] = await Promise.all([
    publicProperties(filters),
    searchFacets(),
  ]);
  return json({ ok: true, fromDatabase, count: properties.length, properties, facets });
};
