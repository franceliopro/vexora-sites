import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { errorJson, json, readJson } from "../../../../lib/server/http";
import {
  listSyncedEmails, publicEmailSettings, saveEmailSettings,
  sendEmail, syncImapInbox, testImap, testSmtp,
} from "../../../../lib/server/email";

export const GET: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request, false);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "email", "view");
  const manageDenied = await requirePermission(user, "email", "manage");
  if (denied && manageDenied) return denied;
  return json({ ok: true, settings: await publicEmailSettings(), messages: await listSyncedEmails(50) });
};

export const PUT: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "email", "manage");
  if (denied) return denied;
  const body = await readJson(request);
  try {
    await saveEmailSettings(user.id, body);
    await audit(user.id, "update", "email_settings", "email_settings", {
      enabled: body.enabled === true, imapEnabled: body.imapEnabled === true,
      smtpHost: String(body.smtpHost || ""), imapHost: String(body.imapHost || ""),
      smtpPasswordChanged: Boolean(body.smtpPassword), imapPasswordChanged: Boolean(body.imapPassword),
    });
    return json({ ok: true, settings: await publicEmailSettings(), message: "Configuração de e-mail salva. A senha não será exibida novamente." });
  } catch (error) {
    return errorJson(error instanceof Error ? error.message : "Não foi possível salvar.", 422);
  }
};

export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const denied = await requirePermission(user, "email", "manage");
  if (denied) return denied;
  const body = await readJson(request);
  try {
    if (body.action === "test-smtp") {
      const result = await testSmtp();
      await audit(user.id, "test_smtp", "email_settings", "email_settings", { ok: true });
      return json({ ...result, ok: true, settings: await publicEmailSettings() });
    }
    if (body.action === "send-test") {
      const to = String(body.to || user.email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return errorJson("Informe um e-mail de destino válido para o teste.", 422);
      await sendEmail({ to, subject: "Teste de e-mail — Alto Araguaia Imóveis", text: "O SMTP do painel Alto Araguaia Imóveis está funcionando. Se você recebeu esta mensagem, o envio está ok." });
      await audit(user.id, "send_test_email", "email_settings", "email_settings", { to });
      return json({ ok: true, message: `E-mail de teste enviado para ${to}. Confira a caixa de entrada (e o spam) desse endereço.`, settings: await publicEmailSettings() });
    }
    if (body.action === "test-imap") {
      const result = await testImap();
      await audit(user.id, "test_imap", "email_settings", "email_settings", { ok: true });
      return json({ ...result, ok: true, settings: await publicEmailSettings() });
    }
    if (body.action === "sync-imap") {
      const result = await syncImapInbox();
      await audit(user.id, "sync_imap", "email_settings", "email_settings", { synced: result.synced });
      return json({ ...result, ok: true, settings: await publicEmailSettings(), messages: await listSyncedEmails(50) });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Operação de e-mail falhou.";
    await audit(user.id, `email_${String(body.action || "action")}`, "email_settings", "email_settings", { ok: false, error: message.slice(0, 500) });
    return json({ ok: false, error: message, settings: await publicEmailSettings().catch(() => undefined) }, 422);
  }
  return errorJson("Ação inválida.", 400);
};
