// Legacy WordPress media URLs preserved: /wp-content/uploads/AAAA/MM/<file>
// served from R2 bucket (binding MEDIA) under key uploads/AAAA/MM/<file>,
// matching media.r2_key in D1. Imported covers/body images keep their
// original addresses after the domain switch.
import { getEnv } from '../../../lib/db';
export const prerender = false;

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif',
  webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon',
  mp3: 'audio/mpeg', pdf: 'application/pdf', mp4: 'video/mp4',
};

export async function GET({ params, request }: any) {
  const env = await getEnv();
  if (!env.MEDIA) return new Response('R2 não ativado', { status: 404 });
  const key = `uploads/${params.key}`;
  const range = request.headers.get('range');
  let obj: any;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      const opts: any = {};
      if (m[1]) opts.offset = Number(m[1]);
      if (m[1] && m[2]) opts.length = Number(m[2]) - Number(m[1]) + 1;
      if (!m[1] && m[2]) opts.suffix = Number(m[2]);
      obj = await env.MEDIA.get(key, { range: opts });
    }
  }
  if (!obj) obj = await env.MEDIA.get(key);
  if (!obj) return new Response('Não encontrado', { status: 404 });
  const ext = (params.key.split('.').pop() || '').toLowerCase();
  const headers: Record<string, string> = {
    'Content-Type': obj.httpMetadata?.contentType || TYPES[ext] || 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
  };
  if (obj.httpEtag) headers['ETag'] = obj.httpEtag;
  if (range && obj.range && (obj.range.offset !== undefined || obj.range.suffix !== undefined)) {
    const offset = obj.range.offset ?? Math.max(0, obj.size - (obj.range.suffix ?? 0));
    const length = obj.range.length ?? (obj.size - offset);
    headers['Content-Range'] = `bytes ${offset}-${offset + length - 1}/${obj.size}`;
    headers['Content-Length'] = String(length);
    return new Response(obj.body, { status: 206, headers });
  }
  headers['Content-Length'] = String(obj.size);
  return new Response(obj.body, { headers });
}
