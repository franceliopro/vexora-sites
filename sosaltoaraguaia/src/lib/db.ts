// D1 access + public content queries with sample-data fallback.
// Fallback keeps the approved cover rendering before the WP import and if
// the binding is absent (local preview). Once posts exist in D1 they win.
import { categories as sampleCats, latest, destaques, denuncias, videos, audios, type Post } from '../data/site';

export interface Env { DB?: any; MEDIA?: any; ADMIN_SETUP_TOKEN?: string }
export async function getEnv(): Promise<Env> {
  try { const w: any = await import('cloudflare:workers'); return w.env ?? {}; }
  catch { return {}; }
}
export async function getDb(): Promise<any | null> {
  const env = await getEnv();
  return env.DB ?? null;
}

export interface PortalPost extends Post {
  bodyHtml?: string; author?: string; source?: string; tags?: string;
  seoTitle?: string; seoDescription?: string; coverCaption?: string;
  coverCredit?: string; relatedSlugs?: string; destaqueOrder?: number;
  status?: string; id?: number;
}

export function youtubeThumb(id?: string) {
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}
/** Capa: foto manual vence; sem foto, thumbnail do YouTube autogera. */
export function coverOf(p: { image?: string; cover?: string; youtube?: string }) {
  return p.cover ?? p.image ?? youtubeThumb(p.youtube);
}
export function youtubeIdFrom(text: string): string {
  const m = String(text || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? m[1] : '';
}

const sampleAll: PortalPost[] = [...latest, ...destaques, ...denuncias, ...videos, ...audios]
  .filter((p, i, a) => a.findIndex(x => x.slug === p.slug) === i);

function rowToPost(r: any): PortalPost {
  return {
    id: r.id, slug: r.slug, title: r.title,
    date: (r.published_at || r.created_at || '').slice(0, 10),
    category: r.category_name || 'Matérias', excerpt: r.excerpt || '',
    image: r.cover_url || undefined, youtube: r.youtube_id || undefined,
    audio: r.audio_url || undefined, destaque: !!r.destaque,
    destaqueOrder: r.destaque_order ?? 0, bodyHtml: r.body_html || '',
    author: r.author || '', source: r.source || '', tags: r.tags || '',
    seoTitle: r.seo_title || '', seoDescription: r.seo_description || '',
    coverCaption: r.cover_caption || '', coverCredit: r.cover_credit || '',
    relatedSlugs: r.related_slugs || '', status: r.status,
  };
}
const POST_SQL = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM posts p LEFT JOIN categories c ON c.id=p.category_id`;
const LIVE = `(p.status='published' OR (p.status='scheduled' AND p.published_at<=datetime('now')))`;

export async function listPosts(opts: { categorySlug?: string; destaque?: boolean; limit?: number; offset?: number; q?: string } = {}): Promise<{ posts: PortalPost[]; total: number; fromDb: boolean }> {
  const db = await getDb();
  if (db) {
    try {
      const where = [LIVE]; const binds: any[] = [];
      if (opts.categorySlug) { where.push('c.slug=?'); binds.push(opts.categorySlug); }
      if (opts.destaque) where.push('p.destaque=1');
      if (opts.q) { where.push('(p.title LIKE ? OR p.excerpt LIKE ? OR p.body_html LIKE ? OR p.tags LIKE ?)'); const like = `%${opts.q}%`; binds.push(like, like, like, like); }
      const order = opts.destaque ? 'p.destaque_order ASC, p.published_at DESC' : 'p.published_at DESC, p.id DESC';
      const totalRow = await db.prepare(`SELECT COUNT(*) n FROM posts p LEFT JOIN categories c ON c.id=p.category_id WHERE ${where.join(' AND ')}`).bind(...binds).first();
      const { results } = await db.prepare(`${POST_SQL} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ? OFFSET ?`)
        .bind(...binds, opts.limit ?? 30, opts.offset ?? 0).all();
      if ((totalRow?.n ?? 0) > 0 || opts.q) return { posts: (results || []).map(rowToPost), total: totalRow?.n ?? 0, fromDb: true };
    } catch { /* fall through to sample */ }
  }
  let posts = sampleAll;
  const catName = sampleCats.find(c => c.slug === opts.categorySlug)?.name;
  if (catName) posts = posts.filter(p => p.category === catName);
  if (opts.destaque) posts = posts.filter(p => p.destaque);
  if (opts.q) { const q = opts.q.toLowerCase(); posts = posts.filter(p => `${p.title} ${p.excerpt}`.toLowerCase().includes(q)); }
  const total = posts.length;
  return { posts: posts.slice(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 30)), total, fromDb: false };
}

export async function getPost(slug: string): Promise<PortalPost | null> {
  const db = await getDb();
  if (db) {
    try {
      const r = await db.prepare(`${POST_SQL} WHERE p.slug=? AND ${LIVE}`).bind(slug).first();
      if (r) return rowToPost(r);
    } catch {}
  }
  return sampleAll.find(p => p.slug === slug) ?? null;
}
export async function getPage(slug: string): Promise<any | null> {
  const db = await getDb();
  if (!db) return null;
  try { return await db.prepare(`SELECT * FROM pages WHERE slug=? AND status='published'`).bind(slug).first(); }
  catch { return null; }
}
export async function listCategories() {
  const db = await getDb();
  if (db) {
    try {
      const { results } = await db.prepare(
        `SELECT c.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id=c.id AND ${LIVE.replaceAll('p.', 'p.')}) AS live_count
         FROM categories c ORDER BY c.sort_order, c.name`).all();
      if (results?.length) return results.map((c: any) => ({ ...c, count: Math.max(c.legacy_count || 0, c.live_count || 0) }));
    } catch {}
  }
  return sampleCats;
}

/** Sanitiza rich text: remove scripts/iframes externos; YouTube vira embed. */
export function renderBody(html: string): string {
  let out = String(html || '');
  out = out.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  out = out.replace(/<iframe[^>]*src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (_m, src) => {
    const id = youtubeIdFrom(src);
    return id ? youtubeEmbed(id) : '';
  });
  out = out.replace(/\son\w+="[^"]*"/gi, '').replace(/\son\w+='[^']*'/gi, '');
  out = out.replace(/href=["']javascript:[^"']*["']/gi, 'href="#"');
  // Linha só com URL do YouTube -> player responsivo (como no WordPress).
  out = out.replace(/(?:<p>\s*)?(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[\w\-=&?%]+)(?:\s*<\/p>)?/gi,
    (_m, url) => { const id = youtubeIdFrom(url); return id ? youtubeEmbed(id) : _m; });
  // MP3 solto -> player
  out = out.replace(/(?:<p>\s*)?(https?:\/\/[^\s<"]+\.mp3)(?:\s*<\/p>)?/gi,
    (_m, url) => `<figure><audio controls preload="none" src="${url}" style="width:100%"></audio></figure>`);
  if (!/<[a-z][\s\S]*>/i.test(out)) {
    out = out.split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  }
  return out;
}
export function youtubeEmbed(id: string) {
  return `<figure class="yt-embed"><div style="aspect-ratio:16/9;border-radius:14px;overflow:hidden"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Vídeo do YouTube" loading="lazy" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" style="width:100%;height:100%;border:0"></iframe></div></figure>`;
}
export function slugify(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'materia';
}
