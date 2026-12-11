import type { APIRoute } from "astro";
import { audit, hashPassword } from "../../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../../lib/server/admin-api";
import { requirePermission } from "../../../../../lib/server/permissions";
import { requireDb } from "../../../../../lib/server/env";
import { errorJson, json, readJson } from "../../../../../lib/server/http";
import { generateTemporaryPassword } from "../../../../../lib/email-model";
import { createInviteToken, sendUserInvite } from "../../../../../lib/server/email";

export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "users", "manage");
  if (denied) return denied;
  const body = await readJson(request);
  const id = String(body.id || "");
  const db = await requireDb();
  const target = await db.prepare(
    "SELECT id,name,email,role,active,must_change_password FROM admin_users WHERE id=? AND active=1",
  ).bind(id).first<any>();
  if (!target) return errorJson("Usuário não encontrado.", 404);
  if (target.role === "super_admin" && user.role !== "super_admin") {
    return errorJson("Somente o super administrador pode reenviar convite de outro super administrador.", 403);
  }
  if (!target.must_change_password) {
    return errorJson("Este usuário já definiu a própria senha. Use “Gerar link de senha” apenas se ele pedir recuperação.", 422);
  }
  const temporaryPassword = generateTemporaryPassword();
  await db.batch([
    db.prepare("UPDATE admin_users SET password_hash=?,must_change_password=1,updated_at=datetime('now') WHERE id=?")
      .bind(await hashPassword(temporaryPassword), id),
    db.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(id),
  ]);
  const invite = await createInviteToken(id, user.id);
  const delivery = await sendUserInvite({
    userId: id, name: target.name, email: target.email, temporaryPassword,
    token: invite.token, expiresAt: invite.expiresAt, origin: new URL(request.url).origin,
  });
  await audit(user.id, "resend_invite", "user", id, { inviteStatus: delivery.status });
  return json({ ok: true, inviteStatus: delivery.status, message: delivery.message });
};
