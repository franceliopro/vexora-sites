import type { APIRoute } from "astro";
import { audit, hashPassword } from "../../../../lib/server/auth";
import { buildAccessSummary, isDefaultInitialPassword, resolveInitialPassword, userManagementBlock, validateTransferRecipient } from "../../../../lib/access-model";
import { ensureEmailTables } from "../../../../lib/server/email";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { ACTIONS, MODULES, requirePermission } from "../../../../lib/server/permissions";
import { requireDb } from "../../../../lib/server/env";
import { errorJson, json, readJson } from "../../../../lib/server/http";

async function saveGrants(actor: any, userId: string, body: Record<string, unknown>) {
  if (actor.role !== "super_admin") return;
  // Só altera módulos/setores quando eles vêm no pedido; ações como
  // ativar/desativar ou redefinir senha não podem apagar as concessões.
  if (!Array.isArray(body.permissions) && !Array.isArray(body.scopes)) return;
  const db = await requireDb();
  const permissions = Array.isArray(body.permissions) ? body.permissions.map(String) : [];
  const scopes = Array.isArray(body.scopes) ? body.scopes.map(String) : [];
  const statements: D1PreparedStatement[] = [
    db.prepare("DELETE FROM user_permissions WHERE user_id=?").bind(userId),
    db.prepare("DELETE FROM user_scopes WHERE user_id=?").bind(userId),
  ];
  for (const grant of permissions) {
    const [module, action] = grant.split(":");
    if ((MODULES as readonly string[]).includes(module) && (ACTIONS as readonly string[]).includes(action)) {
      statements.push(db.prepare("INSERT OR IGNORE INTO user_permissions(user_id,module,action) VALUES(?,?,?)").bind(userId, module, action));
    }
  }
  for (const scope of scopes) {
    const [type, ...rest] = scope.split(":");
    const value = rest.join(":");
    if (["department","city","category","team","purpose"].includes(type) && value) {
      statements.push(db.prepare("INSERT OR IGNORE INTO user_scopes(user_id,scope_type,scope_value) VALUES(?,?,?)").bind(userId, type, value));
    }
  }
  await db.batch(statements);
}

export const GET: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "users", "manage"); if (denied) return denied;
  await ensureEmailTables();
  const db = await requireDb();
  const { results } = await db.prepare(
    `SELECT u.id,u.name,u.email,u.role,u.active,u.must_change_password,u.last_login_at,u.created_at,
      (SELECT COUNT(*) FROM properties p WHERE p.owner_user_id=u.id) AS properties_count,
      (SELECT status FROM user_invites i WHERE i.user_id=u.id ORDER BY i.created_at DESC LIMIT 1) AS invite_status,
      (SELECT last_error FROM user_invites i WHERE i.user_id=u.id ORDER BY i.created_at DESC LIMIT 1) AS invite_error
     FROM admin_users u ORDER BY u.role,u.name`,
  ).all<any>();
  const [permissions, scopes] = await Promise.all([
    db.prepare("SELECT user_id,module,action FROM user_permissions ORDER BY module,action").all<any>(),
    db.prepare("SELECT user_id,scope_type,scope_value FROM user_scopes ORDER BY scope_type,scope_value").all<any>(),
  ]);
  return json({ ok: true, users: results, permissions: permissions.results, scopes: scopes.results });
};

