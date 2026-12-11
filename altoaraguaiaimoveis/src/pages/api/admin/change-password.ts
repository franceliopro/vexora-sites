import type { APIRoute } from "astro";
import { audit, currentAdmin, hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "../../../lib/server/auth";
import { requireDb } from "../../../lib/server/env";
import { errorJson, json, readJson, requireCsrf, sameOrigin } from "../../../lib/server/http";
export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request) || !requireCsrf(request)) return errorJson("Pedido inválido.", 403);
  const user = await currentAdmin(request);
  if (!user) return errorJson("Faça login para continuar.", 401);
  const body = await readJson(request);
  const current = String(body.currentPassword || "");
  const next = String(body.newPassword || "");
  if (next.length < MIN_PASSWORD_LENGTH) return errorJson("Use uma senha com pelo menos 8 caracteres.", 422);
  if (current === next) return errorJson("A nova senha deve ser diferente da temporária.", 422);
  const db = await requireDb();
  const row = await db.prepare("SELECT password_hash FROM admin_users WHERE id=?").bind(user.id).first<any>();
  if (!row || !(await verifyPassword(current, row.password_hash))) return errorJson("Senha atual incorreta.", 401);
  await db.prepare("UPDATE admin_users SET password_hash=?,must_change_password=0,updated_at=datetime('now') WHERE id=?")
    .bind(await hashPassword(next), user.id).run();
  await audit(user.id, "change_password", "user", user.id);
  return json({ ok: true });
};
