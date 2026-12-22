import React, { useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
import Account from './components/Account.jsx';
import Pricing from './components/Pricing.jsx';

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

export default function App() {
  const [path, setPath] = useState(currentPath());

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.body.id = isAccountPath(path) ? 'account-page' : (isPricingPath(path) ? 'pricing-page' : '');
  }, [path]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'page_view', { page_path: location.pathname });
    }
  }, [path]);

  if (isAccountPath(path)) return <Account />;
  if (isPricingPath(path)) return <Pricing />;
  return <Landing />;
}
