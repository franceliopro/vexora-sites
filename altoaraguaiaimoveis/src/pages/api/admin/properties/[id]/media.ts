import type { APIRoute } from "astro";
import { audit } from "../../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../../lib/server/admin-api";
import { reorderMedia, setCoverMedia, updateMediaAlt, uploadPropertyImages } from "../../../../../lib/server/media";
import { errorJson, json, readJson } from "../../../../../lib/server/http";

export const POST: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const form = await request.formData();
  const files = form.getAll("images").filter((item): item is File => item instanceof File);
  if (!files.length) return errorJson("Selecione pelo menos uma imagem.", 422);
  const result = await uploadPropertyImages(user, params.id || "", files);
  if (!result.uploaded.length && result.errors.some((e)=>e.includes("só pode enviar"))) return errorJson(result.errors.join(" "), 403, result.errors);
  await audit(user.id, "upload_media", "property", params.id, { count: result.uploaded.length });
  return json({ ok: result.errors.length === 0, ...result }, result.uploaded.length ? 201 : 422);
};

export const PUT: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const body = await readJson(request);
  const results: boolean[] = [];
  if (Array.isArray(body.order)) results.push(await reorderMedia(user, params.id || "", body.order.map(String)));
  if (body.coverId) results.push(await setCoverMedia(user, params.id || "", String(body.coverId)));
  if (body.mediaId && body.alt !== undefined) results.push(await updateMediaAlt(user, String(body.mediaId), String(body.alt)));
  if (results.includes(false)) return errorJson("Você só pode alterar imagens dos seus imóveis.", 403);
  await audit(user.id, "update_media", "property", params.id);
  return json({ ok: true });
};
