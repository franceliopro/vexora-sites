import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { getAppearance, saveAppearance } from "../../../../lib/server/settings";
import { json, readJson } from "../../../../lib/server/http";
export const GET: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request, false); if (isResponse(user)) return user;
  const denied = await requirePermission(user, "appearance", "view"); if (denied) return denied;
  return json({ ok: true, appearance: await getAppearance() });
};
export const PUT: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request); if (isResponse(user)) return user;
  const denied = await requirePermission(user, "appearance", "edit"); if (denied) return denied;
  const appearance = await saveAppearance(user.id, await readJson(request));
  await audit(user.id, "update", "appearance");
  return json({ ok: true, appearance });
};
