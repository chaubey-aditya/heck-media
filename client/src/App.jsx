import React, { useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
import Account from './components/Account.jsx';

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

/* Both /account and the old /account.html are the account page. */
function isAccountPath(path) {
  return path === '/account' || path === '/account.html';
}

export default function App() {
  const [path, setPath] = useState(currentPath());

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.body.id = isAccountPath(path) ? 'account-page' : '';
  }, [path]);

  if (isAccountPath(path)) return <Account />;
  return <Landing />;
}
