// Pages advanced mode: bundle Astro SSR server entry into dist/client/_worker.js
import { build } from 'esbuild';
import { writeFileSync, existsSync } from 'node:fs';
if (!existsSync('dist/server/entry.mjs')) throw new Error('Rode astro build antes');
await build({
  entryPoints: ['dist/server/entry.mjs'],
  bundle: true, format: 'esm', platform: 'neutral',
  outfile: 'dist/client/_worker.js',
  external: ['cloudflare:*', 'node:*'],
  logLevel: 'info',
});
writeFileSync('dist/client/_routes.json', JSON.stringify({
  version: 1, include: ['/*'],
  exclude: ['/images/*', '/brand/*', '/_astro/*', '/favicon.ico'],
}, null, 2));
console.log('Pages worker bundled: dist/client/_worker.js');
