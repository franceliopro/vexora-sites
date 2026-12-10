import { getEnv, requireDb } from "./env";
import { detectImageType } from "../image-validation";
import type { AdminUser } from "./auth";
import { canManageProperty } from "./db";

const MAX_R2_BYTES = 10 * 1024 * 1024;
const MAX_D1_BYTES = 1_800_000;

const extensionFor = (type: string) =>
  ({ "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp", "image/avif": "avif" })[type] || "img";

export async function uploadPropertyImages(user: AdminUser, propertyId: string, files: File[]): Promise<{ uploaded: any[]; errors: string[] }> {
  const db = await requireDb();
  const env = await getEnv();
  if (!(await canManageProperty(user, propertyId))) {
    return { uploaded: [], errors: ["Você só pode enviar imagens para imóveis cadastrados por você."] };
  }
  const uploaded: any[] = [];
  const errors: string[] = [];
  const maxRow = await db.prepare(
    "SELECT COALESCE(MAX(sort_order),-1) AS value, COALESCE(MAX(is_cover),0) AS has_cover FROM media_assets WHERE property_id=? AND purpose='property'",
  ).bind(propertyId).first<any>();
  let sortOrder = Number(maxRow?.value ?? -1) + 1;
  let hasCover = Number(maxRow?.has_cover || 0) === 1;

  for (const file of files.slice(0, 30)) {
    if (!file || file.size === 0) continue;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const contentType = detectImageType(bytes);
    if (!contentType) {
      errors.push(`“${file.name}” não é uma imagem válida (use JPG, PNG, WebP, GIF ou AVIF).`);
      continue;
    }
    const useR2 = Boolean(env.MEDIA);
    const limit = useR2 ? MAX_R2_BYTES : MAX_D1_BYTES;
    if (file.size > limit) {
      errors.push(useR2
        ? `“${file.name}” passa de 10 MB.`
        : `“${file.name}” passa de 1,8 MB. Enquanto o R2 não estiver habilitado, reduza a imagem ou habilite o R2 na Cloudflare.`);
      continue;
    }
    const id = crypto.randomUUID();
    const key = `properties/${propertyId}/${id}.${extensionFor(contentType)}`;
    try {
      if (useR2) {
        await env.MEDIA!.put(key, bytes, {
          httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
          customMetadata: { propertyId, originalName: file.name.slice(0, 180) },
        });
      }
      await db.prepare(
        `INSERT INTO media_assets(id,property_id,purpose,storage_provider,storage_key,url,filename,content_type,size_bytes,alt_text,sort_order,is_cover,blob_data,uploaded_by_user_id)
         VALUES(?,?,'property',?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(
        id, propertyId, useR2 ? "r2" : "d1", useR2 ? key : "", `/api/media/${id}/`,
        file.name.slice(0, 240), contentType, file.size, "", sortOrder, hasCover ? 0 : 1,
        useR2 ? null : bytes, user.id,
      ).run();
      uploaded.push({ id, url: `/api/media/${id}/`, filename: file.name, storage: useR2 ? "r2" : "d1" });
      sortOrder += 1;
      hasCover = true;
    } catch (error) {
      if (useR2) {
        try { await env.MEDIA!.delete(key); } catch { /* best effort */ }
      }
      errors.push(`Não foi possível enviar “${file.name}”: ${error instanceof Error ? error.message : "erro desconhecido"}`);
    }
  }
  return { uploaded, errors };
}

export async function reorderMedia(user: AdminUser, propertyId: string, ids: string[]): Promise<boolean> {
  if (!(await canManageProperty(user, propertyId))) return false;
  const db = await requireDb();
  await db.batch(ids.map((id, index) => db.prepare(
    "UPDATE media_assets SET sort_order=?,updated_at=datetime('now') WHERE id=? AND property_id=?",
  ).bind(index, id, propertyId)));
  return true;
}

export async function setCoverMedia(user: AdminUser, propertyId: string, mediaId: string): Promise<boolean> {
  if (!(await canManageProperty(user, propertyId))) return false;
  const db = await requireDb();
  await db.batch([
    db.prepare("UPDATE media_assets SET is_cover=0 WHERE property_id=? AND purpose='property'").bind(propertyId),
    db.prepare("UPDATE media_assets SET is_cover=1,sort_order=0 WHERE id=? AND property_id=?").bind(mediaId, propertyId),
  ]);
  return true;
}

export async function canManageMedia(user: AdminUser, mediaId: string): Promise<boolean> {
  const db = await requireDb();
  const row = await db.prepare(
    `SELECT m.uploaded_by_user_id,p.owner_user_id
     FROM media_assets m LEFT JOIN properties p ON p.id=m.property_id WHERE m.id=?`,
  ).bind(mediaId).first<any>();
  if (!row) return false;
  return user.role === "super_admin" || user.role === "admin" || row.uploaded_by_user_id === user.id || row.owner_user_id === user.id;
}

export async function updateMediaAlt(user: AdminUser, mediaId: string, alt: string): Promise<boolean> {
  if (!(await canManageMedia(user, mediaId))) return false;
  const db = await requireDb();
  await db.prepare("UPDATE media_assets SET alt_text=?,updated_at=datetime('now') WHERE id=?")
    .bind(alt.slice(0, 300), mediaId).run();
  return true;
}

export async function deleteMedia(user: AdminUser, mediaId: string): Promise<boolean> {
  if (!(await canManageMedia(user, mediaId))) return false;
  const db = await requireDb();
  const env = await getEnv();
  const row = await db.prepare("SELECT * FROM media_assets WHERE id=?").bind(mediaId).first<any>();
  if (!row) return false;
  if (row.storage_provider === "r2" && env.MEDIA && row.storage_key) {
    await env.MEDIA.delete(row.storage_key);
  }
  await db.prepare("DELETE FROM media_assets WHERE id=?").bind(mediaId).run();
  if (row.property_id && Number(row.is_cover) === 1) {
    const next = await db.prepare(
      "SELECT id FROM media_assets WHERE property_id=? AND purpose='property' ORDER BY sort_order LIMIT 1",
    ).bind(row.property_id).first<any>();
    if (next) await db.prepare("UPDATE media_assets SET is_cover=1 WHERE id=?").bind(next.id).run();
  }
  return true;
}

export async function serveMedia(id: string): Promise<Response> {
  const db = await requireDb();
  const env = await getEnv();
  const row = await db.prepare("SELECT * FROM media_assets WHERE id=?").bind(id).first<any>();
  if (!row) return new Response("Imagem não encontrada", { status: 404 });
  const headers = new Headers({
    "Content-Type": row.content_type || "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
  });
  if (row.storage_provider === "r2") {
    if (!env.MEDIA) return new Response("Armazenamento R2 não configurado", { status: 503 });
    const object = await env.MEDIA.get(row.storage_key);
    if (!object) return new Response("Imagem não encontrada", { status: 404 });
    if (object.httpMetadata?.contentType) headers.set("Content-Type", object.httpMetadata.contentType);
    headers.set("ETag", object.httpEtag);
    return new Response(object.body, { headers });
  }
  if (row.storage_provider === "d1" && row.blob_data) {
    const bytes = row.blob_data instanceof ArrayBuffer
      ? new Uint8Array(row.blob_data)
      : new Uint8Array(row.blob_data as ArrayLike<number>);
    headers.set("Content-Length", String(bytes.byteLength));
    return new Response(bytes, { headers });
  }
  if (row.url && /^https?:\/\//.test(row.url)) return Response.redirect(row.url, 302);
  return new Response("Imagem não encontrada", { status: 404 });
}
