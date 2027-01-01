// Generates migrations/0002_seed_sample.sql from the real sampled content
// already approved in the preview (src/data/site.ts). No invented news.
// Run: node --experimental-strip-types scripts/generate-seed.mjs
import { writeFileSync } from 'node:fs';
import { categories, latest, destaques, denuncias, videos, audios } from '../src/data/site.ts';

const q = (v) => `'${String(v ?? '').replaceAll("'", "''")}'`;
const lines = ['-- Seed: 11 editorias + matérias reais de exemplo da prévia aprovada'];
categories.forEach((c, i) => {
  lines.push(`INSERT OR IGNORE INTO categories(name,slug,sort_order,legacy_count) VALUES(${q(c.name)},${q(c.slug)},${i},${c.count});`);
});
const all = [...latest, ...destaques, ...denuncias, ...videos, ...audios]
  .filter((p, i, a) => a.findIndex(x => x.slug === p.slug) === i);
let order = 0;
for (const p of all) {
  const cat = categories.find(c => c.name === p.category);
  const destaque = p.destaque || ['pessoas-vivendo-na-feira', 'usina-mais-promessas'].includes(p.slug) ? 1 : 0;
  lines.push(
    `INSERT OR IGNORE INTO posts(title,slug,excerpt,body_html,cover_url,youtube_id,audio_url,category_id,destaque,destaque_order,status,published_at) VALUES(` +
    `${q(p.title)},${q(p.slug)},${q(p.excerpt)},${q(p.excerpt ? `<p>${p.excerpt}</p>` : '')},` +
    `${q(p.cover ?? p.image ?? '')},${q(p.youtube ?? '')},${q(p.audio ?? '')},` +
    `(SELECT id FROM categories WHERE slug=${q(cat?.slug ?? 'materias')}),${destaque},${destaque ? order++ : 0},'published',${q(p.date + ' 12:00:00')});`);
}
writeFileSync(new URL('../migrations/0002_seed_sample.sql', import.meta.url), lines.join('\n') + '\n');
console.log('seed posts', all.length, 'categories', categories.length);
