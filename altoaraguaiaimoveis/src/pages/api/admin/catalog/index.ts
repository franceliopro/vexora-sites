import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { deleteCatalogItem, listCatalog, saveCatalogItem } from "../../../../lib/server/db";
import { errorJson, json, readJson } from "../../../../lib/server/http";

export const GET: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  return json({ ok: true, ...(await listCatalog()) });
};
export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const body = await readJson(request);
  const denied = await requirePermission(user, "catalog", body.id ? "edit" : "create"); if (denied) return denied;
  const result = await saveCatalogItem(String(body.kind || ""), body);
  if (result.errors.length) return errorJson(result.errors.join(" "), 422, result.errors);
  await audit(user.id, "create", "catalog", String(body.kind || ""));
  return json({ ok: true }, 201);
};
export const DELETE: APIRoute = async ({ request, url }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "catalog", "delete"); if (denied) return denied;
  await deleteCatalogItem(url.searchParams.get("kind") || "", url.searchParams.get("id") || "");
  await audit(user.id, "deactivate", "catalog", url.searchParams.get("id") || "");
  return json({ ok: true });
};