export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "users", "manage"); if (denied) return denied;
  const body = await readJson(request);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const role = body.role === "super_admin" && user.role === "super_admin" ? "super_admin" : body.role === "admin" ? "admin" : "editor";
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return errorJson("Informe nome e e-mail válido.", 422);
  const db = await requireDb();
  if (await db.prepare("SELECT id FROM admin_users WHERE email=?").bind(email).first()) {
    return errorJson("Já existe um usuário com este e-mail.", 409);
  }
  const id = crypto.randomUUID();
  // Senha inicial definida pelo admin ou, se vazia, a padrão 123456.
  // É de uso único: o primeiro login obriga a troca. Sem depender de e-mail.
  const initialPassword = resolveInitialPassword(body.initialPassword);
  await db.prepare("INSERT INTO admin_users(id,email,name,password_hash,role,must_change_password) VALUES(?,?,?,?,?,1)")
    .bind(id, email, name, await hashPassword(initialPassword), role).run();
  await saveGrants(user, id, body);
  await audit(user.id, "create", "user", id, {
    role, accessDelivery: "manual", usedDefaultPassword: isDefaultInitialPassword(initialPassword),
  });
  const origin = new URL(request.url).origin;
  return json({
    ok: true, id, name, email, initialPassword,
    panelUrl: `${origin}/admin/`,
    summary: buildAccessSummary({ name, email, initialPassword, origin }),
    message: "Usuário criado. Copie o resumo abaixo e envie para ele (WhatsApp etc.). No primeiro acesso ele troca a senha.",
  }, 201);
};

export const PUT: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "users", "manage"); if (denied) return denied;
  const body = await readJson(request);
  const id = String(body.id || "");
  const db = await requireDb();
  const target = await db.prepare("SELECT id,name,email,role,active FROM admin_users WHERE id=?").bind(id).first<any>();
  if (!target) return errorJson("Usuário não encontrado.", 404);
  const role = body.role === "super_admin" && user.role === "super_admin" ? "super_admin"
    : body.role === "admin" ? "admin" : body.role === "editor" ? "editor" : target.role;
  const active = body.active === undefined ? Number(target.active) : body.active ? 1 : 0;
  if (id === user.id && (!active || role !== user.role)) {
    return errorJson("Você não pode desativar ou rebaixar o próprio acesso de administrador.", 422);
  }
  const updateBlock = userManagementBlock(user, target, "update");
  if (updateBlock) return errorJson(updateBlock, 403);
  if (target.role === "super_admin" && (role !== "super_admin" || !active)) {
    const admins = await db.prepare("SELECT COUNT(*) AS total FROM admin_users WHERE role='super_admin' AND active=1").first<any>();
    if (Number(admins?.total || 0) <= 1) return errorJson("Mantenha pelo menos um super administrador ativo.", 422);
  }
  // Redefinir a senha inicial (padrão 123456 ou definida pelo admin), com
  // troca obrigatória no próximo login e resumo copiável para envio manual.
  const wantsReset = body.resetPassword === true || body.initialPassword !== undefined || Boolean(body.password);
  if (wantsReset && id === user.id) {
    return errorJson("Para trocar a sua própria senha, use a tela de troca de senha.", 422);
  }
  const initialPassword = wantsReset ? resolveInitialPassword(body.initialPassword ?? body.password) : "";
  if (wantsReset) {
    await db.prepare("UPDATE admin_users SET role=?,active=?,password_hash=?,must_change_password=1,updated_at=datetime('now') WHERE id=?")
      .bind(role, active, await hashPassword(initialPassword), id).run();
    await db.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(id).run();
  } else {
    await db.prepare("UPDATE admin_users SET role=?,active=?,updated_at=datetime('now') WHERE id=?")
      .bind(role, active, id).run();
    if (!active) await db.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(id).run();
  }
  await saveGrants(user, id, body);
  await audit(user.id, "update", "user", id, {
    role, active: Boolean(active), passwordReset: wantsReset,
    ...(wantsReset ? { accessDelivery: "manual", usedDefaultPassword: isDefaultInitialPassword(initialPassword) } : {}),
  });
  if (!wantsReset) return json({ ok: true });
  const origin = new URL(request.url).origin;
  return json({
    ok: true, id, name: target.name, email: target.email, initialPassword,
    panelUrl: `${origin}/admin/`,
    summary: buildAccessSummary({ name: target.name, email: target.email, initialPassword, origin }),
    message: "Senha inicial redefinida. Copie o resumo abaixo e envie para ele (WhatsApp etc.). No próximo acesso ele troca a senha.",
  });
};

