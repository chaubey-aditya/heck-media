import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'heck-cookie-consent';

export function readConsent() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    if (raw === 'accepted') return { necessary: true, analytics: true, marketing: true };
    if (raw === 'rejected') return { necessary: true, analytics: false, marketing: false };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return { necessary: true, analytics: !!parsed.analytics, marketing: !!parsed.marketing };
    }
    return null;
  } catch (e) { return null; }
}

export function setConsent(value) {
  try {
    const c = (value && typeof value === 'object') ? value : (readConsent() || { necessary: true, analytics: false, marketing: false });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, analytics: !!c.analytics, marketing: !!c.marketing }));
  } catch (e) { /* ignore */ }
}

// Legacy alias kept for any external callers.
export function getConsent() {
  const c = readConsent();
  return c ? JSON.stringify(c) : null;
}

export function loadGA4() {
  if (typeof window === 'undefined') return;
  if (window.__heckGA4Loaded) return;
  window.__heckGA4Loaded = true;

  var ga = document.createElement('script');
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-TLK1N4F56K';
  document.head.appendChild(ga);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-TLK1N4F56K', { send_page_view: false });
  try { gtag('event', 'page_view', { page_path: window.location.pathname }); } catch (e) { /* ignore */ }
}

export function loadGTM() {
  if (typeof window === 'undefined') return;
  if (window.__heckGTMLoaded) return;
  window.__heckGTMLoaded = true;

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
}

function loadForConsent(c) {
  if (!c) return;
  if (c.analytics) loadGA4();
  if (c.marketing) loadGTM();
}

