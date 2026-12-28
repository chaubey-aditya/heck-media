// Build-time prerender/static fallback for Heck Media SPA.
// Injects route-specific visible fallback content into dist HTML so AI crawlers
// without JavaScript receive each page's real H1 and main copy. React createRoot
// replaces the fallback on load, so users never see duplicate content.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

const { getSeo } = await import(pathToFileURL(path.join(root, 'client', 'src', 'lib', 'seo.js')).href);

const NAV = '<nav aria-label="Primary"><a href="/">Home</a> <a href="/services">Services</a> <a href="/pricing">Pricing</a> <a href="/about">About</a> <a href="/contact">Contact</a></nav>';

const routes = [
  {
    path: '/',
    fallback: `<div class="container">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Influencer Management &middot; India</p>
  <p class="hero-tagline">AI-Powered Creative Influencer Management Agency</p>
  <h1>Target a city. We bring its creators.</h1>
  <p class="hero-slogan">Regional creators. Transparent deals.</p>
  <p class="lead">Managed nano and micro creator packages with transparent fees, written terms and creators paid within 7 days.</p>
  <div class="cta-row">
    <a class="btn btn-dark" href="https://ig.me/m/heckmedia.in?text=JOIN" target="_blank" rel="noopener noreferrer">DM JOIN on Instagram</a>
    <a class="btn btn-outline" href="https://ig.me/m/heckmedia.in?text=BRAND" target="_blank" rel="noopener noreferrer">DM BRAND on Instagram</a>
  </div>
  ${NAV}
</div>`
  },
  {
    path: '/services',
    fallback: `<div class="container">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Services</p>
  <h1>Creator Campaign &amp; Management Services</h1>
  <p class="lead">We manage regional nano and micro creators and run creator campaigns for brands. Clear terms, written agreements, honest reports.</p>
  <p>Reviewed regional creators matched to your brief, with one contract and one invoice for the whole package.</p>
  <p>Brands can book a free one-to-one consultancy. Creators can request a one-time free analytics report.</p>
  <div class="cta-row">
    <a class="btn btn-dark" href="/pricing">View pricing</a>
    <a class="btn btn-outline" href="/contact">Contact us</a>
  </div>
  ${NAV}
</div>`
  },
  {
    path: '/pricing',
    fallback: `<div class="container">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Pricing</p>
  <h1>Instagram Creator Analytics Report &amp; Monitoring Pricing</h1>
  <p class="lead">Start with your one free report. Upgrade to full suggestions or regular monitoring when you are ready. Payments are on UPI after DM confirmation.</p>
  <ul>
    <li>Free Analytics Report: ₹0, one-time per account.</li>
    <li>Analytics Report + Suggestions: ₹37, one-time.</li>
    <li>Handle Monitoring Plans: from ₹179/month (annual), ₹239/month (quarterly), ₹299/month (monthly).</li>
  </ul>
  <p>Payments are on UPI after DM confirmation. No hidden charges.</p>
  ${NAV}
</div>`
  },
  {
    path: '/about',
    fallback: `<div class="container narrow">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>About</p>
  <h1>About Heck Media — Creator Management Agency in India</h1>
  <p>Heck Media is an AI-Powered Creative Influencer Management Agency in India. It manages regional nano and micro creators in beauty, fashion, lifestyle, food, fitness, travel, parenting and tech, and connects them with brands and local businesses.</p>
  <p>Model: creators pay a 10% commission only on deals Heck Media brings; brands pay a 20% management fee shown separately. Written terms first. Creators paid within 7 days after content approval and brand payment received. Non-exclusive.</p>
  ${NAV}
</div>`
  },
  {
    path: '/contact',
    fallback: `<div class="container narrow">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Contact</p>
  <h1>Contact Heck Media for Creator Campaigns &amp; Brand Deals</h1>
  <p>Email: adi.personal.works27@gmail.com</p>
  <p>Phone: +91 7827813368</p>
  <p>Instagram: @heckmedia.in</p>
  <p>Grievance officer: Aditya Chaubey, Founder. Response within 48 hours; resolution within 30 days.</p>
  ${NAV}
</div>`
  },
  {
    path: '/privacy',
    fallback: `<div class="container narrow">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Legal</p>
  <h1>Privacy Policy</h1>
  <p class="micro-note">Effective date: 23 Dec 2026. Changes are announced on this page.</p>
  <p>Heck Media is an AI-Powered Creative Influencer Management Agency in India. Legal name: Heck Media. Support and grievance contact: Aditya Chaubey (Founder), adi.personal.works27@gmail.com, +91 7827813368.</p>
  <p>Heck Media collects Google account data via Supabase Auth, account data, creator and business form fields, rate card, Instagram handle and Insights screenshots, and analytics only after cookie consent.</p>
  ${NAV}
</div>`
  },
  {
    path: '/terms',
    fallback: `<div class="container narrow">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Legal</p>
  <h1>Terms of Service</h1>
  <p class="micro-note">Effective date: 23 Dec 2026. Changes are announced on this page.</p>
  <p>Heck Media manages regional nano and micro creators and runs creator campaigns for brands. Services include creator matching, brief and approval support, ASCI disclosure checks, and honest outcome reports.</p>
  <p>Creators: 10% commission only on deals Heck Media brings, zero upfront fee, non-exclusive, paid within 7 days after content approval and brand payment received.</p>
  <p>Brands: 20% management fee shown separately, 50-100% advance.</p>
  ${NAV}
</div>`
  },
  {
    path: '/refunds',
    fallback: `<div class="container narrow">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Legal</p>
  <h1>Refund &amp; Cancellation Policy</h1>
  <p>Request a refund within 7 days of payment or before delivery, whichever is earlier, by email to adi.personal.works27@gmail.com.</p>
  <p>Rs37 report with suggestions: full refund if work has not started or the report is not delivered.</p>
  <p>Campaign advance: refund before creator booking or content start; after start, minus work done.</p>
  <p>Approved refunds go to the original UPI within 5-7 working days.</p>
  ${NAV}
</div>`
  },
  {
    path: '/cookie-policy',
    fallback: `<div class="container narrow">
  <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Legal</p>
  <h1>Cookie Policy</h1>
  <p class="micro-note">Last updated 28 December 2026.</p>
  <p>Heck Media ("we") uses cookies and similar browser storage on https://heckmedia.in. This page explains what they are, which ones we use, and how you can control them.</p>
  <p>We use cookies to keep you signed in, to remember your cookie choice, and - only if you accept - to understand how visitors use the site.</p>
  <p>Analytics: Google Analytics 4 (GA4) loads only after consent. Marketing: Google Tag Manager (GTM) loads only after consent.</p>
  <p>You can customise your cookie settings at any time using the Cookie Settings link in the footer.</p>
  ${NAV}
</div>`
  }
];

function updateHead(html, routePath, seo) {
  const title = String(seo.title).replace(/&/g, '&amp;');
  const description = String(seo.description).replace(/&/g, '&amp;');
  const canonical = routePath === '/' ? 'https://heckmedia.in/' : 'https://heckmedia.in' + routePath;
  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/, '<title>' + title + '</title>');
  out = out.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + description + '">');
  out = out.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + canonical + '">');
  out = out.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + title + '">');
  out = out.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + description + '">');
  out = out.replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + canonical + '">');
  out = out.replace(/<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="' + title + '">');
  out = out.replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="' + description + '">');
  return out;
}

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

for (const r of routes) {
  const seo = getSeo(r.path);
  let html = updateHead(template, r.path, seo);
  html = html.replace('<div id="root"></div>', '<div id="root">' + r.fallback + '</div>');
  if (r.path === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
  } else {
    const slug = r.path.slice(1);
    const dir = path.join(distDir, slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
    fs.writeFileSync(path.join(distDir, slug + '.html'), html, 'utf8');
  }
}

console.log('Prerendered ' + routes.length + ' routes');
