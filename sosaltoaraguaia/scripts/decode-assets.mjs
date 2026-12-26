// Assets are stored as base64 text in assets-src/ because the GitHub
// connector used for this repo is text-only. Decoded into public/images/
// (logo* into public/brand/) before dev/build.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'public/images'), { recursive: true });
mkdirSync(join(root, 'public/brand'), { recursive: true });

for (const file of readdirSync(join(root, 'assets-src'))) {
  if (!file.endsWith('.b64')) continue;
  const name = file.replace(/\.b64$/, '');
  const data = Buffer.from(readFileSync(join(root, 'assets-src', file), 'utf8'), 'base64');
  const dest = name.startsWith('logo') || name.startsWith('slogan')
    ? join(root, 'public/brand', name)
    : join(root, 'public/images', name);
  writeFileSync(dest, data);
  console.log('asset', name, data.length, 'bytes');
}
