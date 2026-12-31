import { getDb, slugify, youtubeIdFrom } from './db';
import { storeFile } from './storage';

export async function savePost(form: FormData, user: any, id?: number) {
  const db = await getDb(); if (!db) throw new Error('Banco D1 não ligado');
  const title = String(form.get('title') || '').trim();
  if (!title) throw new Error('Título é obrigatório.');
  let slug = slugify(String(form.get('slug') || '') || title);
  // slug único (preserva /<slug>/ do WordPress; ajusta só se colidir)
  const clash: any = await db.prepare('SELECT id FROM posts WHERE slug=? AND id IS NOT ?').bind(slug, id ?? -1).first();
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;
  let coverUrl = String(form.get('cover_url') || '').trim();
  const coverFile = form.get('cover_file') as File | null;
  if (coverFile && coverFile.size > 0) {
    const stored = await storeFile(coverFile, {
      alt: title, caption: String(form.get('cover_caption') || ''),
      credit: String(form.get('cover_credit') || ''),
    });
    coverUrl = stored.url;
  }
  const body = String(form.get('body_html') || '');
  const youtubeId = String(form.get('youtube_id') || '').trim() || youtubeIdFrom(body);
  const status = ['draft', 'published', 'scheduled'].includes(String(form.get('status')))
    ? String(form.get('status')) : 'draft';
  const publishedAtRaw = String(form.get('published_at') || '').trim();
  const publishedAt = publishedAtRaw ? publishedAtRaw.replace('T', ' ') + (publishedAtRaw.length === 16 ? ':00' : '')
    : (status === 'published' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null);
  const vals = [
    title, slug, String(form.get('excerpt') || ''), body, coverUrl,
    String(form.get('cover_caption') || ''), String(form.get('cover_credit') || ''),
    youtubeId, String(form.get('audio_url') || ''),
    Number(form.get('category_id')) || null,
    String(form.get('author') || user.name), user.id,
    String(form.get('source') || ''), String(form.get('tags') || ''),
    String(form.get('seo_title') || ''), String(form.get('seo_description') || ''),
    String(form.get('related_slugs') || ''),
    form.get('destaque') === 'sim' ? 1 : 0,
    Number(form.get('destaque_order')) || 0, status, publishedAt,
  ];
  if (id) {
    await db.prepare(`UPDATE posts SET title=?,slug=?,excerpt=?,body_html=?,cover_url=?,cover_caption=?,cover_credit=?,
      youtube_id=?,audio_url=?,category_id=?,author=?,author_id=?,source=?,tags=?,seo_title=?,seo_description=?,
      related_slugs=?,destaque=?,destaque_order=?,status=?,published_at=?,updated_at=datetime('now') WHERE id=?`)
      .bind(...vals, id).run();
    return id;
  }
  const r = await db.prepare(`INSERT INTO posts(title,slug,excerpt,body_html,cover_url,cover_caption,cover_credit,
    youtube_id,audio_url,category_id,author,author_id,source,tags,seo_title,seo_description,related_slugs,
    destaque,destaque_order,status,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`)
    .bind(...vals).first();
  return r.id;
}
