import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { listCustomFields, reorderCustomFields, saveCustomField } from "../../../../lib/server/db";
import { errorJson, json, readJson } from "../../../../lib/server/http";

export const GET: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  return json({ ok: true, fields: await listCustomFields(true) });
};
export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "custom_fields", "manage"); if (denied) return denied;
  const result = await saveCustomField(await readJson(request));
  if (result.errors.length) return errorJson(result.errors.join(" "), 422, result.errors);
  await audit(user.id, "create", "custom_field", result.id);
  return json({ ok: true, ...result }, 201);
};
export const PUT: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "custom_fields", "manage"); if (denied) return denied;
  const body = await readJson(request);
  if (!Array.isArray(body.order)) return errorJson("Ordem inválida.", 422);
  await reorderCustomFields(body.order.map(String));
  await audit(user.id, "reorder", "custom_field");
  return json({ ok: true });
};
