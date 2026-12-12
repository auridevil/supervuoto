import { defineConfig } from 'astro/config';

// Draft of the multi-page supervuoto.org (see README.md).
// Shares content, data and public assets with the live app one folder up:
// - ../public            covers, art, favicon, CNAME, robots.txt, 404.html
// - ../src/data          mixtapes.json (built by `npm run data` in the root)
// - ../src/participants.js, ../src/lib/*   people, lines, schedule helpers
//
// SITE_BASE=/next builds the showcase that ships inside the live site at
// supervuoto.org/next/: pages get the prefix (scripts/rebase.mjs fixes the
// hand-written links), and public assets are NOT copied — /covers/, /art/,
// /favicon.svg are already served by the live site at the root.
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site: 'https://supervuoto.org',
  base,
  publicDir: base === '/' ? '../public' : './no-public',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: {
    server: { fs: { allow: ['..'] } },
  },
});
