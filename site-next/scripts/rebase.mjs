#!/usr/bin/env node
// After `astro build` with SITE_BASE set: prefix every root-relative link the
// pages write by hand (href="/mix/…", data-play-href, meta refresh) with the
// base, so the showcase at /next/ links to itself and not to the live site.
// Assets served by the live site at the root (/covers, /art, favicon, social
// card) are left alone; Astro already prefixed its own /_astro bundles.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.env.SITE_BASE || '').replace(/\/$/, '');
if (!base) process.exit(0);

const DIST = new URL('../dist/', import.meta.url).pathname;
const KEEP = ['covers/', 'art/', 'favicon', 'social-card', 'sitemap.xml'];
const keep = (rest) => rest.startsWith(base.slice(1) + '/') || KEEP.some((k) => rest.startsWith(k));

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });
}

let files = 0;
for (const file of walk(DIST)) {
  const src = readFileSync(file, 'utf8');
  const out = src
    .replace(/(href|data-play-href)="\/([^"/][^"]*|)"/g, (m, attr, rest) => (keep(rest) ? m : `${attr}="${base}/${rest}"`))
    .replace(/url=\/([^"]*)"/g, (m, rest) => (keep(rest) ? m : `url=${base}/${rest}"`));
  if (out !== src) {
    writeFileSync(file, out);
    files += 1;
  }
}
console.log(`[rebase] ${base}/ applied to ${files} page(s)`);
