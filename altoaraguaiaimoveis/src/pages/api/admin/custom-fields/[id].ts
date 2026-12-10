import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { saveCustomField, setCustomFieldState } from "../../../../lib/server/db";
import { errorJson, json, readJson } from "../../../../lib/server/http";

export const PUT: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "custom_fields", "manage"); if (denied) return denied;
  const body = await readJson(request);
  if (body.state) {
    const state = String(body.state);
    if (!["active", "inactive", "deleted", "restored"].includes(state)) return errorJson("Estado inválido.", 422);
    await setCustomFieldState(params.id || "", state as any);
    await audit(user.id, state, "custom_field", params.id);
    return json({ ok: true });
  }
  const result = await saveCustomField(body, params.id);
  if (result.errors.length) return errorJson(result.errors.join(" "), 422, result.errors);
  await audit(user.id, "update", "custom_field", params.id);
  return json({ ok: true, ...result });
};
export const DELETE: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "custom_fields", "manage"); if (denied) return denied;
  await setCustomFieldState(params.id || "", "deleted");
  await audit(user.id, "delete_soft", "custom_field", params.id);
  return json({ ok: true });
};
