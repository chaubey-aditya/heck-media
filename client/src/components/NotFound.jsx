import React from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header innerPage={true} />
      <main id="main">
        <section className="section not-found-page" id="not-found" aria-labelledby="not-found-title">
          <div className="container narrow">
            <p className="eyebrow"><span className="dot" aria-hidden="true"></span>404</p>
            <h1 id="not-found-title">404 — Page not found</h1>
            <p className="not-found-line">The page you are looking for does not exist or has moved.</p>
            <div className="account-actions">
              <a className="btn btn-dark" href="/">Back to home</a>
              <a className="btn btn-outline" href="/services">View services</a>
              <a className="btn btn-outline" href="/pricing">View pricing</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}