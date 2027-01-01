import { getDb } from '../../../lib/db';
export const prerender = false;
export async function GET({ params }: any) {
  const db = await getDb();
  if (!db) return new Response('Não encontrado', { status: 404 });
  const row: any = await db.prepare('SELECT data,mime,filename FROM media WHERE id=?').bind(Number(params.id)).first();
  if (!row?.data) return new Response('Não encontrado', { status: 404 });
  const bytes = row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);
  return new Response(bytes, { headers: {
    'Content-Type': row.mime || 'application/octet-stream',
    'Cache-Control': 'public, max-age=86400',
  }});
}
