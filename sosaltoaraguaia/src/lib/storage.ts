// Storage layer for portal files (File Manager).
// Preferred: R2 binding MEDIA. R2 is not enabled yet in the owner account,
// so uploads <=1.8MB fall back to D1 (media.data) and are served at
// /media/<id>/<filename>. Enabling R2 + binding needs no code change:
// new uploads go to R2 under uploads/AAAA/MM/<filename> (WordPress-like),
// existing D1 files keep their URLs.
import { getDb, getEnv } from './db';

export const MAX_FALLBACK_BYTES = 1.8 * 1024 * 1024;
export function kindOf(mime: string, name: string) {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('audio/') || /\.mp3$/i.test(name)) return 'audio';
  if (mime === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (mime.startsWith('video/')) return 'video';
  return 'file';
}
export function safeName(name: string) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'arquivo';
}
export async function storeFile(file: File, meta: { alt?: string; caption?: string; credit?: string } = {}) {
  const db = await getDb(); if (!db) throw new Error('Banco D1 não ligado');
  const env = await getEnv();
  const filename = safeName(file.name);
  const now = new Date();
  const folder = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const kind = kindOf(file.type, filename);
  if (env.MEDIA) {
    const key = `${folder}/${filename}`;
    await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
    const r = await db.prepare(
      `INSERT INTO media(kind,url,r2_key,mime,filename,alt,caption,credit,size_bytes) VALUES(?,?,?,?,?,?,?,?,?) RETURNING id`)
      .bind(kind, `/media/r2/${key}`, key, file.type, filename, meta.alt || '', meta.caption || '', meta.credit || '', file.size).first();
    return { id: r.id, url: `/media/r2/${key}`, storage: 'r2' };
  }
  if (file.size > MAX_FALLBACK_BYTES) {
    throw new Error(`Sem R2 ativado, o limite temporário por arquivo é 1,8 MB (este tem ${(file.size / 1048576).toFixed(1)} MB). Ative o R2 na conta do dono para arquivos maiores e para a importação completa dos uploads.`);
  }
  const buf = new Uint8Array(await file.arrayBuffer());
  const r = await db.prepare(
    `INSERT INTO media(kind,url,data,mime,filename,alt,caption,credit,size_bytes) VALUES(?,?,?,?,?,?,?,?,?) RETURNING id`)
    .bind(kind, '', buf, file.type, filename, meta.alt || '', meta.caption || '', meta.credit || '', file.size).first();
  const url = `/media/${r.id}/${filename}`;
  await db.prepare('UPDATE media SET url=? WHERE id=?').bind(url, r.id).run();
  return { id: r.id, url, storage: 'd1-fallback' };
}
export async function replaceFile(id: number, file: File) {
  const db = await getDb(); if (!db) throw new Error('Banco D1 não ligado');
  const env = await getEnv();
  const row: any = await db.prepare('SELECT * FROM media WHERE id=?').bind(id).first();
  if (!row) throw new Error('Arquivo não encontrado');
  if (env.MEDIA && row.r2_key) {
    await env.MEDIA.put(row.r2_key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || row.mime } });
  } else {
    if (file.size > MAX_FALLBACK_BYTES) throw new Error('Sem R2, limite temporário de 1,8 MB por arquivo.');
    await db.prepare('UPDATE media SET data=?,mime=?,size_bytes=?,kind=? WHERE id=?')
      .bind(new Uint8Array(await file.arrayBuffer()), file.type || row.mime, file.size, kindOf(file.type, row.filename), id).run();
  }
  return row.url; // URL mantida
}
export async function deleteStored(row: any) {
  const env = await getEnv();
  if (env.MEDIA && row.r2_key) { try { await env.MEDIA.delete(row.r2_key); } catch {} }
}
