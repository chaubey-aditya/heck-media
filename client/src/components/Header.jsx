import React, { useEffect, useRef, useState } from 'react';

export default function Header({ accountPage, pricingPage, servicesPage, innerPage, signedIn, onOpenAuth }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [comingSoonOpen, setComingSoonOpen] = useState(false);
  const linksRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setComingSoonOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const inner = innerPage || accountPage || pricingPage || servicesPage;
  const hash = (id) => (inner ? '/#' + id : '#' + id);

  return (
    <>
    <header className={'site-header' + (scrolled ? ' scrolled' : '')} id="site-header">
      <nav className="nav" aria-label="Main navigation">
        <a className="brand" href={hash('top')} aria-label="Heck Media home" onClick={closeMenu}>
          <img src="/assets/logo.jpg" alt="Heck Media logo" width="36" height="36" decoding="async" />
          <span className="brand-name">Heck Media</span>
        </a>
        <ul className={'nav-links' + (menuOpen ? ' open' : '')} id="nav-links" ref={linksRef}>
          <li><a href="/" onClick={closeMenu}>Home</a></li>
          <li>
            <a href="/services" onClick={closeMenu}>Services</a>
            <ul className="nav-sub">
              <li><a href="/pricing" onClick={closeMenu}>Pricing</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); closeMenu(); setComingSoonOpen(true); }}>Start campaign</a></li>
            </ul>
          </li>
          <li><a href="/account" onClick={closeMenu}>{signedIn ? 'My Account' : 'Account / Login'}</a></li>
          <li><a href="/about" onClick={closeMenu}>About</a></li>
          <li><a href="/contact" onClick={closeMenu}>Contact</a></li>
          <li>
            <span className="nav-group-label">Legal</span>
            <ul className="nav-sub">
              <li><a href="/privacy" onClick={closeMenu}>Privacy</a></li>
              <li><a href="/terms" onClick={closeMenu}>Terms</a></li>
              <li><a href="/refunds" onClick={closeMenu}>Refunds</a></li>
            </ul>
          </li>
        </ul>
        <div className="nav-actions">
          {inner ? (
            <>
              <a className="btn btn-outline btn-sm nav-auth-btn" href="/">Home</a>
            </>
          ) : (
            <>
              {!signedIn && (
                <>
                  <button className="btn btn-outline btn-sm nav-auth-btn" id="nav-login" type="button" onClick={() => onOpenAuth && onOpenAuth('login')}>Log in</button>
                  <button className="btn btn-dark btn-sm nav-auth-btn" id="nav-signup" type="button" onClick={() => onOpenAuth && onOpenAuth('signup')}>Sign up</button>
                </>
              )}
              {signedIn && (
                <>
                  <a className="btn btn-outline btn-sm nav-auth-btn" id="nav-account" href="/account">My Account</a>
                </>
              )}
            </>
          )}
          <a className="btn btn-outline btn-sm nav-instagram" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer" aria-label="Heck Media on Instagram (opens in a new tab)">Instagram</a>
          <button
            className="menu-toggle"
            id="menu-toggle"
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen ? 'true' : 'false'}
            aria-controls="nav-links"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>
    </header>
    {comingSoonOpen && (
      <div className="coming-soon-modal" id="coming-soon-modal" role="dialog" aria-modal="true" aria-labelledby="coming-soon-title">
        <div className="coming-soon-backdrop" onClick={() => setComingSoonOpen(false)}></div>
        <div className="coming-soon-dialog">
          <h2 id="coming-soon-title">Coming soon</h2>
          <p>We're building this for you. Our team will reach out on WhatsApp/email meanwhile.</p>
          <button className="btn btn-dark" id="coming-soon-close" type="button" onClick={() => setComingSoonOpen(false)}>Close</button>
        </div>
      </div>
    )}
    </>
  );
}
