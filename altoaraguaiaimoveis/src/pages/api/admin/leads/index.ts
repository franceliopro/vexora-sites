import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { deleteLead, listLeads, updateLeadStatus } from "../../../../lib/server/db";
import { errorJson, json, readJson } from "../../../../lib/server/http";

export const GET: APIRoute = async ({ request, url }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "leads", "view"); if (denied) return denied;
  return json({ ok: true, leads: await listLeads(url.searchParams.get("status") || "") });
};
export const PUT: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "leads", "edit"); if (denied) return denied;
  const body = await readJson(request);
  try {
    await updateLeadStatus(String(body.id || ""), String(body.status || ""));
    await audit(user.id, "update_status", "lead", String(body.id || ""));
    return json({ ok: true });
  } catch (error) {
    return errorJson(error instanceof Error ? error.message : "Erro ao atualizar.", 422);
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "leads", "delete"); if (denied) return denied;
  const body = await readJson(request);
  const id = String(body.id || "");
  if (!id) return errorJson("Mensagem não informada.", 422);
  const deleted = await deleteLead(id);
  if (!deleted) return errorJson("Mensagem não encontrada.", 404);
  await audit(user.id, "delete", "lead", id, {
    name: deleted.name, email: deleted.email, kind: deleted.kind, status: deleted.status, createdAt: deleted.created_at,
  });
  return json({ ok: true, message: "Mensagem excluída." });
};
