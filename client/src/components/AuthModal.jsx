import React, { useEffect, useRef, useState } from 'react';
import {
  ACCOUNT_URL,
  configured,
  getClient,
  getRole,
  setRole,
  SETUP_TEXT,
  supabaseKey,
  supabaseUrl,
  supportUrl
} from '../lib/supabase.js';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function GoogleIcon() {
  return (
    <span className="google-g" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="18" height="18" focusable="false">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.4 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.6 24.6c0-1.6-.1-2.8-.4-4.1H24v8.3h12.9c-.3 2.1-1.6 5.3-4.7 7.4l7.6 5.9c4.5-4.1 6.8-10.2 6.8-17.5z" />
        <path fill="#FBBC05" d="M10.4 28.7A14.7 14.7 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.8l-7.6-5.9c-2 1.4-4.8 2.4-8.2 2.4-6.3 0-11.7-3.9-13.6-9.6l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
      </svg>
    </span>
  );
}

export function SetupNote() {
  const urlOk = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl);
  const keyOk = supabaseKey.length > 40 && supabaseKey.indexOf('PASTE_') === -1 && supabaseKey.indexOf('YOUR_') === -1;
  if (configured) return null;
  const checklist = [
    { ok: urlOk, label: 'Supabase URL', hint: urlOk ? '' : 'VITE_SUPABASE_URL' },
    { ok: keyOk, label: 'Anon public key', hint: keyOk ? '' : 'VITE_SUPABASE_PUBLISHABLE_KEY' },
    { ok: false, label: 'Tables + RLS:', hint: 'run schema.sql once in the Supabase SQL editor' },
    { ok: false, label: 'Google provider:', hint: 'turn it on in Supabase → Authentication → Providers' }
  ];
  return (
    <div className="auth-setup" id="auth-setup-note">
      <p className="auth-setup-title">Login setup in progress</p>
      <p>Google login is not connected yet. Connect via Instagram DM meanwhile — we reply there.</p>
      <ul className="auth-check">
        {checklist.map((c, i) => (
          <li key={i}>
            <span className={'check-mark ' + (c.ok ? 'ok' : 'missing')} aria-hidden="true">{c.ok ? '\u2713' : '\u2717'}</span>
            <span>{c.label}{c.hint ? ' ' : ''}{c.hint && <code>{c.hint}</code>}</span>
          </li>
        ))}
      </ul>
      <a className="btn btn-dark btn-sm" href={supportUrl || 'https://ig.me/m/heck_media'} target="_blank" rel="noopener noreferrer">DM @heck_media</a>
    </div>
  );
}

export function RoleChoices({ role, onChange, prefix }) {
  return (
    <div className="role-choices" id={prefix ? prefix + 'role-choices' : 'role-choices'} role="group" aria-label="Choose your account type">
      <button className="role-btn" type="button" data-role="influencer" aria-pressed={role === 'influencer' ? 'true' : 'false'} onClick={() => onChange(setRole('influencer'))}>
        <span className="role-name">Creator</span>
        <span className="role-desc">For creators. Brand deals and clear terms.</span>
      </button>
      <button className="role-btn" type="button" data-role="business" aria-pressed={role === 'business' ? 'true' : 'false'} onClick={() => onChange(setRole('business'))}>
        <span className="role-name">Business</span>
        <span className="role-desc">For brands. Packages and campaign reports.</span>
      </button>
    </div>
  );
}

