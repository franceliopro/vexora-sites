#!/usr/bin/env node
/** Auditoria do build SSR: assets do cliente + entrada do Worker. */
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
const dist = resolve(process.argv[2] || "dist/client");
const root = dist.endsWith("client") ? resolve(dist, "..") : dist;
const required = [join(dist, "404.html"), join(dist, "robots.txt"), join(dist, "logo.svg"), join(root, "server/entry.mjs")];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) { console.error("[audit] ausentes:", missing); process.exit(1); }
let files = 0;
const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); statSync(f).isDirectory() ? walk(f) : files++; } };
walk(dist);
console.log(`[audit] OK — build SSR com ${files} arquivos de cliente e entrada do Worker.`);
