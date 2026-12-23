import React, { useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
import Account from './components/Account.jsx';
import Pricing from './components/Pricing.jsx';
import Services from './components/Services.jsx';
import Privacy from './components/Privacy.jsx';
import Terms from './components/Terms.jsx';
import Refunds from './components/Refunds.jsx';
import CookiePolicy from './components/CookiePolicy.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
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

  return (
    <>
      {page}
      <CookieBanner />
    </>
  );
}