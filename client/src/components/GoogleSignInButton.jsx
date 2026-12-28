import React, { useEffect, useRef, useState } from 'react';
import { GoogleIcon } from './AuthModal.jsx';

const GIS_SRC = 'https://accounts.google.com/gsi/client';

const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

let scriptPromise = null;

function loadGisScript(timeoutMs) {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.google && window.google.accounts && window.google.accounts.id) {
    return Promise.resolve();
  }
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="' + GIS_SRC + '"]');
    if (!existing) {
      const s = document.createElement('script');
      s.src = GIS_SRC;
      s.async = true;
      s.defer = true;
      s.onload = function () { /* wait for global */ };
      s.onerror = function () { reject(new Error('gis load failed')); };
      document.head.appendChild(s);
    }
    const start = Date.now();
    const timer = setInterval(function () {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        reject(new Error('gis timeout'));
      }
    }, 50);
  });
  return scriptPromise;
}

async function generateNoncePair() {
  let raw = '';
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      raw = crypto.randomUUID();
    } else {
      const arr = new Uint8Array(16);
      (crypto || window.crypto).getRandomValues(arr);
      raw = Array.from(arr).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
  } catch (e) {
    const arr = new Uint8Array(16);
    (crypto || window.crypto).getRandomValues(arr);
    raw = Array.from(arr).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  const buf = new TextEncoder().encode(raw);
  const hashBuf = await crypto.subtle.digest('SHA-256', buf);
  const hashed = Array.from(new Uint8Array(hashBuf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  return { raw: raw, hashed: hashed };
}

export default function GoogleSignInButton(props) {
  const mode = props.mode === 'signup' ? 'signup' : 'login';
  const busy = !!props.busy;
  const fallbackHandler = props.fallbackHandler;
  const onCredential = props.onCredential;
  const fallbackLabel = mode === 'signup' ? 'Sign up with Google' : 'Continue with Google';

  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const busyRef = useRef(busy);
  const [scriptState, setScriptState] = useState(clientId ? 'loading' : 'none');
  const [pair, setPair] = useState(null);

  useEffect(function () { onCredentialRef.current = onCredential; }, [onCredential]);
  useEffect(function () { busyRef.current = busy; }, [busy]);

  // Load GIS script when client id present.
  useEffect(function () {
    if (!clientId) {
      setScriptState('none');
      return;
    }
    let cancelled = false;
    setScriptState('loading');
    loadGisScript(8000).then(function () {
      if (!cancelled) setScriptState('ready');
    }).catch(function () {
      if (!cancelled) setScriptState('failed');
    });
    return function () { cancelled = true; };
  }, []);

  // Regenerate nonce when not busy (mount and after each attempt).
  useEffect(function () {
    if (!clientId) return;
    if (busy) return;
    let cancelled = false;
    generateNoncePair().then(function (p) {
      if (!cancelled) setPair(p);
    }).catch(function () {
      if (!cancelled) setScriptState('failed');
    });
    return function () { cancelled = true; };
  }, [clientId, busy]);

  // Initialise + render official button.
  useEffect(function () {
    if (!clientId) return;
    if (scriptState !== 'ready') return;
    if (!pair) return;
    const container = containerRef.current;
    if (!container) return;
    if (!window.google || !window.google.accounts || !window.google.accounts.id) {
      setScriptState('failed');
      return;
    }
    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: function (response) {
          if (busyRef.current) return;
          const cred = response && response.credential;
          if (!cred) return;
          const cb = onCredentialRef.current;
          if (typeof cb === 'function') cb(cred, pair.raw);
        },
        nonce: pair.hashed,
        use_fedcm_for_prompt: true
      });
      container.innerHTML = '';
      const width = Math.min((container.clientWidth || 300), 400) || 300;
      window.google.accounts.id.renderButton(container, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: mode === 'signup' ? 'signup_with' : 'continue_with',
        width: width,
        locale: 'en'
      });
    } catch (e) {
      setScriptState('failed');
    }
  }, [clientId, scriptState, pair, mode]);

  const useFallback = !clientId || scriptState === 'failed' || scriptState === 'loading' || scriptState === 'none' || !pair;

  // While loading with client id, still show fallback to avoid blank.
  if (useFallback) {
    return (
      <button
        className="btn auth-google"
        id="auth-google"
        type="button"
        onClick={fallbackHandler}
        disabled={busy}
      >
        <GoogleIcon />
        {fallbackLabel}
      </button>
    );
  }

  return (
    <div
      className={'google-gis-container' + (busy ? ' is-busy' : '')}
      ref={containerRef}
      aria-busy={busy ? 'true' : 'false'}
    />
  );
}