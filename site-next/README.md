# site-next — draft multi-page supervuoto.org

**Draft.** Not wired into deploy, not committed. Implements the UX proposal of
2026-12-04 (https://claude.ai/artifact/NKuc16Y8nYrVbEwzK1Coio): option C,
a static multi-page site in **Astro**, every item at its own URL.

## Run

```sh
cd site-next
npm install
npm run dev      # parses ../content/mixtapes.md first, then astro dev
npm run build    # → site-next/dist/
npm run preview
```

## Showcase at supervuoto.org/next/

The deploy workflow also runs `npm run build:showcase` here and copies
`site-next/dist` into the live site's `dist/next/`. In that build
(`SITE_BASE=/next`): every page is `noindex`, a "preview of the new site"
badge links back to the live site, public assets are not copied (served by
the live site at the root), and `scripts/rebase.mjs` prefixes the
hand-written links with `/next`.

## What it reuses (nothing duplicated)

| from the live app | used for |
|---|---|
| `../content/mixtapes.md` → `../src/data/mixtapes.json` (root `npm run data`) | every episode |
| `../src/participants.js`, `../src/lib/collective.js` | people + ordering |
| `../src/lib/lines.js`, `../src/lib/onair.js` | sigils, schedule, on-air badge |
| `../public/` (via `publicDir`) | covers, art, favicon, CNAME, robots.txt, 404.html |

Derived data lives in `src/lib/data.js`. Paper texts are `src/paper/*.md`.

## URL map

| url | page |
|---|---|
| `/` | latest (playable), signals shelf, video / paper / collective doors |
| `/mix/` · `/mix/<line>/` | archive · line page (bit, background radiation) |
| `/mix/<line>/<title>/` | episode — **same canonical URL as today** |
| `/mix/<old-id>/` | redirect → canonical (keeps OG tags for old shares) |
| `/#<id>`, `/#collective` | forwarded by an inline script on `/` |
| `/collective/` · `/collective/<name>/` | everyone · person (episodes, covers, videos) |
| `/video/` · `/video/<slug>/` | full sets / reels / live · one video (lite facade) |
| `/paper/` · `/paper/<slug>/` | table of contents · one text (`lang` per text) |
| `/about/` · `/join/` | the void + schedule · how to transmit |
| `/sitemap.xml` | every page (44 urls) |

## Draft decisions

- **Persistent player bar** (`components/PlayerBar.astro`, `transition:persist`)
  + `<ClientRouter />`. Any `[data-play-src]` button starts it. Soundcloud
  first, then mixcloud, then youtube.
- **Minors**: `MINORS` in `src/lib/data.js` → name + episodes only (no
  socials, no place). Currently `celest`.
- **No portraits yet**: generated initial "sigils" (`components/Avatar.astro`).
- **YouTube**: click-to-load facade, `youtube-nocookie.com`.
- **v2 (2026-12-12): full-bleed + atmosphere back.** No central column:
  gutters scale with the viewport (`--gutter`), grids fill the width (cover
  wall, people, videos, paper cards), the home hero cover bleeds to the right
  edge, and episode/paper pages put a sticky rail beside wide content
  (tracklist sides run in parallel columns). Starfield, ticker, glitch titles,
  glow, logo pulse and levitating art are back from the live `theme.css`;
  scanlines lighter. Starfield + ticker are persisted across navigation.
- Major Mono for display type; names, tracks, links in Space Grotesk.
- Videos = episodes with a `youtube:` link for now; reels/live go in
  `EXTRA_VIDEOS` until a `content/videos.md` exists.

## Open / not done

- [ ] **Step-0 spike**: does the SoundCloud iframe keep playing across
      navigation? Astro moves persisted elements; browsers with
      `Element.moveBefore` (Chromium) keep iframe state, others may reload it.
      Test in Safari + Firefox before committing to this approach.
- [ ] Deploy: the GitHub Pages workflow still builds the old app. Switching
      = point it at `site-next` (or move this up to the root).
- [ ] Clickable tracklist timestamps (needs start times from the
      brani-musicali CSVs into mixtapes.md).
- [ ] Cover alt text describing the photo (`cover-alt:` field).
- [ ] Person bios / portraits; `/collective/<group>/` filter paths.
- [ ] Wanderer (3d player) only linked out, not in the bar.
