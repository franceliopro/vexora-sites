import { listPosts, coverOf } from '../../lib/db';
import { fmtDate } from '../../data/site';
export const prerender = false;
export async function GET({ url }: any) {
  const q = url.searchParams.get('q') || '';
  if (q.trim().length < 2) return Response.json([]);
  const { posts } = await listPosts({ q, limit: 8 });
  return Response.json(posts.map(p => ({
    slug: p.slug, title: p.title, category: p.category,
    dateLabel: p.date ? fmtDate(p.date) : '', excerpt: p.excerpt, thumb: coverOf(p) || '',
  })));
}
