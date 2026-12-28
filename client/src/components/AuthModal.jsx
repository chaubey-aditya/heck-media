import React, { useEffect, useRef, useState } from 'react';
import GoogleSignInButton from './GoogleSignInButton.jsx';
import {
  ACCOUNT_URL,
  configured,
  getClient,
  getRole,
  setRole,
  SETUP_TEXT,
  supportUrl
} from '../lib/supabase.js';

const strictEmailRe = /^(?=.{1,254}$)(?=.{1,64}@)[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export const emailRe = strictEmailRe;

function passwordOk(p) {
  const s = String(p || '');
  return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
}

function mapError(err) {
  const status = err && (err.status || err.statusCode);
  const msg = String((err && err.message) || '').toLowerCase();
  if (status === 429 || msg.includes('rate limit') || msg.includes('too many')) {
    return 'Too many attempts. Please wait a few minutes and try again.';
  }
  if (msg.includes('invalid login') || msg.includes('invalid credentials') || msg.includes('invalid email or password')) {
    return 'Email or password is incorrect.';
  }
  if (msg.includes('invalid email') || msg.includes('email address') || msg.includes('unable to validate email') || msg.includes('validation')) {
    return 'Enter a valid email address.';
  }
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('failed to fetch')) {
    return 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}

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
  if (configured) return null;
  return (
    <div className="auth-setup" id="auth-setup-note">
      <p className="auth-setup-title">Login is temporarily unavailable</p>
      <p>Login is temporarily unavailable. Please DM @heckmedia.in on Instagram meanwhile.</p>
      <a className="btn btn-dark btn-sm" href={supportUrl || 'https://ig.me/m/heckmedia.in'} target="_blank" rel="noopener noreferrer">DM @heckmedia.in</a>
    </div>
  );
}

export function RoleChoices({ role, onChange, prefix }) {
  return (
    <div className="role-choices" id={prefix ? prefix + 'role-choices' : 'role-choices'} role="group" aria-label="Choose your account type">
      <button className="role-btn" type="button" data-role="influencer" aria-pressed={role === 'influencer' ? 'true' : 'false'} onClick={() => onChange(setRole('influencer'))}>
        <span className="role-name">Influencer</span>
        <span className="role-desc">For creators. Brand deals and clear terms.</span>
      </button>
      <button className="role-btn" type="button" data-role="business" aria-pressed={role === 'business' ? 'true' : 'false'} onClick={() => onChange(setRole('business'))}>
        <span className="role-name">Business</span>
        <span className="role-desc">For brands. Packages and campaign reports.</span>
      </button>
    </div>
  );
}

