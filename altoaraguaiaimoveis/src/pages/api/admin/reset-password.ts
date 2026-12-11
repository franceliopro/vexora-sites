import type { APIRoute } from "astro";
import { audit, hashPassword, MIN_PASSWORD_LENGTH } from "../../../lib/server/auth";
import { ensureEmailTables } from "../../../lib/server/email";
import { requireDb } from "../../../lib/server/env";
import { errorJson, json, readJson, sameOrigin, sha256Hex } from "../../../lib/server/http";
export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request)) return errorJson("Pedido inválido.", 403);
  const body = await readJson(request);
  const token = String(body.token || "");
  const password = String(body.password || "");
  if (!token) return errorJson("Link inválido.", 422);
  if (password.length < MIN_PASSWORD_LENGTH) return errorJson("Use uma senha com pelo menos 8 caracteres.", 422);
  await ensureEmailTables();
  const db = await requireDb();
  const row = await db.prepare(
    "SELECT id,user_id FROM password_reset_tokens WHERE token_hash=? AND used_at IS NULL AND expires_at > datetime('now')",
  ).bind(await sha256Hex(token)).first<any>();
  if (!row) return errorJson("Link expirado ou já usado. Peça um novo link ao super administrador.", 410);
  await db.batch([
    db.prepare("UPDATE admin_users SET password_hash=?,must_change_password=0,updated_at=datetime('now') WHERE id=?")
      .bind(await hashPassword(password), row.user_id),
    db.prepare("UPDATE password_reset_tokens SET used_at=datetime('now') WHERE id=?").bind(row.id),
    db.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(row.user_id),
    db.prepare("UPDATE user_invites SET status='accepted',updated_at=datetime('now') WHERE user_id=? AND status IN ('pending','sent','failed')").bind(row.user_id),
  ]);
  await audit(row.user_id, "reset_password", "user", row.user_id);
  return json({ ok: true });
};
