const SEO = {
  '/': {
    title: 'Creator Marketing Agency | Heck Media',
    description: 'Heck Media is an AI creative creator management agency connecting regional nano & micro creators with brands. Free consultancy, transparent deals, creators paid within 7 days.'
  },
  '/services': {
    title: 'Creator Campaign Services | Heck Media',
    description: 'Managed nano & micro creator packages, free 1:1 brand consultancy and a free creator analytics report. Heck Media handles briefs, approvals and reporting end to end.'
  },
  '/pricing': {
    title: 'Creator Analytics Pricing | Heck Media',
    description: 'Free one-time Instagram analytics report, ₹37 report with improvement suggestions, and monitoring plans from ₹179/month. Clear prices, no hidden charges.'
  },
  '/about': {
    title: 'About Heck Media | Creator Management Agency',
    description: 'Heck Media is an AI creative creator management agency for regional nano & micro creators and the brands that want to reach their audience honestly.'
  },
  '/contact': {
    title: 'Contact Heck Media | Creator Management Agency',
    description: 'Talk to Heck Media about creator campaigns, brand deals or a free consultancy. Email adi.personal.works27@gmail.com, call +91 7827813368, or DM @heckmedia.in.'
  },
  '/privacy': {
    title: 'Privacy Policy | Heck Media',
    description: 'How Heck Media collects, uses and protects your data when you sign up, submit a form or browse heckmedia.in — and how to ask for correction or deletion.'
  },
  '/terms': {
    title: 'Terms of Service | Heck Media',
    description: 'The terms for using heckmedia.in and Heck Media services: creator commission, brand management fee, written campaign terms and payment timelines.'
  },
  '/refunds': {
    title: 'Refund & Cancellation Policy | Heck Media',
    description: 'Heck Media refund terms for analytics reports, monitoring plans and campaign advances — how to request a refund by email and when money returns to your UPI.'
  },
  '/cookie-policy': {
    title: 'Cookie Policy | Heck Media',
    description: 'How Heck Media uses cookies and similar browser storage on heckmedia.in, which cookies we use, and how you can control or delete them.'
  },
  '/account': {
    title: 'My Account | Heck Media',
    description: 'Your Heck Media account.'
  }
};

function normalizePath(path) {
  if (!path) return '/';
  let p = String(path).trim();
  if (p.endsWith('.html')) p = p.slice(0, -5);
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (!p) p = '/';
  return SEO[p] ? p : '/';
}

function setMeta(selectorAttr, key, value) {
  const el = document.querySelector('meta[' + selectorAttr + '="' + key + '"]');
  if (el) el.setAttribute('content', value);
}

export function getSeo(path) {
  return SEO[normalizePath(path)] || SEO['/'];
}

function isAccountPath(path) {
  let p = String(path || '').trim();
  if (p.endsWith('.html')) p = p.slice(0, -5);
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p === '/account';
}

export function applySeo(path) {
  let p = String(path || '').trim();
  if (p.endsWith('.html')) p = p.slice(0, -5);
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (!p) p = '/';
  const known = Object.prototype.hasOwnProperty.call(SEO, p);
  const seo = known ? (SEO[p] || SEO['/']) : { title: '404 — Page not found | Heck Media', description: (SEO['/'] && SEO['/'].description) || '' };
  const { title, description } = seo;
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  const robots = (!known || isAccountPath(path))
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1';
  setMeta('name', 'robots', robots);
}