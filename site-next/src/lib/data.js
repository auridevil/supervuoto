// Everything the pages need, derived from the same sources as the live app.
// Nothing here is hand-copied: episodes come from content/mixtapes.md (via
// src/data/mixtapes.json), people from src/participants.js.

import raw from '../../../src/data/mixtapes.json';
import { PARTICIPANTS } from '../../../src/participants.js';
import { GROUPS, badgeFor, groupMembers } from '../../../src/lib/collective.js';

export { sigilSvg } from '../../../src/lib/lines.js';
export { SCHEDULE, RADIO_URL, RADIO_NAME } from '../../../src/lib/onair.js';

export const SITE_URL = 'https://supervuoto.org';
export const DEFAULT_IMAGE = `${SITE_URL}/social-card.png`;
export const INSTAGRAM_URL = 'https://www.instagram.com/supervuoto_/';

export const absolute = (path) => (path && path.startsWith('/') ? SITE_URL + path : path);

export function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// "Artist - Title" -> { artist, title }
export function splitTrack(track) {
  const s = String(track);
  const m = s.match(/^(.*?)\s+[-–—]\s+(.*)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { artist: '', title: s.trim() };
}

/* ---------------- lines ---------------- */

// Keyed by the first segment of entry.path (the URL slug of the line).
export const LINES = {
  supervuoto: {
    slug: 'supervuoto',
    category: 'supervuoto',
    name: 'bit',
    essence: 'the mother line',
    blurb:
      'The signal of origin, the frequency everything branches from. Each episode closes in on one theme and follows it to the end: two guests on the same band, each with their own set, no map and no genres. About an hour, from the live broadcast to the archive.',
  },
  'background-radiation': {
    slug: 'background-radiation',
    category: 'background radiation',
    name: 'background radiation',
    essence: 'the oldest light, still on',
    blurb:
      "What's left when everything else goes quiet. A cold, ancient glow arriving from every direction: ambient, drone, metal, noise, landscapes in shadow. Not background music, despite the name: it asks for darkness, time, and the patience to stay until the static becomes a place.",
  },
};

/* ---------------- episodes ---------------- */

function names(e) {
  const br = e.title.match(/^background\s+radiation\s+(\d+)\s*-\s*(.+)$/i);
  if (br) return { code: `br${br[1]}`, name: br[2].trim() };
  const bit = e.title.match(/episode\s+(\d+)\s+bit\s*-\s*(.+)$/i);
  if (bit) return { code: `ep${bit[1]}`, name: bit[2].trim() };
  return { code: '', name: e.title };
}

function youtubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    return u.searchParams.get('v') || (u.pathname.match(/\/embed\/([^/?#]+)/) || [])[1] || null;
  } catch {
    return null;
  }
}

// What the persistent player bar loads when "play" is pressed.
function playSource(e) {
  const l = e.links || {};
  if (l.soundcloud)
    return {
      platform: 'soundcloud',
      height: 166,
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(l.soundcloud)}&color=%23a78bfa&auto_play=true&visual=false`,
    };
  if (l.mixcloud) {
    const feed = encodeURIComponent(new URL(l.mixcloud).pathname);
    return {
      platform: 'mixcloud',
      height: 120,
      src: `https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&light=0&autoplay=1&feed=${feed}`,
    };
  }
  const yt = l.youtube && youtubeId(l.youtube);
  if (yt) return { platform: 'youtube', height: 166, src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1` };
  return null;
}

export const episodes = raw.map((e) => {
  const [line, slug] = e.path.split('/');
  const { code, name } = names(e);
  return {
    ...e,
    line,
    slug,
    code,
    name,
    lineInfo: LINES[line] || { slug: line, category: e.category, name: e.category, essence: '', blurb: '' },
    url: `/mix/${e.path}/`,
    byline: (e.artists || []).map((a) => a.name).join(' vs '),
    image: absolute(e.artwork || e.cover?.src) || DEFAULT_IMAGE,
    youtubeId: e.links?.youtube ? youtubeId(e.links.youtube) : null,
    play: playSource(e),
    trackCount: (e.tracklists || []).reduce((n, l) => n + (l.tracks || []).length, 0),
  };
});

// raw is newest first; prev = older, next = newer
episodes.forEach((e, i) => {
  e.next = episodes[i - 1] || null;
  e.prev = episodes[i + 1] || null;
});

export const lineSlugs = [...new Set(episodes.map((e) => e.line))];
export const episodesInLine = (line) => episodes.filter((e) => e.line === line);

export function pageDescription(e) {
  const first = (e.description || '').split('\n\n')[0].trim();
  return [e.byline, first || 'A transmission from the super-void.', `${e.date} // ${e.lineInfo.name}`]
    .filter(Boolean)
    .join(' — ');
}

/* ---------------- people ---------------- */

// Privacy rule from copy/captions/README.md: minors get name + episodes only
// (no socials, no place, no photo). Add names here.
export const MINORS = new Set(['celest']);

// The spaceship crew, shown alphabetically. Each wears a sign: residents ∴
// and hosts ✦ keep theirs, everyone else in the crew gets CREW_SIGN.
// Crew members who aren't in
// src/participants.js yet are declared here (draft only — move them into
// participants.js with `crew: true` when this site goes live).
export const CREW = ['lamaz', 'paquita', 'isa', 'raja', 'elmozzo', 'bozzystep'].sort();
export const CREW_SIGN = { symbol: '⊘', label: 'spaceship crew' };
const CREW_ONLY = [
  { name: 'lamaz', kind: 'crew' },
  { name: 'paquita', kind: 'crew' },
  { name: 'isa', kind: 'crew' },
];

export const people = [...PARTICIPANTS, ...CREW_ONLY].map((p) => {
  const key = p.name.toLowerCase();
  const minor = MINORS.has(key);
  const played = episodes.filter((e) => (e.artists || []).some((a) => a.name.toLowerCase() === key));
  const shot = episodes.filter((e) => (e.cover?.credit || '').toLowerCase() === key);
  const socials = minor
    ? []
    : ['instagram', 'soundcloud', 'mixcloud', 'bandcamp', 'website']
        .filter((k) => p[k])
        .map((k) => ({ label: k, url: p[k] }));
  return {
    ...p,
    slug: slugify(p.name),
    url: `/collective/${slugify(p.name)}/`,
    minor,
    crew: CREW.includes(key),
    from: minor ? null : p.from || null,
    badge: badgeFor(p) || (CREW.includes(key) ? CREW_SIGN : null),
    socials,
    played,
    shot,
    lastDate: [...played, ...shot].reduce((m, e) => (e.date > m ? e.date : m), ''),
  };
});

const byName = new Map(people.map((p) => [p.name.toLowerCase(), p]));
export const personByName = (name) => byName.get(String(name || '').toLowerCase()) || null;

export const collectiveGroups = [
  { kind: 'crew', label: 'spaceship crew', slug: 'spaceship-crew', members: CREW.map(personByName) },
  ...GROUPS.map((g) => ({
    ...g,
    slug: slugify(g.label),
    members: groupMembers(PARTICIPANTS, g.kind, raw).map((p) => personByName(p.name)),
  })),
];

/* ---------------- video ---------------- */

export const VIDEO_KINDS = [
  { key: 'full set', label: 'full sets' },
  { key: 'reel', label: 'reels' },
  { key: 'live', label: 'live' },
];

// Reels and live footage go here until content/videos.md exists
// (same shape: slug, title, kind, youtubeId, date, episode?, people[]).
const EXTRA_VIDEOS = [];

export const videos = [
  ...episodes
    .filter((e) => e.youtubeId)
    .map((e) => ({
      slug: e.slug,
      title: e.name,
      kind: 'full set',
      youtubeId: e.youtubeId,
      date: e.date,
      description: e.description,
      episode: e,
      people: (e.artists || []).map((a) => a.name),
    })),
  ...EXTRA_VIDEOS,
].sort((a, b) => b.date.localeCompare(a.date));

export const videosForPerson = (p) =>
  videos.filter((v) => v.people.some((n) => n.toLowerCase() === p.name.toLowerCase()));

/* ---------------- paper ---------------- */

const paperModules = import.meta.glob('../paper/*.md', { eager: true });

export const papers = Object.entries(paperModules)
  .map(([file, mod]) => {
    const slug = file.split('/').pop().replace(/\.md$/, '');
    const words = mod.rawContent ? mod.rawContent().split(/\s+/).length : 0;
    return {
      slug,
      url: `/paper/${slug}/`,
      ...mod.frontmatter,
      minutes: Math.max(1, Math.round(words / 200)),
      Content: mod.Content,
    };
  })
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
