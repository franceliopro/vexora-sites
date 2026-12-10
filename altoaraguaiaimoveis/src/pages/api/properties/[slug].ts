import type { APIRoute } from "astro";
import { publicProperty, publicRelated } from "../../../lib/server/fallback";
import { errorJson, json } from "../../../lib/server/http";

export const GET: APIRoute = async ({ params }) => {
  const property = await publicProperty(params.slug || "");
  if (!property) return errorJson("Imóvel não encontrado.", 404);
  return json({ ok: true, property, related: await publicRelated(property) });
};
