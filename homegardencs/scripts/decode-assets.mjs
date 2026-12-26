// Photo assets are stored as base64 text in assets-src/ because the
// GitHub connector used for this repo is text-only. This script decodes
// them into public/images/ (and brand-original/) before dev/build.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'assets-src');
mkdirSync(join(root, 'public/images'), { recursive: true });
mkdirSync(join(root, 'brand-original'), { recursive: true });
mkdirSync(join(root, 'public/brand'), { recursive: true });

for (const file of readdirSync(srcDir)) {
  if (!file.endsWith('.b64')) continue;
  const name = file.replace(/\.b64$/, '');
  const data = Buffer.from(readFileSync(join(srcDir, file), 'utf8'), 'base64');
  const dest = name.endsWith('-original.jpg')
    ? join(root, 'brand-original', name)
    : name.startsWith('logo-')
      ? join(root, 'public/brand', name)
      : name === 'favicon.png'
        ? join(root, 'public', name)
        : join(root, 'public/images', name);
  writeFileSync(dest, data);
  console.log('asset', name, data.length, 'bytes');
}
