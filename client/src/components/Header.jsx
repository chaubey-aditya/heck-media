import React, { useEffect, useRef, useState } from 'react';

export default function Header({ accountPage, pricingPage, signedIn, onOpenAuth }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const linksRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const innerPage = accountPage || pricingPage;
  const hash = (id) => (innerPage ? '/#' + id : '#' + id);

  return (
    <header className={'site-header' + (scrolled ? ' scrolled' : '')} id="site-header">
      <nav className="nav" aria-label="Main navigation">
        <a className="brand" href={hash('top')} aria-label="Heck Media home" onClick={closeMenu}>
          <img src="/assets/logo.jpg" alt="Heck Media HM monogram" width="36" height="36" decoding="async" />
          <span className="brand-name">Heck Media</span>
        </a>
        <ul className={'nav-links' + (menuOpen ? ' open' : '')} id="nav-links" ref={linksRef}>
          <li><a href={hash('creators')} onClick={closeMenu}>Creators</a></li>
          <li><a href={hash('brands')} onClick={closeMenu}>Brands</a></li>
          <li><a href={hash('pricing')} onClick={closeMenu}>Pricing</a></li>
          {!accountPage && <li><a href="#proof" onClick={closeMenu}>Proof</a></li>}
          <li><a href={hash('faq')} onClick={closeMenu}>FAQ</a></li>
        </ul>
        <div className="nav-actions">
          {innerPage ? (
            <>
              <a className="btn btn-outline btn-sm nav-auth-btn" href="/">Home</a>
              {accountPage && (
                <a className="btn btn-outline btn-sm nav-auth-btn" id="nav-pricing" href="/pricing">Pricing</a>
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
                  <a className="btn btn-outline btn-sm nav-auth-btn" id="nav-pricing" href="/pricing">Pricing</a>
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
  );
}
