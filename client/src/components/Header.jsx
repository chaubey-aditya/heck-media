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
        <a className="brand" href="/" aria-label="Heck Media home" onClick={closeMenu}>
          <img src="/assets/logo-144.webp" alt="Heck Media logo" width="36" height="36" decoding="async" fetchpriority="high" />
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
          <li><a href="/about" onClick={closeMenu}>About</a></li>
          <li><a href="/contact" onClick={closeMenu}>Contact</a></li>
        </ul>
        <div className="nav-actions">
          {accountPage ? (
            null
          ) : (innerPage || pricingPage || servicesPage) ? (
            <>
              {!signedIn && (
                <>
                  <a className="btn btn-outline btn-sm nav-auth-btn" id="nav-login" href="/?auth=login">Log in</a>
                  <a className="btn btn-dark btn-sm nav-auth-btn" id="nav-signup" href="/?auth=signup">Sign up</a>
                </>
              )}
              {signedIn && (
                <>
                  <a className="btn btn-outline btn-sm nav-auth-btn" id="nav-account" href="/account">My Account</a>
                </>
              )}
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
          <p className="coming-soon-title" id="coming-soon-title">Coming soon</p>
          <p>We're building this for you. Our team will reach out on WhatsApp/email meanwhile.</p>
          <button className="btn btn-dark" id="coming-soon-close" type="button" onClick={() => setComingSoonOpen(false)}>Close</button>
        </div>
      </div>
    )}
    </>
  );
}
