// Sitemap auto-generation for Heck Media.
// Single source of truth: add a new public page by adding one entry to ROUTES below.
// Usage: node scripts/generate-sitemap.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const publicDir = path.join(root, 'client', 'public');

const BASE = 'https://heckmedia.in';

// path, changefreq, priority for every public page.
// Exclude /account, login, admin, thank-you, test pages — never include them.
const ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/services', changefreq: 'weekly', priority: '0.9' },
  { path: '/pricing', changefreq: 'weekly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.5' },
  { path: '/terms', changefreq: 'monthly', priority: '0.5' },
  { path: '/refunds', changefreq: 'monthly', priority: '0.5' },
  { path: '/cookie-policy', changefreq: 'monthly', priority: '0.5' },
];

const lastmod = new Date().toISOString().slice(0, 10);

const urls = ROUTES.map((r) => {
  const loc = BASE + (r.path === '/' ? '/' : r.path);
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`;
}).join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap, 'utf8');

const robots = `User-agent: *\nAllow: /\nDisallow: /account\n\nSitemap: ${BASE}/sitemap.xml\n`;
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8');

console.log(`Generated sitemap.xml (${ROUTES.length} URLs) and robots.txt`);
