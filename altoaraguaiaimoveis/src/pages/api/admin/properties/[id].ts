import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { canManageProperty, deleteProperty, getPropertyById, saveProperty } from "../../../../lib/server/db";
import { deleteMedia } from "../../../../lib/server/media";
import { requireDb } from "../../../../lib/server/env";
import { errorJson, json, readJson } from "../../../../lib/server/http";

export const GET: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  if (!(await canManageProperty(user, params.id || ""))) return errorJson("Você só pode acessar imóveis cadastrados por você.", 403);
  const property = await getPropertyById(params.id || "");
  return property ? json({ ok: true, property }) : errorJson("Imóvel não encontrado.", 404);
};

export const PUT: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const result = await saveProperty(user, await readJson(request), params.id);
  if (result.errors.length) return errorJson(result.errors.join(" "), result.errors.some((e)=>e.includes("só pode editar")) ? 403 : 422, result.errors);
  await audit(user.id, "update", "property", params.id);
  return json({ ok: true, ...result });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  if (!(await canManageProperty(user, params.id || ""))) return errorJson("Você só pode excluir imóveis cadastrados por você.", 403);
  const db = await requireDb();
  const { results } = await db.prepare("SELECT id FROM media_assets WHERE property_id=?").bind(params.id).all<any>();
  for (const row of results) await deleteMedia(user, row.id);
  await deleteProperty(user, params.id || "");
  await audit(user.id, "delete", "property", params.id);
  return json({ ok: true });
};
