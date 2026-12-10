import type { APIRoute } from "astro";
import { createLead } from "../../lib/server/db";
import { errorJson, json, readJson, sameOrigin } from "../../lib/server/http";

export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request)) return errorJson("Pedido inválido.", 403);
  const body = await readJson(request);
  if (body.website) return json({ ok: true });
  try {
    const result = await createLead(body);
    if (result.errors.length) return errorJson(result.errors.join(" "), 422, result.errors);
    return json({ ok: true, id: result.id }, 201);
  } catch (error) {
    console.error("Lead creation failed", error);
    return errorJson("Não foi possível registrar agora. Tente novamente ou chame no WhatsApp.", 503);
  }
};
