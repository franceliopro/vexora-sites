import { getEnv } from '../../../lib/db';
export const prerender = false;
export async function GET({ params }: any) {
  const env = await getEnv();
  if (!env.MEDIA) return new Response('R2 não ativado', { status: 404 });
  const obj = await env.MEDIA.get(params.key);
  if (!obj) return new Response('Não encontrado', { status: 404 });
  return new Response(obj.body, { headers: {
    'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
    'Cache-Control': 'public, max-age=86400',
  }});
}
