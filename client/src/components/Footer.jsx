import React from 'react';

export default function Footer() {
  const openCookieSettings = () => {
    try { window.dispatchEvent(new CustomEvent('heck-cookie-settings')); } catch (e) { /* ignore */ }
  };
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/assets/logo.jpg" alt="Heck Media logo" width="32" height="32" loading="lazy" decoding="async" />
          <div>
            <p className="footer-name">Heck Media</p>
            <p className="footer-tagline">AI Creative Influencer Management Agency</p>
            <p className="footer-tag">Regional influencers. Transparent deals.</p>
          </div>
        </div>
        <div className="footer-contact">
          <a className="footer-link" href="mailto:adi.personal.works27@gmail.com">adi.personal.works27@gmail.com</a>
          <a className="footer-link" href="tel:+917827813368">7827813368</a>
          <a className="footer-link" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">Instagram · @heck_media</a>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/refunds">Refunds</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/pricing">Pricing</a>
          <button type="button" className="footer-link-btn" onClick={openCookieSettings}>Cookie settings</button>
        </nav>
        <p className="footer-copy">© 2026 Heck Media</p>
      </div>
    </footer>
  );
}