const SEO = {
  '/': {
    title: 'Influencer Marketing Agency | Heck Media',
    description: 'Heck Media is an AI creative influencer management agency connecting regional nano & micro influencers with brands. Free consultancy, transparent deals, influencers paid within 7 days.'
  },
  '/services': {
    title: 'Influencer Campaign Services | Heck Media',
    description: 'Managed nano & micro influencer packages, free 1:1 brand consultancy and a free influencer analytics report. Heck Media handles briefs, approvals and reporting end to end.'
  },
  '/pricing': {
    title: 'Influencer Analytics Pricing | Heck Media',
    description: 'Free one-time Instagram analytics report, ₹37 report with improvement suggestions, and monitoring plans from ₹179/month. Clear prices, no hidden charges.'
  },
  '/about': {
    title: 'About Heck Media | Influencer Management Agency',
    description: 'Heck Media is an AI creative influencer management agency for regional nano & micro influencers and the brands that want to reach their audience honestly.'
  },
  '/contact': {
    title: 'Contact Heck Media | Influencer Management Agency',
    description: 'Talk to Heck Media about influencer campaigns, brand deals or a free consultancy. Email adi.personal.works27@gmail.com, call +91 7827813368, or DM @heck_media.'
  },
  '/privacy': {
    title: 'Privacy Policy | Heck Media',
    description: 'How Heck Media collects, uses and protects your data when you sign up, submit a form or browse heckmedia.in — and how to ask for correction or deletion.'
  },
  '/terms': {
    title: 'Terms of Service | Heck Media',
    description: 'The terms for using heckmedia.in and Heck Media services: influencer commission, brand management fee, written campaign terms and payment timelines.'
  },
  '/refunds': {
    title: 'Refund & Cancellation Policy | Heck Media',
    description: 'Heck Media refund terms for analytics reports, monitoring plans and campaign advances — how to request a refund by email and when money returns to your UPI.'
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

export function applySeo(path) {
  const { title, description } = getSeo(path);
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
}