export default function AuthModal({ open, mode, onClose, initialMessage, initialError }) {
  const [role, setRoleState] = useState(getRole());
  const [status, setStatus] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);

  const setMessage = (text, isError) => {
    setStatus(text || '');
    setStatusError(!!isError);
  };

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    document.body.classList.add('auth-open');
    setRoleState(getRole());
    setMessage(initialMessage || '', initialError);
    setBusy(false);
    setAgeConfirmed(false);
    const t = setTimeout(() => { if (closeRef.current) closeRef.current.focus(); }, 0);
    return () => {
      clearTimeout(t);
      document.body.classList.remove('auth-open');
      const prev = lastFocus.current;
      if (prev && prev.focus) { try { prev.focus(); } catch (e) { /* element gone */ } }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const nodes = dialogRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      const list = Array.prototype.filter.call(nodes, (node) => !node.disabled && node.offsetParent !== null);
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const startGoogle = () => {
    if (mode === 'signup' && !ageConfirmed) {
      setMessage('Please confirm you are 18 years or older to create an account.', true);
      return;
    }
    setRole(getRole());
    setMessage('');
    if (!configured) {
      setMessage(SETUP_TEXT + ' Google login needs the Supabase URL, anon key and Google provider first.', true);
      return;
    }
    setBusy(true);
    setMessage('Opening Google\u2026');
    getClient().then((client) => client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: ACCOUNT_URL,
        queryParams: { prompt: 'select_account' }
      }
    })).then((res) => {
      if (res && res.error) throw res.error;
    }).catch((err) => {
      setBusy(false);
      setMessage('Google login could not start: ' + (err && err.message ? err.message : 'unknown error'), true);
    });
  };

  const sendEmail = () => {
    if (mode === 'signup' && !ageConfirmed) {
      setMessage('Please confirm you are 18 years or older to create an account.', true);
      return;
    }
    const value = String(email || '').trim();
    setMessage('');
    if (!emailRe.test(value)) {
      setMessage('Enter a valid email address.', true);
      return;
    }
    if (!configured) {
      setMessage(SETUP_TEXT, true);
      return;
    }
    setBusy(true);
    setMessage('Sending link\u2026');
    getClient().then((client) => client.auth.signInWithOtp({
      email: value,
      options: { emailRedirectTo: ACCOUNT_URL }
    })).then((res) => {
      if (res && res.error) throw res.error;
      setMessage('Check your email for a one-time sign-in link. If nothing arrives, email sign-in is off — use Google or DM us.');
    }).catch((err) => {
      setMessage('Email link could not be sent: ' + (err && err.message ? err.message : 'unknown error'), true);
    }).then(() => setBusy(false));
  };

  if (!open) return null;

  return (
    <div className="auth-modal" id="auth-modal">
      <div className="auth-backdrop" data-auth-close="true" onClick={onClose}></div>
      <div className="auth-dialog" id="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title" aria-describedby="auth-sub" ref={dialogRef}>
        <button className="auth-close" id="auth-close" type="button" aria-label="Close login window" onClick={onClose} ref={closeRef}>×</button>

        <p className="eyebrow"><span className="dot" aria-hidden="true"></span><span id="auth-mode-label">{mode === 'signup' ? 'Sign up' : 'Log in'}</span></p>
        <p id="auth-title">{mode === 'signup' ? 'Create your account' : 'Log in to Heck Media'}</p>
        <p className="auth-sub" id="auth-sub">
          {mode === 'signup'
            ? 'Pick your account type first. We make your profile from your Google account.'
            : 'Pick your account type first, then continue with Google.'}
        </p>

        <SetupNote />

        {mode === 'signup' && <RoleChoices role={role} onChange={setRoleState} />}

        <p className="micro-note auth-micro">By continuing you agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</p>

        {mode === 'signup' && (
          <label className="micro-note auth-micro" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginTop: '0.4rem' }}>
            <input type="checkbox" checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} required aria-required="true" />
            <span>I confirm I am 18 years or older and agree to the Terms and Privacy Policy.</span>
          </label>
        )}

        <button className="btn auth-google" id="auth-google" type="button" onClick={startGoogle} disabled={busy}>
          <GoogleIcon />
          Continue with Google
        </button>
        <p className="micro-note auth-micro">Google is the main sign-in. This site never collects a password.</p>

        <div className="auth-email">
          <label htmlFor="auth-email">Email fallback</label>
          <div className="auth-email-row">
            <input
              id="auth-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              maxLength={120}
              aria-describedby="auth-email-note"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button className="btn btn-outline" id="auth-email-btn" type="button" onClick={sendEmail} disabled={busy}>Email me a link</button>
          </div>
          <p className="micro-note" id="auth-email-note">No password. If email sign-in is turned on, we send a one-time link.</p>
        </div>

        <p className={'auth-status' + (statusError ? ' is-error' : '')} id="auth-status" role="status" aria-live="polite">{status}</p>
      </div>
    </div>
  );
}
