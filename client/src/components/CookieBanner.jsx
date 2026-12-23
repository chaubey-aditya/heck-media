import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'heck-cookie-consent';

export function getConsent() {
  try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
}
export function setConsent(value) {
  try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* ignore */ }
}

function loadAnalytics() {
  if (typeof window === 'undefined') return;
  if (window.__heckAnalyticsLoaded) return;
  window.__heckAnalyticsLoaded = true;

  // GTM
  (function (w, d, s, l, i) {
    w[l] = w[l] || [];
    w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var f = d.getElementsByTagName(s)[0];
    var j = d.createElement(s);
    var dl = l !== 'dataLayer' ? '&l=' + l : '';
    j.async = true;
    j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
    f.parentNode.insertBefore(j, f);
  })(window, document, 'script', 'dataLayer', 'GTM-TXCCR4T3');

  // GA4
  var ga = document.createElement('script');
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-TLK1N4F56K';
  document.head.appendChild(ga);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-TLK1N4F56K', { send_page_view: false });
  // page_view fired by App on route change / initial
  try { gtag('event', 'page_view', { page_path: window.location.pathname }); } catch (e) { /* ignore */ }
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = getConsent();
    if (consent === 'accepted') {
      loadAnalytics();
      setVisible(false);
    } else if (consent === 'rejected') {
      setVisible(false);
    } else {
      setVisible(true);
    }

    const reopen = () => setVisible(true);
    window.addEventListener('heck-cookie-settings', reopen);
    return () => window.removeEventListener('heck-cookie-settings', reopen);
  }, []);

  const accept = () => {
    setConsent('accepted');
    loadAnalytics();
    setVisible(false);
  };
  const reject = () => {
    setConsent('rejected');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-overlay" role="dialog" aria-modal="true" aria-label="Cookie consent">
      <div className="cookie-backdrop" aria-hidden="true" />
      <div className="cookie-card">
        <h2 className="cookie-card-title">We use cookies</h2>
        <p className="cookie-card-text">
          We use cookies for analytics to improve the site. You can accept or reject. Read our <a href="/privacy">Privacy Policy</a>.
        </p>
        <div className="cookie-card-actions">
          <button type="button" className="btn btn-outline btn-sm cookie-btn" onClick={reject}>Reject</button>
          <button type="button" className="btn btn-dark btn-sm cookie-btn" onClick={accept}>Accept</button>
        </div>
      </div>
    </div>
  );
}