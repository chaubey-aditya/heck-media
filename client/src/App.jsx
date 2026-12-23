import React, { useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
import Account from './components/Account.jsx';
import Pricing from './components/Pricing.jsx';
import Services from './components/Services.jsx';

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

/* Both /account and the old /account.html are the account page. */
function isAccountPath(path) {
  return path === '/account' || path === '/account.html';
}

/* Both /pricing and /pricing.html are the pricing page. */
function isPricingPath(path) {
  return path === '/pricing' || path === '/pricing.html';
}

/* Both /services and /services.html are the services page. */
function isServicesPath(path) {
  return path === '/services' || path === '/services.html';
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
    document.body.id = isAccountPath(path) ? 'account-page' : (isPricingPath(path) ? 'pricing-page' : (isServicesPath(path) ? 'services-page' : ''));
  }, [path]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'page_view', { page_path: location.pathname });
    }
  }, [path]);

  if (isAccountPath(path)) return <Account />;
  if (isPricingPath(path)) return <Pricing />;
  if (isServicesPath(path)) return <Services />;
  return <Landing />;
}
