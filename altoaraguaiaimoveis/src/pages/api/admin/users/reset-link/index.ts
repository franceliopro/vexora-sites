import type { APIRoute } from "astro";
import { audit } from "../../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../../lib/server/admin-api";
import { requirePermission } from "../../../../../lib/server/permissions";
import { requireDb } from "../../../../../lib/server/env";
import { errorJson, json, randomToken, readJson, sha256Hex } from "../../../../../lib/server/http";
export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request); if (isResponse(user)) return user;
  const denied = await requirePermission(user, "users", "manage"); if (denied) return denied;
  const body = await readJson(request);
  const id = String(body.id || "");
  const db = await requireDb();
  const target = await db.prepare("SELECT id,role FROM admin_users WHERE id=? AND active=1").bind(id).first<any>();
  if (!target) return errorJson("Usuário não encontrado.", 404);
  if (target.role === "super_admin" && user.role !== "super_admin") return errorJson("Somente o super administrador pode gerar link para outro super administrador.", 403);
  const token = randomToken(32);
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await db.prepare("INSERT INTO password_reset_tokens(id,user_id,token_hash,expires_at,created_by_user_id) VALUES(?,?,?,?,?)")
    .bind(crypto.randomUUID(), id, await sha256Hex(token), expires, user.id).run();
  await audit(user.id, "create_reset_link", "user", id);
  return json({ ok: true, path: `/admin/redefinir-senha/?token=${encodeURIComponent(token)}`, expiresAt: expires });
};
