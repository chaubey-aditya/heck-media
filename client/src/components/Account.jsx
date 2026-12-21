import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './Header.jsx';
import ChatBot from './ChatBot.jsx';
import { GoogleIcon, RoleChoices, SetupNote } from './AuthModal.jsx';
import { useReveal } from '../lib/useReveal.js';
import {
  ACCOUNT_URL,
  cleanText,
  configured,
  getClient,
  getRole,
  handleRe,
  parseHandle,
  setRole,
  SETUP_TEXT,
  SUCCESS_TEXT,
  TABLES,
  urlAuthError
} from '../lib/supabase.js';

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return d.toDateString();
  }
}

function hasSubmittedProfile(profile, role) {
  if (!profile) return false;
  if (!cleanText(profile.instagram_handle, 40)) return false;
  const kind = role === 'business' ? cleanText(profile.business_type, 60) : cleanText(profile.niche, 60);
  return !!kind;
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/assets/logo.jpg" alt="" width="32" height="32" loading="lazy" decoding="async" />
          <div>
            <p className="footer-name">Heck Media</p>
            <p className="footer-tagline">AI-Powered Creative Marketing Agency</p>
            <p className="footer-tag">Regional creators. Transparent deals.</p>
          </div>
        </div>
        <a className="footer-link" href="https://instagram.com/heck_media" target="_blank" rel="noopener noreferrer">Instagram · @heck_media</a>
        <p className="footer-copy">© 2026 Heck Media</p>
      </div>
    </footer>
  );
}

const EMPTY_FORM = { name: '', handle: '', city: '', niche: '', businessType: '', privacy: '' };

