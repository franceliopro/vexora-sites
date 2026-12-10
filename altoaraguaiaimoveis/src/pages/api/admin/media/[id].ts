import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { deleteMedia } from "../../../../lib/server/media";
import { errorJson, json } from "../../../../lib/server/http";

export const DELETE: APIRoute = async ({ request, params }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  if (!(await deleteMedia(user, params.id || ""))) return errorJson("Você só pode excluir imagens enviadas por você ou dos seus imóveis.", 403);
  await audit(user.id, "delete", "media", params.id);
  return json({ ok: true });
};