export default function AuthModal({ open, mode, onClose, onSwitchMode, initialMessage, initialError }) {
  const [role, setRoleState] = useState(mode === 'signup' ? null : getRole());
  const [status, setStatus] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleRole, setGoogleRole] = useState(null);
  const [googleAge, setGoogleAge] = useState(false);
  const [googlePrivacy, setGooglePrivacy] = useState(false);
  const [googleTerms, setGoogleTerms] = useState(false);
  const [googleModalError, setGoogleModalError] = useState('');
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const googleCredentialRef = useRef(null);

  const setMessage = (text, isError) => {
    setStatus(text || '');
    setStatusError(!!isError);
  };

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    document.body.classList.add('auth-open');
    setRoleState(mode === 'signup' ? null : getRole());
    setMessage(initialMessage || '', initialError);
    setBusy(false);
    setAgeConfirmed(false);
    setPrivacyAgreed(false);
    setTermsAgreed(false);
    setEmail('');
    setPassword('');
    setName('');
    setShowPassword(false);
    setGoogleModalOpen(false);
    setGoogleRole(null);
    setGoogleAge(false);
    setGoogleModalError('');
    googleCredentialRef.current = null;
    const t = setTimeout(() => { if (closeRef.current) closeRef.current.focus(); }, 0);
    return () => {
      clearTimeout(t);
      document.body.classList.remove('auth-open');
      const prev = lastFocus.current;
      if (prev && prev.focus) { try { prev.focus(); } catch (e) { /* element gone */ } }
    };
  }, [open, mode, initialMessage, initialError]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (googleModalOpen) { setGoogleModalOpen(false); googleCredentialRef.current = null; return; }
        onClose();
        return;
      }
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
  }, [open, onClose, googleModalOpen]);

  const startGoogleOAuth = () => {
    if (!configured) {
      setMessage(SETUP_TEXT, true);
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
      setMessage(mapError(err), true);
    });
  };

  const handleGoogleCredentialLogin = (credential, rawNonce) => {
    if (busy) return;
    setBusy(true);
    setMessage('Opening Google\u2026');
    getClient().then((client) => client.auth.signInWithIdToken({
      provider: 'google',
      token: credential,
      nonce: rawNonce
    })).then((res) => {
      if (res && res.error) throw res.error;
      window.location.assign(ACCOUNT_URL);
    }).catch((err) => {
      setBusy(false);
      setMessage(mapError(err), true);
    });
  };

  const handleGoogleCredentialSignup = (credential, rawNonce) => {
    if (busy) return;
    googleCredentialRef.current = { credential: credential, nonce: rawNonce };
    openGoogleModal();
  };

  const openGoogleModal = () => {
    if (!ageConfirmed && mode === 'signup') {
      // overlay will handle 18+; still open
    }
    setGoogleModalError('');
    setGoogleRole(role);
    setGoogleAge(ageConfirmed);
    setGooglePrivacy(false);
    setGoogleTerms(false);
    setGoogleModalOpen(true);
  };

  const continueGoogleSignup = () => {
    if (!googleRole) {
      setGoogleModalError('Please choose Influencer or Business.');
      return;
    }
    if (!googleAge) {
      setGoogleModalError('You must be 18 or older to create an account.');
      return;
    }
    if (!googlePrivacy || !googleTerms) {
      setGoogleModalError('Please agree to the Privacy Policy and Terms of Service to continue.');
      return;
    }
    setRoleState(googleRole);
    setRole(googleRole);
    try {
      window.localStorage.setItem('heck-account-role', googleRole);
      window.sessionStorage.setItem('heck-pending-role', googleRole);
      window.sessionStorage.setItem('heck-age-confirmed', 'true');
    } catch (e) { /* ignore */ }
    setGoogleModalOpen(false);
    const stored = googleCredentialRef.current;
    googleCredentialRef.current = null;
    if (!stored) {
      startGoogleOAuth();
      return;
    }
    setBusy(true);
    setMessage('Opening Google\u2026');
    getClient().then((client) => client.auth.signInWithIdToken({
      provider: 'google',
      token: stored.credential,
      nonce: stored.nonce
    })).then((res) => {
      if (res && res.error) throw res.error;
      window.location.assign(ACCOUNT_URL);
    }).catch((err) => {
      setBusy(false);
      setMessage(mapError(err), true);
    });
  };

  const handleGoogleClick = () => {
    if (mode === 'signup') {
      openGoogleModal();
    } else {
      setRole(getRole());
      setMessage('');
      startGoogleOAuth();
    }
  };

  const submitSignup = (e) => {
    e.preventDefault();
    if (busy) return;
    setMessage('');
    if (!role) {
      setMessage('Please choose whether you are signing up as an Influencer or a Business.', true);
      return;
    }
    if (!ageConfirmed) {
      setMessage('You must be 18 or older to create an account.', true);
      return;
    }
    if (!privacyAgreed || !termsAgreed) {
      setMessage('Please agree to the Privacy Policy and Terms of Service to continue.', true);
      return;
    }
    const nameVal = String(name || '').trim();
    if (!nameVal) {
      setMessage('Please enter your full name.', true);
      return;
    }
    const emailVal = String(email || '').trim();
    if (!strictEmailRe.test(emailVal)) {
      setMessage('Enter a valid email address.', true);
      return;
    }
    if (!passwordOk(password)) {
      setMessage('Password must be at least 8 characters with at least one letter and one number.', true);
      return;
    }
    if (!configured) {
      setMessage(SETUP_TEXT, true);
      return;
    }
    setBusy(true);
    setMessage('Creating account\u2026');
    getClient().then((client) => client.auth.signUp({
      email: emailVal,
      password: password,
      options: {
        emailRedirectTo: ACCOUNT_URL,
        data: { full_name: nameVal, heck_role: role, age_confirmed_18_plus: true }
      }
    })).then((res) => {
      if (res && res.error) throw res.error;
      setRole(role);
      try {
        window.localStorage.setItem('heck-account-role', role);
        window.sessionStorage.setItem('heck-pending-role', role);
        window.sessionStorage.setItem('heck-age-confirmed', 'true');
      } catch (e) { /* ignore */ }
      const session = res && res.data ? res.data.session : null;
      if (session) {
        window.location.assign(ACCOUNT_URL);
        return;
      }
      setMessage('Account created. Please log in.');
    }).catch((err) => {
      const m = String((err && err.message) || '').toLowerCase();
      if (m.includes('already registered') || m.includes('already exists') || m.includes('user already') || m.includes('already been registered')) {
        setMessage('Account created. Please log in.');
      } else {
        setMessage(mapError(err), true);
      }
    }).then(() => setBusy(false));
  };

  const submitLogin = (e) => {
    e.preventDefault();
    if (busy) return;
    setMessage('');
    const emailVal = String(email || '').trim();
    if (!strictEmailRe.test(emailVal)) {
      setMessage('Enter a valid email address.', true);
      return;
    }
    if (!password) {
      setMessage('Please enter your password.', true);
      return;
    }
    if (!configured) {
      setMessage(SETUP_TEXT, true);
      return;
    }
    setBusy(true);
    setMessage('Logging in\u2026');
    getClient().then((client) => client.auth.signInWithPassword({
      email: emailVal,
      password: password
    })).then((res) => {
      if (res && res.error) throw res.error;
      window.location.assign(ACCOUNT_URL);
    }).catch((err) => {
      setMessage(mapError(err), true);
    }).then(() => setBusy(false));
  };

  const forgotPassword = () => {
    if (busy) return;
    const emailVal = String(email || '').trim();
    if (!strictEmailRe.test(emailVal)) {
      setMessage('Enter a valid email address.', true);
      return;
    }
    if (!configured) {
      setMessage(SETUP_TEXT, true);
      return;
    }
    setBusy(true);
    getClient().then((client) => client.auth.resetPasswordForEmail(emailVal, {
      redirectTo: ACCOUNT_URL
    })).then(() => {
      setMessage('If an account exists for this email, a password reset link is on its way.');
    }).catch(() => {
      setMessage('If an account exists for this email, a password reset link is on its way.');
    }).then(() => setBusy(false));
  };

  if (!open) return null;

  return (
    <>
      <div className="auth-modal" id="auth-modal">
        <div className="auth-backdrop" data-auth-close="true" onClick={onClose}></div>
        <div className="auth-dialog" id="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title" aria-describedby="auth-sub" ref={dialogRef}>
          <button className="auth-close" id="auth-close" type="button" aria-label="Close login window" onClick={onClose} ref={closeRef}>&times;</button>

          <p className="eyebrow"><span className="dot" aria-hidden="true"></span><span id="auth-mode-label">{mode === 'signup' ? 'Sign up' : 'Log in'}</span></p>
          <p id="auth-title">{mode === 'signup' ? 'Create account' : 'Log in'}</p>
          <p className="auth-sub" id="auth-sub">
            {mode === 'signup'
              ? 'Create your Heck Media account.'
              : 'Log in to your Heck Media account.'}
          </p>

          <SetupNote />

          <GoogleSignInButton
            mode={mode}
            busy={busy}
            fallbackHandler={handleGoogleClick}
            onCredential={mode === 'signup' ? handleGoogleCredentialSignup : handleGoogleCredentialLogin}
          />

          <p className="auth-or" aria-hidden="true">or</p>

          {mode === 'signup' ? (
            <form className="auth-form" onSubmit={submitSignup} noValidate>
              <div className="field">
                <span className="field-label">I am signing up as <span className="req" aria-hidden="true">*</span></span>
                <RoleChoices role={role} onChange={setRoleState} prefix="signup-" />
              </div>
              <div className="field">
                <label htmlFor="auth-name">Full name <span className="req" aria-hidden="true">*</span></label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="field">
                <label htmlFor="auth-email">Email <span className="req" aria-hidden="true">*</span></label>
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="field">
                <label htmlFor="auth-password">Password <span className="req" aria-hidden="true">*</span></label>
                <div className="auth-password-row">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={busy}
                  />
                  <button type="button" className="auth-toggle" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  disabled={busy}
                />
                <span>I am 18 years or older</span>
              </label>
              <div className="consent-checklist">
                <label className="auth-checkbox">
                  <input
                    type="checkbox"
                    checked={privacyAgreed}
                    onChange={(e) => setPrivacyAgreed(e.target.checked)}
                    aria-label="I agree to the Privacy Policy"
                    required
                    aria-required="true"
                    disabled={busy}
                  />
                  <span>I agree to the <a href="/privacy" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Privacy Policy</a></span>
                </label>
                <label className="auth-checkbox">
                  <input
                    type="checkbox"
                    checked={termsAgreed}
                    onChange={(e) => setTermsAgreed(e.target.checked)}
                    aria-label="I agree to the Terms of Service"
                    required
                    aria-required="true"
                    disabled={busy}
                  />
                  <span>I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Terms of Service</a></span>
                </label>
              </div>
              <button className="btn btn-dark" id="auth-submit" type="submit" disabled={busy}>
                {busy ? 'Please wait\u2026' : 'Sign up'}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={submitLogin} noValidate>
              <div className="field">
                <label htmlFor="auth-email">Email <span className="req" aria-hidden="true">*</span></label>
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="field">
                <label htmlFor="auth-password">Password <span className="req" aria-hidden="true">*</span></label>
                <div className="auth-password-row">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={busy}
                  />
                  <button type="button" className="auth-toggle" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <button className="btn btn-dark" id="auth-submit" type="submit" disabled={busy}>
                {busy ? 'Please wait\u2026' : 'Log in'}
              </button>
              <button type="button" className="auth-link-btn" onClick={forgotPassword} disabled={busy}>
                Forgot password?
              </button>
            </form>
          )}

          <p className="auth-switch">
            {mode === 'signup'
              ? (<>Already have an account? <button type="button" className="auth-link-btn" onClick={() => onSwitchMode && onSwitchMode('login')}>Log in</button></>)
              : (<>New here? <button type="button" className="auth-link-btn" onClick={() => onSwitchMode && onSwitchMode('signup')}>Sign up</button></>)}
          </p>

          <p className="micro-note auth-micro">By continuing you agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</p>

          <p className={'auth-status' + (statusError ? ' is-error' : '')} id="auth-status" role="status" aria-live="polite">{status}</p>
        </div>
      </div>

      {googleModalOpen && (
        <div className="auth-google-modal" id="auth-google-role-modal" role="dialog" aria-modal="true" aria-labelledby="google-role-title">
          <div className="auth-google-backdrop" onClick={() => { setGoogleModalOpen(false); googleCredentialRef.current = null; }}></div>
          <div className="auth-google-dialog">
            <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Sign up with Google</p>
            <p id="google-role-title">Choose your account type</p>
            <p className="auth-sub">Required before continuing with Google.</p>
            <RoleChoices role={googleRole} onChange={setGoogleRole} prefix="google-" />
            <label className="auth-checkbox">
              <input type="checkbox" checked={googleAge} onChange={(e) => setGoogleAge(e.target.checked)} />
              <span>I am 18 years or older</span>
            </label>
            <div className="consent-checklist">
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={googlePrivacy}
                  onChange={(e) => setGooglePrivacy(e.target.checked)}
                  aria-label="I agree to the Privacy Policy"
                  required
                  aria-required="true"
                />
                <span>I agree to the <a href="/privacy" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Privacy Policy</a></span>
              </label>
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={googleTerms}
                  onChange={(e) => setGoogleTerms(e.target.checked)}
                  aria-label="I agree to the Terms of Service"
                  required
                  aria-required="true"
                />
                <span>I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Terms of Service</a></span>
              </label>
            </div>
            {googleModalError && <p className="auth-status is-error" role="alert">{googleModalError}</p>}
            <div className="auth-google-actions">
              <button type="button" className="btn btn-outline" onClick={() => { setGoogleModalOpen(false); googleCredentialRef.current = null; }}>Cancel</button>
              <button type="button" className="btn btn-dark" onClick={continueGoogleSignup} disabled={busy}>Continue</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}