export default function Account() {
  useReveal();
  const [phase, setPhase] = useState('loading'); // loading | loggedOut | signedIn
  const [role, setRoleState] = useState(getRole());
  const [authStatus, setAuthStatus] = useState('');
  const [authError, setAuthError] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const current = useRef({ client: null, user: null, role: 'influencer', profile: null });
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState('form'); // form | details
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({ handle: '', niche: '', businessType: '', privacy: '' });
  const [saveLabel, setSaveLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [success, setSuccess] = useState('');
  const [privateNotice, setPrivateNotice] = useState(false);
  const [forcePrivate, setForcePrivate] = useState(false);
  const handleRef = useRef(null);
  const nicheRef = useRef(null);
  const bizRef = useRef(null);
  const privacyRef = useRef(null);
  const editRef = useRef(null);

  const setAuthMsg = (text, isError) => {
    setAuthStatus(text || '');
    setAuthError(!!isError);
  };
  const setAccountStatus = (text, isError) => {
    setStatus(text || '');
    setStatusError(!!isError);
  };

  const showLoginPrompt = useCallback((message, isError) => {
    setPhase('loggedOut');
    setAuthMsg(message || '', isError);
  }, []);

  const fillAccount = useCallback((p, userMeta, r) => {
    const meta = userMeta || {};
    const displayName = cleanText(p && p.name, 60) || cleanText(meta.full_name, 60) || cleanText(meta.name, 60) || '';
    setForm({
      name: (p && p.name) || displayName,
      handle: (p && p.instagram_handle) || '',
      city: (p && p.city) || '',
      niche: (p && p.niche) || '',
      businessType: (p && p.business_type) || '',
      privacy: cleanText(p && p.instagram_handle, 40)
        ? (p.report_status === 'waiting_screenshots' ? 'private' : 'public')
        : ''
    });
    setErrors({ handle: '', niche: '', businessType: '', privacy: '' });
  }, []);

  const showDetailsCard = useCallback((p, userMeta, r, successText, force) => {
    current.current.profile = p;
    setProfile(p);
    setView('details');
    setAccountStatus('');
    const sent = !!(p && p.report_status === 'report_sent');
    const waiting = !sent && (force === true || (p && p.report_status === 'waiting_screenshots'));
    setPrivateNotice(!!waiting);
    setForcePrivate(!!waiting);
    setSuccess(waiting || sent ? '' : (successText || SUCCESS_TEXT[r]));
  }, []);

  const showAccount = useCallback((p, u, r, successText) => {
    current.current = { client: current.current.client, user: u, role: r, profile: p };
    setRoleState(setRole(r, false));
    setUser(u);
    setProfile(p);
    fillAccount(p, (u && u.user_metadata) || {}, r);
    setPrivateNotice(false);
    setSuccess('');
    setAccountStatus('');
    if (hasSubmittedProfile(p, r)) {
      current.current.profile = p;
      setView('details');
      showDetailsCard(p, (u && u.user_metadata) || {}, r, successText);
    } else {
      setView('form');
    }
    setPhase('signedIn');
    setBusy(false);
    setSaveLabel('');
  }, [fillAccount, showDetailsCard]);

  const loadProfile = useCallback((client, u, preferredRole) => {
    const wanted = preferredRole === 'business' ? 'business' : 'influencer';
    const other = wanted === 'business' ? 'influencer' : 'business';
    const read = (r) => client.from(TABLES[r]).select('*').eq('id', u.id).maybeSingle();
    const makeRow = (r) => {
      const meta = u.user_metadata || {};
      const row = {
        id: u.id,
        email: u.email || '',
        name: cleanText(meta.full_name, 60) || cleanText(meta.name, 60),
        avatar_url: String(meta.avatar_url || '')
      };
      if (r === 'business') row.business_type = '';
      else row.niche = '';
      return row;
    };
    return read(wanted).then((res) => {
      if (res.error) throw res.error;
      if (res.data) return { role: wanted, profile: res.data };
      return read(other).then((res2) => {
        if (res2.error) throw res2.error;
        if (res2.data) return { role: other, profile: res2.data };
        const row = makeRow(wanted);
        return client.from(TABLES[wanted]).insert(row).select('*').single().then((res3) => {
          if (!res3.error) return { role: wanted, profile: res3.data };
          if (res3.error.code === '23505') {
            return read(wanted).then((res4) => {
              if (res4.error) throw res4.error;
              return { role: wanted, profile: res4.data };
            });
          }
          throw res3.error;
        });
      });
    });
  }, []);

  const handleSignedIn = useCallback((client, session) => {
    if (!session || !session.user) return;
    current.current.client = client;
    current.current.user = session.user;
    loadProfile(client, session.user, getRole()).then((out) => {
      showAccount(out.profile, session.user, out.role);
    }).catch((err) => {
      const code = err && err.code ? String(err.code) : '';
      const hint = (code === '42P01' || code === 'PGRST205')
        ? 'Your Google login worked, but the profile table is missing. Run schema.sql in Supabase.'
        : 'Your Google login worked, but your profile did not load: ' + (err && err.message ? err.message : 'unknown error');
      setPhase('loggedOut');
      setAuthMsg(hint, true);
    });
  }, [loadProfile, showAccount]);

  const hideAccount = useCallback(() => {
    current.current.user = null;
    current.current.profile = null;
    setUser(null);
    setProfile(null);
    setAccountStatus('');
    setSuccess('');
    setPrivateNotice(false);
    showLoginPrompt('', false);
  }, [showLoginPrompt]);

  /* Init auth. */
  useEffect(() => {
    let active = true;
    let subscription = null;
    if (!configured) {
      showLoginPrompt('', false);
      return;
    }
    const errText = urlAuthError();
    getClient().then((client) => {
      if (!active) return;
      current.current.client = client;
      const sub = client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          hideAccount();
          return;
        }
        if (session && session.user) {
          window.setTimeout(() => { if (active) handleSignedIn(client, session); }, 0);
        }
      });
      subscription = sub;
      return client.auth.getSession().then((res) => ({ client, res }));
    }).then((out) => {
      if (!active || !out) return;
      const { client, res } = out;
      const session = res && res.data ? res.data.session : null;
      if (session && session.user) {
        handleSignedIn(client, session);
      } else {
        showLoginPrompt(errText ? 'Google login did not finish: ' + errText : '', !!errText);
      }
    }).catch((err) => {
      if (!active) return;
      showLoginPrompt('Login could not start: ' + (err && err.message ? err.message : 'unknown error'), true);
    });
    return () => {
      active = false;
      if (subscription && subscription.data && subscription.data.subscription) {
        subscription.data.subscription.unsubscribe();
      }
    };
  }, [handleSignedIn, hideAccount, showLoginPrompt]);

  const startGoogle = () => {
    setRoleState(setRole(role));
    setAuthMsg('');
    if (!configured) {
      setAuthMsg(SETUP_TEXT + ' Google login needs the Supabase URL, anon key and Google provider first.', true);
      return;
    }
    setGoogleBusy(true);
    setAuthMsg('Opening Google\u2026');
    getClient().then((client) => client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: ACCOUNT_URL,
        queryParams: { prompt: 'select_account' }
      }
    })).then((res) => {
      if (res && res.error) throw res.error;
    }).catch((err) => {
      setGoogleBusy(false);
      setAuthMsg('Google login could not start: ' + (err && err.message ? err.message : 'unknown error'), true);
    });
  };

  const onField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const checkHandle = (handle) => {
    if (typeof window.fetch !== 'function') return Promise.resolve(null);
    return window.fetch('/api/check-handle?username=' + encodeURIComponent(handle), {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    }).then((res) => {
      if (!res || !res.ok) return null;
      return res.json();
    }).then((data) => {
      if (data && typeof data.is_private === 'boolean') return data.is_private;
      return null;
    }).catch(() => null);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!configured || !current.current.client || !current.current.user) {
      setAccountStatus(SETUP_TEXT, true);
      return;
    }
    const isBusiness = current.current.role === 'business';
    setAccountStatus('');
    setSuccess('');
    setErrors({ handle: '', niche: '', businessType: '', privacy: '' });

    const handle = parseHandle(form.handle);
    setForm((f) => ({ ...f, handle: handle ? '@' + handle : '' }));
    if (!handle) {
      setErrors((er) => ({ ...er, handle: 'Enter your Instagram handle.' }));
      if (handleRef.current) handleRef.current.focus();
      return;
    }
    if (!handleRe.test(handle)) {
      setErrors((er) => ({ ...er, handle: 'Use only letters, numbers, dots and underscores (up to 30 characters).' }));
      if (handleRef.current) handleRef.current.focus();
      return;
    }

    const payload = {
      name: cleanText(form.name, 60),
      instagram_handle: handle,
      city: cleanText(form.city, 40)
    };
    if (isBusiness) {
      const businessType = cleanText(form.businessType, 60);
      if (!businessType) {
        setErrors((er) => ({ ...er, businessType: 'Enter your business type.' }));
        if (bizRef.current) bizRef.current.focus();
        return;
      }
      payload.business_type = businessType;
    } else {
      const niche = cleanText(form.niche, 60);
      if (!niche) {
        setErrors((er) => ({ ...er, niche: 'Select your niche.' }));
        if (nicheRef.current) nicheRef.current.focus();
        return;
      }
      payload.niche = niche;
    }

    const privacy = form.privacy;
    if (!privacy) {
      setErrors((er) => ({ ...er, privacy: 'Choose Public or Private.' }));
      if (privacyRef.current) privacyRef.current.focus();
      return;
    }
    const declaredPrivate = privacy === 'private';

    setBusy(true);
    setPrivateNotice(false);
    setBusy(true);
    setSaveLabel('Checking your Instagram account\u2026');
    setAccountStatus('Checking your Instagram account\u2026');

    checkHandle(handle).then((serverPrivate) => {
      const isPrivate = declaredPrivate || serverPrivate === true;
      setSaveLabel('Saving\u2026');
      setAccountStatus('Saving\u2026');

      const isMissingMetaColumn = (err) => {
        const code = err && err.code ? String(err.code) : '';
        const msg = err && err.message ? String(err.message) : '';
        if (code === '42703' || code === 'PGRST204') return true;
        return /submitted_at|report_status/i.test(msg) && /column|schema cache/i.test(msg);
      };
      const copyInto = (target, source) => {
        for (const k in source) {
          if (Object.prototype.hasOwnProperty.call(source, k)) target[k] = source[k];
        }
        return target;
      };
      const writeRow = (includeMeta, reportStatus) => {
        const body = copyInto({}, payload);
        if (includeMeta) {
          body.submitted_at = new Date().toISOString();
          body.report_status = reportStatus || 'new';
        }
        return current.current.client.from(TABLES[current.current.role]).update(body).eq('id', current.current.user.id).select('*').maybeSingle().then((res) => {
          if (res.error) throw res.error;
          if (res.data) return res.data;
          const base = current.current.profile || {};
          const row = copyInto({
            id: current.current.user.id,
            email: current.current.user.email || base.email || '',
            name: base.name || payload.name || '',
            avatar_url: base.avatar_url || ''
          }, body);
          return current.current.client.from(TABLES[current.current.role]).upsert(row, { onConflict: 'id' }).select('*').maybeSingle().then((res2) => {
            if (res2.error) throw res2.error;
            if (!res2.data) throw new Error('The save did not return your profile row. Please try again.');
            return res2.data;
          });
        });
      };

      /* One free report only: keep report_sent on edit/resubmit. */
      const previousStatus = current.current.profile && current.current.profile.report_status;
      const reportStatus = previousStatus === 'report_sent'
        ? 'report_sent'
        : (isPrivate ? 'waiting_screenshots' : 'new');

      return writeRow(true, reportStatus).catch((err) => {
        if (isMissingMetaColumn(err)) return writeRow(false);
        throw err;
      }).then((row) => {
        setBusy(false);
        setSaveLabel('');
        current.current.profile = row;
        setProfile(row);
        fillAccount(row, (current.current.user && current.current.user.user_metadata) || {}, current.current.role);
        showDetailsCard(row, (current.current.user && current.current.user.user_metadata) || {}, current.current.role, SUCCESS_TEXT[current.current.role], isPrivate);
        if (editRef.current) { try { editRef.current.focus(); } catch (e2) { /* ignore */ } }
      });
    }).catch((err) => {
      setBusy(false);
      setSaveLabel('');
      setSuccess('');
      setAccountStatus('Could not save: ' + (err && err.message ? err.message : 'unknown error'), true);
    });
  };

  const onEdit = () => {
    if (!current.current.profile) return;
    fillAccount(current.current.profile, (current.current.user && current.current.user.user_metadata) || {}, current.current.role);
    setSaveLabel('Save changes');
    setView('form');
    setAccountStatus('');
    setSuccess('');
    setPrivateNotice(false);
    setForcePrivate(false);
    setTimeout(() => { if (handleRef.current) { try { handleRef.current.focus(); } catch (e) { /* ignore */ } } }, 0);
  };

  const onCancel = () => {
    if (!current.current.profile) return;
    const meta = (current.current.user && current.current.user.user_metadata) || {};
    fillAccount(current.current.profile, meta, current.current.role);
    showDetailsCard(current.current.profile, meta, current.current.role, SUCCESS_TEXT[current.current.role]);
    setTimeout(() => { if (editRef.current) { try { editRef.current.focus(); } catch (e) { /* ignore */ } } }, 0);
  };

  const runLogout = (btn) => {
    if (!current.current.client) {
      window.location.href = '/';
      return;
    }
    if (btn) btn.disabled = true;
    setAccountStatus('Logging out\u2026');
    current.current.client.auth.signOut().then((res) => {
      if (btn) btn.disabled = false;
      if (res && res.error) {
        setAccountStatus('Could not log out: ' + res.error.message, true);
        return;
      }
      window.location.href = '/';
    }).catch((err) => {
      if (btn) btn.disabled = false;
      setAccountStatus('Could not log out: ' + (err && err.message ? err.message : 'unknown error'), true);
    });
  };

  const currentRole = current.current.role || role;
  const meta = (user && user.user_metadata) || {};
  const displayName = profile ? (cleanText(profile.name, 60) || cleanText(meta.full_name, 60) || cleanText(meta.name, 60) || '') : '';
  const handleValue = profile ? cleanText(profile.instagram_handle, 40) : '';
  const kind = profile ? (currentRole === 'business' ? cleanText(profile.business_type, 60) : cleanText(profile.niche, 60)) : '';

  const detailsName = displayName || 'Heck Media member';
  const initialsSource = String(displayName || (profile && profile.email) || 'HM').replace(/@.*$/, '').trim();
  const initialsParts = initialsSource.split(/[\s._-]+/).filter(Boolean);
  const first = initialsParts[0] ? initialsParts[0].charAt(0) : 'H';
  const second = initialsParts[1] ? initialsParts[1].charAt(0) : (initialsParts[0] && initialsParts[0].length > 1 ? initialsParts[0].charAt(1) : 'M');
  const initials = (first + second).toUpperCase();
  const dateText = profile ? formatDate(profile.submitted_at) : '';
  const formName = cleanText(form.name, 60) || displayName || 'there';
  const helpText = currentRole === 'business'
    ? 'Add your Instagram handle and business type to get your free page audit.'
    : 'Add your Instagram handle and niche to get your free analytics report.';
  const submitDefault = currentRole === 'business'
    ? 'Submit — get my free page audit'
    : 'Submit — get my free analytics report';

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header accountPage={true} signedIn={phase === 'signedIn'} />

      <main id="main">
        <section className={'section account-page' + (phase !== 'loading' ? ' visible' : '')} id="account" aria-labelledby="account-page-title">
          <div className="container narrow">
            <div className="section-head">
              <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Your account</p>
              <h1 className="account-title" id="account-page-title">My Account</h1>
              <p className="lead">{!hasSubmittedProfile(profile, currentRole)
                ? 'Submit your details below — after submission, your one-time free report will be sent to your Instagram DM.'
                : profile && profile.report_status === 'report_sent'
                  ? 'Your free analytics report has been sent to your Instagram DM. One free report per account.'
                  : 'Your details are submitted. Your free report will be sent to your Instagram DM.'}</p>
            </div>

            {phase === 'loading' && <p className="account-loading" id="account-loading">Checking your login…</p>}

            {phase === 'loggedOut' && (
              <div className="account-card account-login" id="account-login">
                <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Log in</p>
                <h2>Log in to Heck Media</h2>
                <p className="auth-sub">Pick your account type first, then continue with Google. You will come back to this page.</p>

                <SetupNote />

                <RoleChoices role={role} onChange={setRoleState} prefix="account-" />

                <button className="btn auth-google" id="auth-google" type="button" onClick={startGoogle} disabled={googleBusy}>
                  <GoogleIcon />
                  Continue with Google
                </button>
                <p className="micro-note auth-micro">Google is the main sign-in. This site never collects a password.</p>
                <p className={'auth-status' + (authError ? ' is-error' : '')} id="auth-status" role="status" aria-live="polite">{authStatus}</p>
              </div>
            )}

            {phase === 'signedIn' && (
              <div className="account-wrap" id="account-panel">
                {/* FORM VIEW */}
                <div className="account-card" id="account-form-card" hidden={view !== 'form'}>
                  <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Your account</p>
                  <div className="account-head">
                    {profile && profile.avatar_url && <img className="account-avatar" id="account-avatar" alt="" width="56" height="56" src={profile.avatar_url} />}
                    <div>
                      <h2 id="account-title">Hello, <span id="account-name">{formName}</span></h2>
                      <p className="account-role" id="account-role">{currentRole === 'business' ? 'Business account' : 'Influencer account'}</p>
                    </div>
                  </div>
                  <p className="account-email" id="account-email">{profile ? (profile.email || '') : ''}</p>
                  <p className="account-help" id="account-help">{helpText}</p>

                  <form className="account-form" id="account-form" noValidate onSubmit={onSubmit}>
                    <div className="form-grid">
                      <div className="field">
                        <label htmlFor="account-display-name">Name</label>
                        <input id="account-display-name" name="name" type="text" maxLength={60} autoComplete="name" value={form.name} onChange={onField('name')} />
                      </div>
                      <div className="field">
                        <label htmlFor="account-handle">Instagram handle <span className="req" aria-hidden="true">*</span></label>
                        <input
                          id="account-handle"
                          name="instagram_handle"
                          type="text"
                          maxLength={40}
                          placeholder="@yourhandle"
                          autoComplete="off"
                          autoCapitalize="off"
                          spellCheck="false"
                          required
                          aria-required="true"
                          aria-describedby="account-handle-error"
                          aria-invalid={errors.handle ? 'true' : undefined}
                          value={form.handle}
                          onChange={onField('handle')}
                          ref={handleRef}
                        />
                        <span className="field-error" id="account-handle-error" role="alert" hidden={!errors.handle}>{errors.handle}</span>
                      </div>
                      <div className="field privacy-field">
                        <span className="field-label" id="account-privacy-label">Is your Instagram account public or private? <span className="req" aria-hidden="true">*</span></span>
                        <div className="privacy-choices" role="radiogroup" aria-labelledby="account-privacy-label" aria-describedby="account-privacy-error">
                          <label className="privacy-choice">
                            <input
                              type="radio"
                              name="account_privacy"
                              value="public"
                              required
                              aria-required="true"
                              checked={form.privacy === 'public'}
                              onChange={() => setForm((f) => ({ ...f, privacy: 'public' }))}
                              ref={form.privacy ? undefined : privacyRef}
                            />
                            <span className="privacy-name">Public</span>
                            <span className="privacy-desc">Anyone can see your posts.</span>
                          </label>
                          <label className="privacy-choice">
                            <input
                              type="radio"
                              name="account_privacy"
                              value="private"
                              required
                              aria-required="true"
                              checked={form.privacy === 'private'}
                              onChange={() => setForm((f) => ({ ...f, privacy: 'private' }))}
                            />
                            <span className="privacy-name">Private</span>
                            <span className="privacy-desc">Only approved followers can see your posts.</span>
                          </label>
                        </div>
                        <span className="field-error" id="account-privacy-error" role="alert" hidden={!errors.privacy}>{errors.privacy}</span>
                      </div>
                      <div className="field">
                        <label htmlFor="account-city">City</label>
                        <input id="account-city" name="city" type="text" maxLength={40} placeholder="e.g. your city" autoComplete="address-level2" value={form.city} onChange={onField('city')} />
                      </div>
                      <div className="field" data-role-field="influencer" hidden={currentRole !== 'influencer'}>
                        <label htmlFor="account-niche">Niche <span className="req" aria-hidden="true">*</span></label>
                        <select
                          id="account-niche"
                          name="niche"
                          required
                          aria-required="true"
                          aria-describedby="account-niche-error"
                          aria-invalid={errors.niche ? 'true' : undefined}
                          value={form.niche}
                          onChange={onField('niche')}
                          ref={nicheRef}
                        >
                          <option value="">Select niche</option>
                          <option>Beauty &amp; grooming</option>
                          <option>Fashion</option>
                          <option>Lifestyle</option>
                          <option>Food</option>
                          <option>Other</option>
                        </select>
                        <span className="field-error" id="account-niche-error" role="alert" hidden={!errors.niche}>{errors.niche}</span>
                      </div>
                      <div className="field" data-role-field="business" hidden={currentRole !== 'business'}>
                        <label htmlFor="account-business-type">Business type <span className="req" aria-hidden="true">*</span></label>
                        <input
                          id="account-business-type"
                          name="business_type"
                          type="text"
                          maxLength={60}
                          placeholder="e.g. Cafe, salon, fashion brand"
                          autoComplete="organization"
                          required
                          aria-required="true"
                          aria-describedby="account-business-type-error"
                          aria-invalid={errors.businessType ? 'true' : undefined}
                          value={form.businessType}
                          onChange={onField('businessType')}
                          ref={bizRef}
                        />
                        <span className="field-error" id="account-business-type-error" role="alert" hidden={!errors.businessType}>{errors.businessType}</span>
                      </div>
                    </div>
                    <div className="account-actions">
                      <button className="btn btn-dark" id="account-save" type="submit" disabled={busy}>{saveLabel || submitDefault}</button>
                      <button className="btn btn-outline" id="account-cancel" type="button" hidden={!profile || !hasSubmittedProfile(profile, currentRole)} onClick={onCancel}>Cancel</button>
                      <a className="btn btn-outline" id="account-pricing" href="/pricing">Pricing</a>
                      <button className="btn btn-outline" id="account-logout" type="button" onClick={(e) => runLogout(e.currentTarget)}>Log out</button>
                    </div>
                    <p className={'account-status' + (statusError ? ' is-error' : '')} id="account-status" role="status" aria-live="polite">{status}</p>
                  </form>

                  <p className="micro-note"><a className="link-gold" href="/#plans">See plans and packages</a></p>
                </div>

                {/* SUBMITTED-DETAILS CARD */}
                <div className="account-card account-details" id="account-details-card" hidden={view !== 'details'}>
                  <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Your account</p>
                  <div className="account-success" id="account-success" role="status" aria-live="polite" hidden={!success}>{success}</div>

                  <div className="details-hero">
                    {profile && profile.avatar_url ? (
                      <img className="account-avatar details-avatar" id="details-avatar" alt="" width="64" height="64" src={profile.avatar_url} />
                    ) : (
                      <span className="account-avatar details-avatar details-initials" id="details-initials" aria-hidden="true">{initials}</span>
                    )}
                    <div className="details-hero-text">
                      <h2 id="details-name">{detailsName}</h2>
                      <p className="account-role" id="details-role">{currentRole === 'business' ? 'Business account' : 'Influencer account'}</p>
                      <p className="details-handle">
                        <a
                          id="details-handle-link"
                          href={handleValue ? 'https://instagram.com/' + encodeURIComponent(handleValue) : 'https://instagram.com/heck_media'}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {handleValue ? '@' + handleValue : 'No handle yet'}
                        </a>
                      </p>
                    </div>
                    <span className="details-badge" id="details-badge">Submitted</span>
                  </div>

                  <dl className="details-list">
                    <div><dt id="details-kind-label">{currentRole === 'business' ? 'Business type' : 'Niche'}</dt><dd id="details-kind">{kind || '—'}</dd></div>
                    <div><dt>City</dt><dd id="details-city">{(profile && cleanText(profile.city, 40)) || '—'}</dd></div>
                    <div><dt>Email</dt><dd id="details-email">{profile ? (profile.email || (user && user.email) || '—') : '—'}</dd></div>
                    <div><dt>Status</dt><dd id="details-status">{dateText ? 'Submitted on ' + dateText : 'Submitted'}</dd></div>
                  </dl>

                  {profile && profile.report_status === 'report_sent' ? (
                    <div className="account-report-note" id="account-report-sent">
                      <p>✅ Free analytics report received — your one free report has been sent to your Instagram DM. One free report per account.</p>
                      <a className="btn btn-dark" href="/pricing">See analytics plans</a>
                    </div>
                  ) : (!privateNotice && (
                    <div className="account-report-note" id="account-report-preparing">
                      <p>Your one-time free analytics report is being prepared and will arrive in your Instagram DM.</p>
                    </div>
                  ))}

                  <div className="account-private-notice" id="account-private-notice" hidden={!privateNotice}>
                    <p className="private-notice-title">Your Instagram account is private 🔒</p>
                    <p>We can't see your posts, views or analytics from outside — and we don't guess numbers.</p>
                    <p>To get your free analytics report (brands: free page audit), please send screenshots of your last 30 days Instagram Insights in our DM:</p>
                    <ol className="private-notice-list">
                      <li>Overview (accounts reached + engaged)</li>
                      <li>Content / reels performance</li>
                      <li>Audience (top cities + age/gender)</li>
                    </ol>
                    <p><strong>Please don't share your password or any OTP — screenshots only.</strong></p>
                    <p className="private-notice-follow">Follow @heck_media so we can reply to your DM.</p>
                    <a className="btn btn-dark private-notice-btn" href="https://ig.me/m/heck_media" target="_blank" rel="noopener noreferrer">Send screenshots in Instagram DM</a>
                  </div>

                  <div className="account-actions">
                    <button className="btn btn-dark" id="account-edit" type="button" onClick={onEdit} ref={editRef}>Edit</button>
                    <a className="btn btn-outline" id="account-pricing-details" href="/pricing">Pricing</a>
                    <button className="btn btn-outline" id="account-logout-details" type="button" onClick={(e) => runLogout(e.currentTarget)}>Log out</button>
                  </div>
                  <p className={'account-status' + (statusError ? ' is-error' : '')} id="account-status-details" role="status" aria-live="polite">{status}</p>
                  <p className="micro-note"><a className="link-gold" href="/#plans">See plans and packages</a></p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </>
  );
}