export default function CookieBanner() {
  const [consent, setConsentState] = useState(() => readConsent());
  const [bannerVisible, setBannerVisible] = useState(() => readConsent() === null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draft, setDraft] = useState({ analytics: false, marketing: false });
  const [restoreBanner, setRestoreBanner] = useState(false);

  useEffect(() => {
    // Migrate legacy string values to JSON on first load.
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === 'accepted' || raw === 'rejected') {
        const norm = raw === 'accepted'
          ? { necessary: true, analytics: true, marketing: true }
          : { necessary: true, analytics: false, marketing: false };
        setConsent(norm);
        setConsentState(norm);
        setBannerVisible(false);
        loadForConsent(norm);
        return;
      }
    } catch (e) { /* ignore */ }

    const c = readConsent();
    if (c) {
      setConsentState(c);
      setBannerVisible(false);
      loadForConsent(c);
    } else {
      setBannerVisible(true);
    }
  }, []);

  useEffect(() => {
    const openSettings = () => {
      const c = readConsent();
      setDraft(c ? { analytics: c.analytics, marketing: c.marketing } : { analytics: false, marketing: false });
      if (bannerVisible) {
        setRestoreBanner(true);
        setBannerVisible(false);
      }
      setSettingsOpen(true);
    };
    window.addEventListener('heck-cookie-settings', openSettings);
    return () => window.removeEventListener('heck-cookie-settings', openSettings);
  }, [bannerVisible]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') closeSettings(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsOpen]);

  const closeSettings = () => {
    setSettingsOpen(false);
    if (restoreBanner && readConsent() === null) {
      setBannerVisible(true);
    }
    setRestoreBanner(false);
  };

  const applyConsent = (next) => {
    const ga4Loaded = !!window.__heckGA4Loaded;
    const gtmLoaded = !!window.__heckGTMLoaded;
    const needReload = (!next.analytics && ga4Loaded) || (!next.marketing && gtmLoaded);
    setConsent(next);
    setConsentState(next);
    if (next.analytics) loadGA4();
    if (next.marketing) loadGTM();
    return needReload;
  };

  const accept = () => {
    const next = { necessary: true, analytics: true, marketing: true };
    const needReload = applyConsent(next);
    setBannerVisible(false);
    if (needReload) window.location.reload();
  };
  const reject = () => {
    const next = { necessary: true, analytics: false, marketing: false };
    const needReload = applyConsent(next);
    setBannerVisible(false);
    if (needReload) window.location.reload();
  };
  const openCustomise = () => {
    const c = readConsent();
    setDraft(c ? { analytics: c.analytics, marketing: c.marketing } : { analytics: false, marketing: false });
    if (bannerVisible) {
      setRestoreBanner(true);
      setBannerVisible(false);
    }
    setSettingsOpen(true);
  };

  const savePrefs = () => {
    const next = { necessary: true, analytics: !!draft.analytics, marketing: !!draft.marketing };
    const needReload = applyConsent(next);
    if (needReload) { window.location.reload(); return; }
    setSettingsOpen(false);
    setRestoreBanner(false);
  };
  const acceptAll = () => {
    const next = { necessary: true, analytics: true, marketing: true };
    setDraft({ analytics: true, marketing: true });
    const needReload = applyConsent(next);
    if (needReload) { window.location.reload(); return; }
    setSettingsOpen(false);
    setRestoreBanner(false);
  };
  const rejectAll = () => {
    const next = { necessary: true, analytics: false, marketing: false };
    setDraft({ analytics: false, marketing: false });
    const needReload = applyConsent(next);
    if (needReload) { window.location.reload(); return; }
    setSettingsOpen(false);
    setRestoreBanner(false);
  };

  const toggle = (key) => setDraft((d) => ({ ...d, [key]: !d[key] }));

  return (
    <>
      {bannerVisible && (
        <div className="cookie-overlay" role="dialog" aria-modal="true" aria-label="Cookie consent">
          <div className="cookie-backdrop" aria-hidden="true" />
          <div className="cookie-card">
            <p className="cookie-card-title">We use cookies</p>
            <p className="cookie-card-text">
              We use cookies for analytics to improve the site. You can accept or reject. Read our <a href="/privacy">Privacy Policy</a>.
            </p>
            <div className="cookie-card-actions">
              <button type="button" className="btn btn-outline btn-sm cookie-btn" onClick={reject}>Reject</button>
              <button type="button" className="btn btn-outline btn-sm cookie-btn" onClick={openCustomise}>Customise</button>
              <button type="button" className="btn btn-dark btn-sm cookie-btn" onClick={accept}>Accept</button>
            </div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="cookie-settings-overlay" role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title">
          <div className="cookie-settings-backdrop" aria-hidden="true" onClick={closeSettings} />
          <div className="cookie-card cookie-settings-card">
            <button type="button" className="cookie-settings-close" aria-label="Close cookie settings" onClick={closeSettings}>×</button>
            <p className="cookie-card-title" id="cookie-settings-title">Cookie settings</p>
            <p className="cookie-card-text">
              Choose which cookies you allow. Necessary cookies are always on. You can change this anytime via the footer Cookie Settings link.
            </p>
            <div className="cookie-settings-rows">
              <div className="cookie-settings-row">
                <div className="cookie-settings-row-head">
                  <span className="cookie-settings-row-title">Necessary</span>
                  <button type="button" role="switch" aria-checked={true} disabled className="cookie-toggle is-on" aria-label="Necessary cookies always on">
                    <span className="cookie-toggle-knob" />
                  </button>
                </div>
                <p className="cookie-settings-row-desc">Needed for the site to work: login, security, and remembering your choice.</p>
              </div>
              <div className="cookie-settings-row">
                <div className="cookie-settings-row-head">
                  <span className="cookie-settings-row-title">Analytics</span>
                  <button type="button" role="switch" aria-checked={draft.analytics} className={"cookie-toggle" + (draft.analytics ? ' is-on' : '')} onClick={() => toggle('analytics')} aria-label="Analytics cookies">
                    <span className="cookie-toggle-knob" />
                  </button>
                </div>
                <p className="cookie-settings-row-desc">Google Analytics. Helps us understand how the site is used so we can improve it.</p>
              </div>
              <div className="cookie-settings-row">
                <div className="cookie-settings-row-head">
                  <span className="cookie-settings-row-title">Marketing</span>
                  <button type="button" role="switch" aria-checked={draft.marketing} className={"cookie-toggle" + (draft.marketing ? ' is-on' : '')} onClick={() => toggle('marketing')} aria-label="Marketing cookies">
                    <span className="cookie-toggle-knob" />
                  </button>
                </div>
                <p className="cookie-settings-row-desc">Google Tag Manager. Loads marketing tags. No targeted-advertising cookies are used.</p>
              </div>
            </div>
            <div className="cookie-card-actions">
              <button type="button" className="btn btn-outline btn-sm cookie-btn" onClick={rejectAll}>Reject all</button>
              <button type="button" className="btn btn-outline btn-sm cookie-btn" onClick={acceptAll}>Accept all</button>
              <button type="button" className="btn btn-dark btn-sm cookie-btn" onClick={savePrefs}>Save preferences</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}