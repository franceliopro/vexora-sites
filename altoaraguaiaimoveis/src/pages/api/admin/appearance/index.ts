import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { errorJson, json, readJson } from "../../../../lib/server/http";
import { requirePermission } from "../../../../lib/server/permissions";
import {
  getAppearanceHistory, getDraftAppearance, getPublishedAppearance,
  publishAppearance, restoreAppearance, saveDraftAppearance,
} from "../../../../lib/server/settings";

export const GET: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "appearance", "view");
  if (denied) return denied;
  const [published, draft, history] = await Promise.all([
    getPublishedAppearance(), getDraftAppearance(), getAppearanceHistory(),
  ]);
  return json({
    published, draft: draft || published,
    history: history.map(({ id, createdAt, label }) => ({ id, createdAt, label })),
  });
};

export const PUT: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "appearance", "edit");
  if (denied) return denied;
  const body = await readJson(request);
  const draft = await saveDraftAppearance(user.id, body.appearance ?? body);
  await audit(user.id, "appearance_draft", "site_settings", "appearance_draft", { siteName: draft.siteName });
  return json({ ok: true, draft });
};

export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "appearance", "edit");
  if (denied) return denied;
  const body = await readJson(request);
  try {
    if (body.action === "publish") {
      const published = await publishAppearance(user.id, body.appearance ?? undefined);
      await audit(user.id, "appearance_publish", "site_settings", "appearance", { siteName: published.siteName });
      const history = await getAppearanceHistory();
      return json({ ok: true, published, draft: published, history: history.map(({ id, createdAt, label }) => ({ id, createdAt, label })) });
    }
    if (body.action === "restore") {
      const version = typeof body.version === "string" ? body.version : "default";
      const published = await restoreAppearance(user.id, version);
      await audit(user.id, "appearance_restore", "site_settings", "appearance", { version });
      const history = await getAppearanceHistory();
      return json({ ok: true, published, draft: published, history: history.map(({ id, createdAt, label }) => ({ id, createdAt, label })) });
    }
  } catch (error) {
    return errorJson(error instanceof Error ? error.message : "Não foi possível restaurar.", 422);
  }
  return errorJson("Ação inválida.", 400);
};
