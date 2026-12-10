import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { listAdminProperties, saveProperty } from "../../../../lib/server/db";
import { errorJson, json, readJson } from "../../../../lib/server/http";

export const GET: APIRoute = async ({ request, url }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  return json({ ok: true, properties: await listAdminProperties(user, url.searchParams.get("q") || "", url.searchParams.get("status") || "") });
};

export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const result = await saveProperty(user, await readJson(request));
  if (result.errors.length) return errorJson(result.errors.join(" "), 422, result.errors);
  await audit(user.id, "create", "property", result.id);
  return json({ ok: true, ...result }, 201);
};