export const DELETE: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "users", "manage"); if (denied) return denied;
  const body = await readJson(request);
  const id = String(body.id || "");
  if (!id) return errorJson("Informe o usuário a excluir.", 422);
  // Transferência opcional: quem recebe os imóveis do usuário excluído.
  // Vazio = imóveis e mídias ficam no site, sem dono (comportamento anterior).
  const transferToUserId = String(body.transferToUserId || "").trim();
  const transferError = validateTransferRecipient(id, transferToUserId);
  if (transferError) return errorJson(transferError, 422);
  const db = await requireDb();
  const target = await db.prepare("SELECT id,name,email,role,active FROM admin_users WHERE id=?").bind(id).first<any>();
  if (!target) return errorJson("Usuário não encontrado.", 404);
  const deleteBlock = userManagementBlock(user, target, "delete");
  if (deleteBlock) return errorJson(deleteBlock, deleteBlock.includes("super administrador") ? 403 : 422);
  if (target.role === "super_admin") {
    const admins = await db.prepare("SELECT COUNT(*) AS total FROM admin_users WHERE role='super_admin' AND active=1").first<any>();
    if (Number(admins?.total || 0) <= 1) return errorJson("Não é possível excluir o último super administrador ativo.", 422);
  }
  let recipient: any = null;
  if (transferToUserId) {
    recipient = await db.prepare("SELECT id,name,email,role,active FROM admin_users WHERE id=?").bind(transferToUserId).first<any>();
    if (!recipient) return errorJson("Usuário que receberia os imóveis não encontrado.", 404);
    if (!recipient.active) return errorJson("Escolha um usuário ativo para receber os imóveis.", 422);
  }
  const properties = await db.prepare("SELECT COUNT(*) AS total FROM properties WHERE owner_user_id=?").bind(id).first<any>();
  const propertiesCount = Number(properties?.total || 0);
  // Conteúdo nunca é apagado: com destino escolhido, imóveis e mídias mudam
  // de dono; sem destino, ficam no site sem dono. Sessões, permissões,
  // escopos, convites e tokens do usuário excluído são removidos.
  await ensureEmailTables();
  await db.batch([
    recipient
      ? db.prepare("UPDATE properties SET owner_user_id=? WHERE owner_user_id=?").bind(recipient.id, id)
      : db.prepare("UPDATE properties SET owner_user_id=NULL WHERE owner_user_id=?").bind(id),
    recipient
      ? db.prepare("UPDATE media_assets SET uploaded_by_user_id=? WHERE uploaded_by_user_id=?").bind(recipient.id, id)
      : db.prepare("UPDATE media_assets SET uploaded_by_user_id=NULL WHERE uploaded_by_user_id=?").bind(id),
    db.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(id),
    db.prepare("DELETE FROM user_permissions WHERE user_id=?").bind(id),
    db.prepare("DELETE FROM user_scopes WHERE user_id=?").bind(id),
    db.prepare("DELETE FROM user_invites WHERE user_id=?").bind(id),
    db.prepare("DELETE FROM password_reset_tokens WHERE user_id=?").bind(id),
    db.prepare("DELETE FROM admin_users WHERE id=?").bind(id),
  ]);
  await audit(user.id, "delete", "user", id, {
    role: target.role,
    propertiesKept: propertiesCount,
    transferredToUserId: recipient?.id || null,
    transferredToName: recipient?.name || null,
  });
  return json({
    ok: true,
    transferredToUserId: recipient?.id || null,
    propertiesCount,
    message: recipient
      ? propertiesCount
        ? `Usuário excluído. Os ${propertiesCount} imóvel(is) dele foram transferidos para ${recipient.name}.`
        : `Usuário excluído. Ele não tinha imóveis para transferir para ${recipient.name}.`
      : propertiesCount
        ? `Usuário excluído. Os ${propertiesCount} imóvel(is) dele foram mantidos no site, sem dono.`
        : "Usuário excluído.",
  });
};
