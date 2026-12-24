import React, { Suspense, lazy, useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
const Account = lazy(() => import('./components/Account.jsx'));
const NotFound = lazy(() => import('./components/NotFound.jsx'));
const Pricing = lazy(() => import('./components/Pricing.jsx'));
const Services = lazy(() => import('./components/Services.jsx'));
const Privacy = lazy(() => import('./components/Privacy.jsx'));
const Terms = lazy(() => import('./components/Terms.jsx'));
const Refunds = lazy(() => import('./components/Refunds.jsx'));
const CookiePolicy = lazy(() => import('./components/CookiePolicy.jsx'));
const About = lazy(() => import('./components/About.jsx'));
const Contact = lazy(() => import('./components/Contact.jsx'));
import CookieBanner from './components/CookieBanner.jsx';
import { applySeo } from './lib/seo.js';

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

function isAccountPath(path) {
  return path === '/account' || path === '/account.html';
}
function isPricingPath(path) {
  return path === '/pricing' || path === '/pricing.html';
}
function isServicesPath(path) {
  return path === '/services' || path === '/services.html';
}
function isPrivacyPath(path) {
  return path === '/privacy' || path === '/privacy.html';
}
function isTermsPath(path) {
  return path === '/terms' || path === '/terms.html';
}
function isRefundsPath(path) {
  return path === '/refunds' || path === '/refunds.html';
}
function isCookiePolicyPath(path) {
  return path === '/cookie-policy' || path === '/cookie-policy.html';
}
function isAboutPath(path) {
  return path === '/about' || path === '/about.html';
}
function isContactPath(path) {
  return path === '/contact' || path === '/contact.html';
}

export default function App() {
  const [path, setPath] = useState(currentPath());

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  useEffect(() => {
    applySeo(path);
  }, [path]);

  useEffect(() => {
    document.body.id = isAccountPath(path) ? 'account-page' : (isPricingPath(path) ? 'pricing-page' : (isServicesPath(path) ? 'services-page' : ''));
  }, [path]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'page_view', { page_path: location.pathname });
    }
  }, [path]);

  let page = <Landing />;
  if (isAccountPath(path)) page = <Account />;
  else if (isPricingPath(path)) page = <Pricing />;
  else if (isServicesPath(path)) page = <Services />;
  else if (isPrivacyPath(path)) page = <Privacy />;
  else if (isTermsPath(path)) page = <Terms />;
  else if (isRefundsPath(path)) page = <Refunds />;
  else if (isCookiePolicyPath(path)) page = <CookiePolicy />;
  else if (isAboutPath(path)) page = <About />;
  else if (isContactPath(path)) page = <Contact />;
  else if (path !== '/' && path !== '') page = <NotFound />;

  return (
    <>
      <Suspense fallback={
        <div className="page-skeleton" aria-busy="true" aria-live="polite">
          <div className="skeleton-bar skeleton-bar--lg" aria-hidden="true"></div>
          <div className="skeleton-card" aria-hidden="true">
            <div className="skeleton-bar" aria-hidden="true"></div>
            <div className="skeleton-bar skeleton-bar--sm" aria-hidden="true"></div>
            <div className="skeleton-bar" aria-hidden="true"></div>
          </div>
          <span className="sr-only">Loading…</span>
        </div>
      }>
        {page}
      </Suspense>
      <CookieBanner />
    </>
  );
}