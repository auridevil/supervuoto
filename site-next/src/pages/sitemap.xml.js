import { episodes, people, videos, papers, lineSlugs, SITE_URL } from '../lib/data.js';

export function GET() {
  const latest = episodes[0]?.date;
  const urls = [
    { loc: '/', lastmod: latest, priority: '1.0' },
    { loc: '/mix/', lastmod: latest, priority: '0.9' },
    ...lineSlugs.map((l) => ({ loc: `/mix/${l}/`, lastmod: latest, priority: '0.7' })),
    ...episodes.map((e) => ({ loc: e.url, lastmod: e.date, priority: '0.8' })),
    { loc: '/collective/', lastmod: latest, priority: '0.6' },
    ...people.map((p) => ({ loc: p.url, lastmod: p.lastDate || latest, priority: '0.5' })),
    { loc: '/video/', lastmod: videos[0]?.date || latest, priority: '0.6' },
    ...videos.map((v) => ({ loc: `/video/${v.slug}/`, lastmod: v.date, priority: '0.5' })),
    { loc: '/paper/', priority: '0.6' },
    ...papers.map((p) => ({ loc: p.url, priority: '0.6' })),
    { loc: '/about/', priority: '0.4' },
    { loc: '/join/', priority: '0.4' },
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${SITE_URL}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`
  )
  .join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
