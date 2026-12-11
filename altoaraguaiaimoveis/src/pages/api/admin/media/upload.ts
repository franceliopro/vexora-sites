import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { uploadPropertyImages } from "../../../../lib/server/media";
import { requireDb } from "../../../../lib/server/env";
import { errorJson, json } from "../../../../lib/server/http";
import { hasPermission } from "../../../../lib/server/permissions";

// Upload for custom image/gallery fields. A temporary draft property is not
// created: media is first stored unattached, then the URL is saved in the
// custom field value when the property form is submitted.
export const POST: APIRoute = async ({ request }) => {
  const user = await requireAdmin(request);
  if (isResponse(user)) return user;
  const canUpload = user.role === "super_admin"
    || await hasPermission(user, "media", "create")
    || await hasPermission(user, "appearance", "edit");
  if (!canUpload) return errorJson("Você não tem permissão para enviar imagens.", 403);
  const form = await request.formData();
  const files = form.getAll("images").filter((item): item is File => item instanceof File);
  if (!files.length) return errorJson("Selecione uma imagem.", 422);

  // Reuse the validated uploader through a hidden draft, then detach media.
  const db = await requireDb();
  const draftId = crypto.randomUUID();
  const code = `TMP-${draftId.slice(0, 8).toUpperCase()}`;
  await db.prepare(
    `INSERT INTO properties(id,slug,code,title,category,type_name,operation,status,city,state,owner_user_id)
     VALUES(?,?,?,?, 'urbano','Temporário','venda','arquivado','Alto Araguaia','MT',?)`,
  ).bind(draftId, `tmp-${draftId}`, code, "Upload temporário", user.id).run();
  try {
    const result = await uploadPropertyImages(user, draftId, files);
    if (result.uploaded.length) {
      await db.prepare("UPDATE media_assets SET property_id=NULL,purpose='custom_field',is_cover=0 WHERE property_id=?")
        .bind(draftId).run();
    }
    await audit(user.id, "upload_media", "custom_field", "", { count: result.uploaded.length });
    return json({ ok: result.errors.length === 0, ...result }, result.uploaded.length ? 201 : 422);
  } finally {
    await db.prepare("DELETE FROM properties WHERE id=?").bind(draftId).run();
  }
};
