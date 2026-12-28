import React from 'react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-col footer-brand">
          <a href="/" aria-label="Heck Media home" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem', textDecoration: 'none', color: 'inherit' }}>
            <img src="/assets/logo-144.webp" alt="Heck Media logo" width="32" height="32" loading="lazy" decoding="async" />
            <p className="footer-name">Heck Media</p>
          </a>
          <div>
            <p className="footer-tagline">AI-Powered Creative Influencer Management Agency</p>
            <p className="footer-tag">Regional creators. Transparent deals.</p>
          </div>
        </div>
        <div className="footer-col footer-contact">
          <a className="footer-link" href="mailto:adi.personal.works27@gmail.com">adi.personal.works27@gmail.com</a>
          <a className="footer-link" href="tel:+917827813368">+91 7827813368</a>
          <a className="footer-link" href="https://instagram.com/heckmedia.in" target="_blank" rel="noopener noreferrer">Instagram · @heckmedia.in</a>
        </div>
        <nav className="footer-col footer-links" aria-label="Legal">
          <p className="footer-heading">Legal</p>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/refunds">Refunds</a>
        </nav>
        <nav className="footer-col footer-links" aria-label="Company">
          <p className="footer-heading">Company</p>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/cookie-policy">Cookie Policy</a>
          <button type="button" className="footer-link-btn" onClick={() => window.dispatchEvent(new Event('heck-cookie-settings'))}>Cookie Settings</button>
        </nav>
        <p className="footer-copy">© 2026 Heck Media</p>
      </div>
    </footer>
  );
}
