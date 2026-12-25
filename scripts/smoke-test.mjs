/* Dependency-free smoke test for Heck Media.
 * Run via: npm test
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

const results = [];
function record(name, ok, detail) {
  const status = ok ? 'PASS' : 'FAIL';
  results.push({ name, ok, detail });
  console.log(`[${status}] ${name}${detail ? ' - ' + detail : ''}`);
}

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch (e) {
      continue;
    }
    for (const ent of entries) {
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) stack.push(full);
      else if (ent.isFile()) out.push(full);
    }
  }
  return out;
}

async function main() {
  // 1. dist/index.html exists
  const indexHtmlPath = path.join(distDir, 'index.html');
  record('dist/index.html exists', fs.existsSync(indexHtmlPath));

  // 2. dist JS/CSS bundle contains hero hook and @heckmedia.in; no heck_media anywhere in dist
  const allDistFiles = walk(distDir);
  const bundleFiles = allDistFiles.filter((f) => /\.(js|css)$/i.test(f));
  let heroFound = false;
  let handleFound = false;
  let privacyConsentFound = false;
  let termsConsentFound = false;
  for (const f of bundleFiles) {
    let content = '';
    try {
      content = fs.readFileSync(f, 'utf8');
    } catch (e) {
      continue;
    }
    if (content.includes('Target a city')) heroFound = true;
    if (content.includes('@heckmedia.in')) handleFound = true;
    if (content.includes('I agree to the Privacy Policy')) privacyConsentFound = true;
    if (content.includes('I agree to the Terms')) termsConsentFound = true;
  }
  record('dist bundle contains hero hook "Target a city"', heroFound);
  record('dist bundle contains "@heckmedia.in"', handleFound);
  record('dist bundle contains "I agree to the Privacy Policy"', privacyConsentFound);
  record('dist bundle contains "I agree to the Terms"', termsConsentFound);

  let heckMediaFound = false;
  let heckMediaFile = '';
  for (const f of allDistFiles) {
    let content = '';
    try {
      content = fs.readFileSync(f, 'utf8');
    } catch (e) {
      // binary or unreadable; skip text check but still no false positive
      continue;
    }
    if (content.includes('heck_media')) {
      heckMediaFound = true;
      heckMediaFile = path.relative(root, f);
      break;
    }
  }
  record('no "heck_media" anywhere in dist', !heckMediaFound,
    heckMediaFound ? 'found in ' + heckMediaFile : '');

  // favicon + manifest files at dist root
  const faviconFiles = [
    'favicon.ico',
    'favicon-48x48.png',
    'favicon-96x96.png',
    'favicon-192x192.png',
    'favicon-512x512.png',
    'apple-touch-icon.png',
    'site.webmanifest'
  ];
  for (const f of faviconFiles) {
    record(`dist/${f} exists`, fs.existsSync(path.join(distDir, f)));
  }

  // dist/index.html references favicon + manifest
  if (fs.existsSync(indexHtmlPath)) {
    const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    record('dist/index.html references /favicon.ico', indexHtml.includes('/favicon.ico'));
    record('dist/index.html references /favicon-96x96.png', indexHtml.includes('/favicon-96x96.png'));
    record('dist/index.html references /apple-touch-icon.png', indexHtml.includes('/apple-touch-icon.png'));
    record('dist/index.html references /site.webmanifest', indexHtml.includes('/site.webmanifest'));
  }

  // 3. vercel.json valid + /assets cache immutable + account no-store
  const vercelPath = path.join(root, 'vercel.json');
  let vercel = null;
  let vercelValid = false;
  try {
    vercel = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
    vercelValid = true;
  } catch (e) {
    vercelValid = false;
  }
  record('vercel.json valid JSON', vercelValid);

  const headers = (vercel && Array.isArray(vercel.headers)) ? vercel.headers : [];
  const assetsRule = headers.find((h) => h && h.source === '/assets/(.*)');
  const assetsImmutable = !!assetsRule && Array.isArray(assetsRule.headers) &&
    assetsRule.headers.some((x) => x && x.key === 'Cache-Control' && /immutable/i.test(String(x.value || '')));
  record('/assets cache immutable header', assetsImmutable);

  const accountSources = ['/account', '/account.html'];
  let accountNoStoreOk = true;
  for (const src of accountSources) {
    const rule = headers.find((h) => h && h.source === src);
    const ok = !!rule && Array.isArray(rule.headers) &&
      rule.headers.some((x) => x && x.key === 'Cache-Control' && String(x.value || '').toLowerCase().includes('no-store'));
    if (!ok) accountNoStoreOk = false;
  }
  record('account no-store header', accountNoStoreOk);

  // 4. start server/app.js on ephemeral port, health + invalid JSON
  const require = createRequire(import.meta.url);
  let server = null;
  let port = null;
  let serverStarted = false;
  try {
    const app = require(path.join(root, 'server', 'app.js'));
    server = app.listen(0);
    await new Promise((resolve, reject) => {
      server.on('listening', resolve);
      server.on('error', reject);
    });
    port = server.address().port;
    serverStarted = true;
  } catch (e) {
    serverStarted = false;
  }
  record('server/app.js starts on ephemeral port', serverStarted,
    serverStarted ? 'port ' + port : 'failed to start');

  if (serverStarted) {
    // GET /api/health -> 200
    let healthStatus = 0;
    try {
      healthStatus = await new Promise((resolve, reject) => {
        const req = http.get(`http://127.0.0.1:${port}/api/health`, (res) => {
          res.resume();
          resolve(res.statusCode);
        });
        req.on('error', reject);
      });
    } catch (e) {
      healthStatus = 0;
    }
    record('GET /api/health returns 200', healthStatus === 200, 'status ' + healthStatus);

    // POST invalid JSON to /api/check-handle -> 400
    let postStatus = 0;
    try {
      postStatus = await new Promise((resolve, reject) => {
        const data = '{invalid json';
        const req = http.request({
          hostname: '127.0.0.1',
          port,
          path: '/api/check-handle',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
          }
        }, (res) => {
          res.resume();
          resolve(res.statusCode);
        });
        req.on('error', reject);
        req.write(data);
        req.end();
      });
    } catch (e) {
      postStatus = 0;
    }
    record('POST invalid JSON to /api/check-handle returns 400', postStatus === 400, 'status ' + postStatus);
  } else {
    record('GET /api/health returns 200', false, 'server not started');
    record('POST invalid JSON to /api/check-handle returns 400', false, 'server not started');
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  // Prerender/static fallback checks
  const publicRoutes = [
    { route: '/', h1: 'Target a city. We bring its creators.', canonical: 'https://heckmedia.in/' },
    { route: '/services', h1: 'Creator Campaign &amp; Management Services', canonical: 'https://heckmedia.in/services' },
    { route: '/pricing', h1: 'Instagram Creator Analytics Report &amp; Monitoring Pricing', canonical: 'https://heckmedia.in/pricing' },
    { route: '/about', h1: 'About Heck Media — Creator Management Agency in India', canonical: 'https://heckmedia.in/about' },
    { route: '/contact', h1: 'Contact Heck Media for Creator Campaigns &amp; Brand Deals', canonical: 'https://heckmedia.in/contact' },
    { route: '/privacy', h1: 'Privacy Policy', canonical: 'https://heckmedia.in/privacy' },
    { route: '/terms', h1: 'Terms of Service', canonical: 'https://heckmedia.in/terms' },
    { route: '/refunds', h1: 'Refund &amp; Cancellation Policy', canonical: 'https://heckmedia.in/refunds' },
    { route: '/cookie-policy', h1: 'Cookie Policy', canonical: 'https://heckmedia.in/cookie-policy' }
  ];

  function checkPrerenderFile(filePath, h1, canonical, label) {
    const exists = fs.existsSync(filePath);
    record(label + ' exists', exists);
    if (!exists) return;
    const html = fs.readFileSync(filePath, 'utf8');
    record(label + ' contains H1', html.includes(h1));
    const h1Count = (html.match(/<h1/g) || []).length;
    record(label + ' exactly one <h1', h1Count === 1, 'found ' + h1Count);
    record(label + ' correct canonical', html.includes('rel="canonical" href="' + canonical + '"'));
  }

  for (const r of publicRoutes) {
    if (r.route === '/') {
      const html = fs.existsSync(path.join(distDir, 'index.html')) ? fs.readFileSync(path.join(distDir, 'index.html'), 'utf8') : '';
      record('dist/index.html raw contains home H1', html.includes('Target a city. We bring its creators.'));
      record('dist/index.html raw contains home lead', html.includes('Managed nano and micro creator packages with transparent fees, written terms and creators paid within 7 days.'));
      checkPrerenderFile(path.join(distDir, 'index.html'), r.h1, r.canonical, 'dist/index.html');
    } else {
      const slug = r.route.slice(1);
      checkPrerenderFile(path.join(distDir, slug, 'index.html'), r.h1, r.canonical, 'dist/' + slug + '/index.html');
      checkPrerenderFile(path.join(distDir, slug + '.html'), r.h1, r.canonical, 'dist/' + slug + '.html');
    }
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log('');
  console.log(`Smoke test: ${results.length - failed}/${results.length} passed` + (failed ? `, ${failed} failed` : ''));
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
