import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ChatBot from './ChatBot.jsx';
import { RoleChoices, SetupNote, emailRe } from './AuthModal.jsx';
import GoogleSignInButton from './GoogleSignInButton.jsx';
import { useReveal } from '../lib/useReveal.js';
import { ALL_REGIONS, BUSINESS_CATEGORIES, citiesForState } from '../lib/locations.js';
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

const EMPTY_FORM = { name: '', handle: '', city: '', niche: '', businessType: '', privacy: '', businessName: '', businessCategory: '', state: '', citySelect: '', cityOther: '', contactEmail: '', whatsapp: '' };

function passwordOk(p) {
  const s = String(p || '');
  return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
}

const RC_EMPTY = { reel: '', story: '', static_post: '', carousel: '', ugc_video: '', live_session: '', usage_rights_pct: '', whitelisting_pct: '', barter: 'no', notes: '' };

function cleanNum(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return null;
  const n = Number(s.replace(/[^0-9.]/g, ''));
  if (isNaN(n)) return s;
  return n;
}

function mapRcToForm(rc) {
  if (!rc) return { ...RC_EMPTY };
  return {
    reel: rc.reel != null ? String(rc.reel) : '',
    story: rc.story != null ? String(rc.story) : '',
    static_post: rc.static_post != null ? String(rc.static_post) : '',
    carousel: rc.carousel != null ? String(rc.carousel) : '',
    ugc_video: rc.ugc_video != null ? String(rc.ugc_video) : '',
    live_session: rc.live_session != null ? String(rc.live_session) : '',
    usage_rights_pct: rc.usage_rights_pct != null ? String(rc.usage_rights_pct) : '',
    whitelisting_pct: rc.whitelisting_pct != null ? String(rc.whitelisting_pct) : '',
    barter: rc.barter === 'yes' ? 'yes' : 'no',
    notes: rc.notes ? String(rc.notes) : ''
  };
}

function hasRateCard(rc) {
  if (!rc) return false;
  const keys = ['reel', 'story', 'static_post', 'carousel', 'ugc_video', 'live_session', 'usage_rights_pct', 'whitelisting_pct'];
  if (keys.some((k) => rc[k] != null && String(rc[k]).trim() !== '')) return true;
  if (rc.barter === 'yes') return true;
  if (rc.notes && String(rc.notes).trim()) return true;
  return false;
}

function suggestTier(followers) {
  const n = Number(String(followers || '').replace(/[^0-9]/g, ''));
  if (!n || n <= 0) return null;
  if (n <= 10000) return { name: 'Nano', note: '1k–10k followers', range: '₹500–5,000 per Reel' };
  if (n <= 100000) return { name: 'Micro', note: '10k–100k followers', range: '₹5,000–50,000 per Reel' };
  if (n <= 500000) return { name: 'Mid', note: '100k–500k followers', range: '₹25,000–2,00,000 per Reel' };
  if (n <= 1000000) return { name: 'Macro', note: '500k–1M followers', range: '₹1,00,000–5,00,000 per Reel' };
  return { name: 'Mega', note: '1M+ followers', range: '₹5,00,000+ per Reel' };
}

function money(v) {
  if (v == null || String(v).trim() === '') return '—';
  return '₹' + String(v);
}
function pct(v) {
  if (v == null || String(v).trim() === '') return '—';
  return String(v) + '%';
}

function SearchableSelect({ id, value, onChange, options, placeholder, disabled, error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  const selected = (options || []).find((o) => o.value === value);
  const display = open ? query : (selected ? selected.label : '');
  const filtered = (options || []).filter((o) => String(o.label).toLowerCase().indexOf(String(query || '').toLowerCase()) !== -1);
  return (
    <div className="searchable-select" ref={ref}>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open ? 'true' : 'false'}
        placeholder={placeholder}
        value={display}
        disabled={disabled}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => { if (!disabled) setOpen(true); }}
        aria-invalid={error ? 'true' : undefined}
      />
      {open && !disabled && (
        <ul className="searchable-options" role="listbox">
          {filtered.length === 0 && <li className="searchable-empty">No matches</li>}
          {filtered.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value ? 'true' : 'false'}
              className={o.value === value ? 'is-selected' : ''}
              onMouseDown={(e) => { e.preventDefault(); onChange(o.value); setOpen(false); setQuery(''); }}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Account() {
  useReveal();
  const [phase, setPhase] = useState('loading'); // loading | loggedOut | signedIn
  const [role, setRoleState] = useState(getRole());
  const [authStatus, setAuthStatus] = useState('');
  const [authError, setAuthError] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginStatus, setLoginStatus] = useState('');
  const [loginStatusError, setLoginStatusError] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [recoveryBusy, setRecoveryBusy] = useState(false);
  const [recoveryStatus, setRecoveryStatus] = useState('');
  const [recoveryStatusError, setRecoveryStatusError] = useState(false);
  const recoveryPendingRef = useRef(false);

  const current = useRef({ client: null, user: null, role: 'influencer', dbRole: 'influencer', profile: null, locked: false });
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState('form'); // form | details
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({ handle: '', niche: '', businessType: '', privacy: '', businessName: '', businessCategory: '', state: '', city: '', contactEmail: '', whatsapp: '' });
  const [saveColumnMissing, setSaveColumnMissing] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [success, setSuccess] = useState('');
  const [privateNotice, setPrivateNotice] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState('');
  const [retryingProfile, setRetryingProfile] = useState(false);
  const [editing, setEditing] = useState(false);
  const [touched, setTouched] = useState({ handle: false, contactEmail: false, whatsapp: false });
  const [draftNote, setDraftNote] = useState('');
  const [formConsent, setFormConsent] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [rcConsent, setRcConsent] = useState(false);
  const [rcPrivacyAgreed, setRcPrivacyAgreed] = useState(false);
  const [rcTermsAgreed, setRcTermsAgreed] = useState(false);
  const [forcePrivate, setForcePrivate] = useState(false);
  const handleRef = useRef(null);
  const initialFormRef = useRef(EMPTY_FORM);
  const nicheRef = useRef(null);
  const bizRef = useRef(null);
  const privacyRef = useRef(null);
  const editRef = useRef(null);
  const businessNameRef = useRef(null);
  const businessCategoryRef = useRef(null);
  const stateRef = useRef(null);
  const cityRef = useRef(null);
  const contactEmailRef = useRef(null);
  const whatsappRef = useRef(null);

  // Rate card state (influencer only)
  const [rateCard, setRateCard] = useState(null);
  const [rcEditing, setRcEditing] = useState(false);
  const [rcForm, setRcForm] = useState({ ...RC_EMPTY });
  const [rcStatus, setRcStatus] = useState('');
  const [rcStatusError, setRcStatusError] = useState(false);
  const [rcSaving, setRcSaving] = useState(false);
  const [rcColumnMissing, setRcColumnMissing] = useState(false);
  const [rcFollowers, setRcFollowers] = useState('');
  const [rcViews, setRcViews] = useState('');

  const setAuthMsg = (text, isError) => {
    setAuthStatus(text || '');
    setAuthError(!!isError);
  };
  const setAccountStatus = (text, isError) => {
    setStatus(text || '');
    setStatusError(!!isError);
  };
  const setRcMsg = (text, isError) => {
    setRcStatus(text || '');
    setRcStatusError(!!isError);
  };

  const showLoginPrompt = useCallback((message, isError) => {
    setPhase('loggedOut');
    setAuthMsg(message || '', isError);
  }, []);

  const hydrateRateCard = useCallback((p, u) => {
    const fromProfile = p && p.rate_card ? p.rate_card : null;
    let fromLocal = null;
    const key = u && u.id ? 'heck-rate-card-' + u.id : '';
    if (key) {
      try { fromLocal = JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) { fromLocal = null; }
    }
    const rc = fromProfile || fromLocal || null;
    setRateCard(rc);
    setRcForm(mapRcToForm(rc));
    setRcEditing(false);
    setRcStatus('');
    setRcStatusError(false);
    setRcColumnMissing(!fromProfile && !!fromLocal);
  }, []);

  const fillAccount = useCallback((p, userMeta, r) => {
    const meta = userMeta || {};
    const displayName = cleanText(p && p.name, 60) || cleanText(meta.full_name, 60) || cleanText(meta.name, 60) || '';
    const isBiz = r === 'business';
    let citySelect = '';
    let cityOther = '';
    if (isBiz) {
      const savedCity = (p && p.city) || '';
      const list = citiesForState((p && p.state) || '');
      if (savedCity && list.indexOf(savedCity) !== -1) citySelect = savedCity;
      else if (savedCity) { citySelect = 'Other — type my city'; cityOther = savedCity; }
    }
    const googleEmail = (meta && (meta.email || meta.preferred_email)) || (current.current.user && current.current.user.email) || '';
    const nextForm = {
      name: (p && p.name) || displayName,
      handle: (p && p.instagram_handle) || '',
      city: isBiz ? '' : ((p && p.city) || ''),
      niche: (p && p.niche) || '',
      businessType: (p && p.business_type) || '',
      privacy: cleanText(p && p.instagram_handle, 40)
        ? (p.report_status === 'waiting_screenshots' ? 'private' : 'public')
        : '',
      businessName: (p && p.business_name) || '',
      businessCategory: (p && (p.business_category || p.business_type)) || '',
      state: (p && p.state) || '',
      citySelect: citySelect,
      cityOther: cityOther,
      contactEmail: (p && p.contact_email) || googleEmail || '',
      whatsapp: (p && p.whatsapp_number) || ''
    };
    setForm(nextForm);
    initialFormRef.current = { ...nextForm };
    setErrors({ handle: '', niche: '', businessType: '', privacy: '', businessName: '', businessCategory: '', state: '', city: '', contactEmail: '', whatsapp: '' });
  }, []);

  const showDetailsCard = useCallback((p, userMeta, r, successText, force) => {
    current.current.profile = p;
    setProfile(p);
    setView('details');
    setEditing(false);
    setAccountStatus('');
    const sent = !!(p && p.report_status === 'report_sent');
    const waiting = !sent && (force === true || (p && p.report_status === 'waiting_screenshots'));
    setPrivateNotice(!!waiting);
    setForcePrivate(!!waiting);
    setSuccess(waiting || sent ? '' : (successText || SUCCESS_TEXT[r]));
  }, []);

  const showAccount = useCallback((p, u, r, successText, locked, preferredRole) => {
    current.current = { client: current.current.client, user: u, role: r, dbRole: r, profile: p, locked: false };
    setRoleState(setRole(r));
    setUser(u);
    setProfile(p);
    fillAccount(p, (u && u.user_metadata) || {}, r);
    setPrivateNotice(false);
    setSuccess('');
    setAccountStatus('');
    setDraftNote('');
    if (hasSubmittedProfile(p, r)) {
      current.current.profile = p;
      setView('details');
      showDetailsCard(p, (u && u.user_metadata) || {}, r, successText);
    } else {
      setView('form');
      restoreDraft(u && u.id);
    }
    setPhase('signedIn');
    setBusy(false);
    setSaveLabel('');
    setEditing(false);
    setProfileLoadError('');
    hydrateRateCard(p, u);
  }, [fillAccount, showDetailsCard, hydrateRateCard]);

  const draftKey = (uid) => 'heck-account-draft-' + uid;

  const restoreDraft = useCallback((uid) => {
    if (!uid) return false;
    let draft = null;
    try { draft = JSON.parse(window.localStorage.getItem(draftKey(uid)) || 'null'); } catch (e) { draft = null; }
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return false;
    delete draft.contactEmail;
    delete draft.whatsapp;
    const base = initialFormRef.current || EMPTY_FORM;
    const next = { ...base, ...draft };
    initialFormRef.current = { ...next };
    setForm(next);
    setDraftNote('Draft restored from this device');
    return true;
  }, []);

  const clearDraft = useCallback((uid) => {
    if (!uid) return;
    try { window.localStorage.removeItem(draftKey(uid)); } catch (e) { /* ignore */ }
    setDraftNote('');
  }, []);

  const loadProfile = useCallback((client, u, preferredRole) => {
    const read = (r) => client.from(TABLES[r]).select('*').eq('id', u.id).maybeSingle();
    return Promise.all([read('influencer'), read('business')]).then(([inf, biz]) => {
      if (inf.error) throw inf.error;
      if (biz.error) throw biz.error;
      if (inf.data) return { role: 'influencer', profile: inf.data, locked: true };
      if (biz.data) return { role: 'business', profile: biz.data, locked: true };
      const wanted = preferredRole === 'business' ? 'business' : 'influencer';
      return { role: wanted, profile: null, locked: false };
    });
  }, []);

  const handleSignedIn = useCallback(async (client, session) => {
    if (!session || !session.user) return;
    current.current.client = client;
    current.current.user = session.user;
    const meta = (session.user && session.user.user_metadata) || {};
    let pending = '';
    try { pending = window.sessionStorage.getItem('heck-pending-role') || ''; } catch (e) { pending = ''; }
    const metaRole = meta.heck_role === 'business' ? 'business' : (meta.heck_role === 'influencer' ? 'influencer' : '');
    const pendingRole = pending === 'business' ? 'business' : (pending === 'influencer' ? 'influencer' : '');
    const preferred = metaRole || pendingRole || getRole();
    setProfileLoadError('');
    try {
      const out = await loadProfile(client, session.user, preferred);
      let finalUser = session.user;
      const hasProfile = !!out.profile;
      if (!hasProfile && pendingRole) {
        try {
          const { data } = await client.auth.updateUser({ data: { heck_role: pendingRole, age_confirmed_18_plus: true } });
          if (data && data.user) finalUser = data.user;
        } catch (e) { /* ignore */ }
        try { window.sessionStorage.removeItem('heck-pending-role'); } catch (e) { /* ignore */ }
        try { window.sessionStorage.removeItem('heck-age-confirmed'); } catch (e) { /* ignore */ }
      }
      showAccount(out.profile, finalUser, out.role, undefined, false, preferred);
    } catch (err) {
      setProfileLoadError('Your profile could not load. Please try again.');
      setPhase('profileError');
    }
  }, [loadProfile, showAccount]);

  const retryProfileLoad = useCallback(() => {
    if (!current.current.client || !current.current.user) return;
    setRetryingProfile(true);
    setProfileLoadError('');
    const meta = (current.current.user && current.current.user.user_metadata) || {};
    let pending = '';
    try { pending = window.sessionStorage.getItem('heck-pending-role') || ''; } catch (e) { pending = ''; }
    const preferred = (meta.heck_role === 'business' ? 'business' : (meta.heck_role === 'influencer' ? 'influencer' : (pending === 'business' ? 'business' : (pending === 'influencer' ? 'influencer' : getRole()))));
    loadProfile(current.current.client, current.current.user, preferred).then((out) => {
      showAccount(out.profile, current.current.user, out.role, undefined, out.locked, preferred);
    }).catch((err) => {
      setProfileLoadError('Your profile could not load. Please try again.');
      setPhase('profileError');
    }).finally(() => {
      setRetryingProfile(false);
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
    const isRecovery = /type=recovery/i.test(String(window.location.hash || '') + String(window.location.search || ''));
    if (isRecovery) {
      recoveryPendingRef.current = true;
      setPhase('passwordRecovery');
    }
    getClient().then((client) => {
      if (!active) return;
      current.current.client = client;
      const sub = client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          hideAccount();
          return;
        }
        if (event === 'PASSWORD_RECOVERY') {
          recoveryPendingRef.current = true;
          current.current.client = client;
          if (session && session.user) current.current.user = session.user;
          setPhase('passwordRecovery');
          setRecoveryStatus('');
          setRecoveryStatusError(false);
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
      if (recoveryPendingRef.current) {
        // password recovery flow handles loading
      } else if (session && session.user) {
        handleSignedIn(client, session);
      } else {
        showLoginPrompt(errText ? 'Google login did not finish: ' + errText : '', !!errText);
      }
    }).catch((err) => {
      if (!active) return;
      showLoginPrompt('Login could not start. Please try again.', true);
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
      setAuthMsg(SETUP_TEXT, true);
      return;
    }
    setGoogleBusy(true);
    setAuthMsg('Opening Google\\u2026');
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
      setAuthMsg('Google login could not start. Please try again.', true);
    });
  };

  const handleGoogleCredential = (credential, rawNonce) => {
    if (googleBusy) return;
    setRoleState(setRole(role));
    setAuthMsg('');
    if (!configured) {
      setAuthMsg(SETUP_TEXT, true);
      return;
    }
    setGoogleBusy(true);
    setAuthMsg('Opening Google\u2026');
    getClient().then((client) => client.auth.signInWithIdToken({
      provider: 'google',
      token: credential,
      nonce: rawNonce
    })).then((res) => {
      if (res && res.error) throw res.error;
    }).catch((err) => {
      setGoogleBusy(false);
      setAuthMsg('Google login could not start. Please try again.', true);
    });
  };

  const validateHandle = (value, isTouched) => {
    const v = String(value || '').trim();
    if (!v) return isTouched ? 'Enter your Instagram handle.' : '';
    const h = parseHandle(v);
    if (!h) return 'Enter your Instagram handle.';
    if (!handleRe.test(h)) return 'Use only letters, numbers, dots and underscores (up to 30 characters).';
    return '';
  };
  const validateContactEmail = (value, isTouched) => {
    const v = String(value || '').trim();
    if (!v) return isTouched ? 'Enter your contact email.' : '';
    if (!emailRe.test(v)) return 'Enter a valid email address.';
    return '';
  };
  const validateWhatsapp = (value) => {
    const v = String(value || '').trim();
    if (!v) return '';
    const digits = v.replace(/\D/g, '');
    let ten = digits;
    if (ten.length === 12 && ten.startsWith('91')) ten = ten.slice(2);
    if (ten.length !== 10 || !/^[6-9]/.test(ten)) return 'Enter a valid 10-digit Indian mobile number.';
    return '';
  };

  const blurField = (key) => () => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((er) => ({
      ...er,
      [key]: key === 'handle'
        ? validateHandle(form[key], true)
        : (key === 'contactEmail' ? validateContactEmail(form[key], true) : validateWhatsapp(form[key]))
    }));
  };

  const onField = (key) => (e) => {
    const val = e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
    if (key === 'handle' || key === 'contactEmail' || key === 'whatsapp') {
      setErrors((er) => {
        if (!er[key]) return er;
        const msg = key === 'handle' ? validateHandle(val, true)
          : (key === 'contactEmail' ? validateContactEmail(val, true) : validateWhatsapp(val, true));
        if (msg === er[key]) return er;
        return { ...er, [key]: msg };
      });
    }
  };

  const onCategoryChange = (r) => {
    setRoleState(setRole(r));
    current.current.role = r;
  };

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
    setErrors({ handle: '', niche: '', businessType: '', privacy: '', businessName: '', businessCategory: '', state: '', city: '', contactEmail: '', whatsapp: '' });
    setSaveColumnMissing(false);

    if (!formConsent) {
      setAccountStatus('Please agree to the use of your details before submitting.', true);
      return;
    }
    if (!privacyAgreed || !termsAgreed) {
      setAccountStatus('Please agree to the Privacy Policy and Terms of Service to continue.', true);
      return;
    }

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

    // Compute city for business from dropdown + other.
    let finalCity = form.city;
    const newFields = {};
    if (isBusiness) {
      const businessName = cleanText(form.businessName, 60);
      if (!businessName) {
        setErrors((er) => ({ ...er, businessName: 'Enter your business name.' }));
        if (businessNameRef.current) businessNameRef.current.focus();
        return;
      }
      const businessCategory = cleanText(form.businessCategory, 60);
      if (!businessCategory) {
        setErrors((er) => ({ ...er, businessCategory: 'Select your business category.' }));
        if (businessCategoryRef.current) businessCategoryRef.current.focus();
        return;
      }
      const state = cleanText(form.state, 60);
      if (!state) {
        setErrors((er) => ({ ...er, state: 'Select your state.' }));
        if (stateRef.current) stateRef.current.focus();
        return;
      }
      let cityVal = '';
      if (form.citySelect === 'Other — type my city') {
        cityVal = cleanText(form.cityOther, 40);
        if (!cityVal) {
          setErrors((er) => ({ ...er, city: 'Enter your city.' }));
          if (cityRef.current) cityRef.current.focus();
          return;
        }
      } else {
        cityVal = cleanText(form.citySelect, 40);
        if (!cityVal) {
          setErrors((er) => ({ ...er, city: 'Select your city.' }));
          if (cityRef.current) cityRef.current.focus();
          return;
        }
      }
      finalCity = cityVal;
      const contactEmail = cleanText(form.contactEmail, 120);
      if (!contactEmail) {
        setErrors((er) => ({ ...er, contactEmail: 'Enter your contact email.' }));
        if (contactEmailRef.current) contactEmailRef.current.focus();
        return;
      }
      if (!emailRe.test(contactEmail)) {
        setErrors((er) => ({ ...er, contactEmail: 'Enter a valid email address.' }));
        if (contactEmailRef.current) contactEmailRef.current.focus();
        return;
      }
      const rawWa = String(form.whatsapp || '').trim();
      let normalizedWa = '';
      if (rawWa) {
        const digits = rawWa.replace(/\D/g, '');
        let ten = digits;
        if (ten.length === 12 && ten.startsWith('91')) ten = ten.slice(2);
        if (ten.length !== 10 || !/^[6-9]/.test(ten)) {
          setErrors((er) => ({ ...er, whatsapp: 'Enter a valid 10-digit Indian mobile number.' }));
          if (whatsappRef.current) whatsappRef.current.focus();
          return;
        }
        normalizedWa = '+91' + ten;
      }

      newFields.business_name = businessName;
      newFields.business_category = businessCategory;
      newFields.state = state;
      newFields.contact_email = contactEmail;
      newFields.whatsapp_number = normalizedWa || null;
    }

    const metaName = cleanText((current.current.user && current.current.user.user_metadata && (current.current.user.user_metadata.full_name || current.current.user.user_metadata.name)) || '', 60);
    const payload = {
      name: cleanText(form.name, 60) || metaName || cleanText(profile && profile.name, 60) || '',
      instagram_handle: handle,
      city: cleanText(finalCity, 40)
    };
    if (isBusiness) {
      const businessCategory = cleanText(form.businessCategory, 60);
      payload.business_type = businessCategory; // synced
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

    const chosenRole = current.current.role;
    const dbRole = current.current.dbRole || current.current.role;

    const switchIfNeeded = () => {
      if (chosenRole === dbRole) return Promise.resolve();
      return current.current.client.rpc('heck_switch_role', { target_role: chosenRole }).then((res) => {
        if (res && res.error) throw res.error;
        current.current.dbRole = chosenRole;
        current.current.role = chosenRole;
        setRoleState(setRole(chosenRole));
      }).catch((err) => {
        const e = new Error('SWITCH_FAILED');
        throw e;
      });
    };

    switchIfNeeded().then(() => {
      setBusy(true);
      setPrivateNotice(false);
      setSaveLabel('Checking your Instagram account\\u2026');
      setAccountStatus('Checking your Instagram account\\u2026');

      checkHandle(handle).then((serverPrivate) => {
        const isPrivate = declaredPrivate || serverPrivate === true;
        setSaveLabel('Saving\\u2026');
        setAccountStatus('Saving\\u2026');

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
        const isMissingAnyColumn = (err) => {
          const code = err && err.code ? String(err.code) : '';
          const msg = err && err.message ? String(err.message) : '';
          if (code === '42703' || code === 'PGRST204') return true;
          return /column|schema cache/i.test(msg);
        };
        const extractMissingColumn = (err) => {
          const msg = err && err.message ? String(err.message) : '';
          let m = /Could not find the '([a-zA-Z_]+)' column/i.exec(msg);
          if (m) return m[1];
          m = /'([a-zA-Z_]+)' column/i.exec(msg);
          if (m) return m[1];
          m = /column "([a-zA-Z_]+)"/i.exec(msg);
          if (m) return m[1];
          return '';
        };
        const writeRow = (includeMeta, includeNew, reportStatusVal) => {
          const body = copyInto({}, payload);
          if (includeNew && isBusiness) copyInto(body, newFields);
          if (includeMeta) {
            body.submitted_at = new Date().toISOString();
            body.report_status = reportStatusVal || 'new';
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

        const attemptSave = (includeMeta, includeNew) => {
          return writeRow(includeMeta, includeNew, reportStatus).catch((err) => {
            if (!isMissingAnyColumn(err)) throw err;
            const col = extractMissingColumn(err);
            setSaveColumnMissing(true);
            if (col && isBusiness && Object.prototype.hasOwnProperty.call(newFields, col)) {
              delete newFields[col];
              return attemptSave(includeMeta, true);
            }
            if (col === 'submitted_at' || col === 'report_status') {
              return attemptSave(false, includeNew);
            }
            if (includeNew && isBusiness) {
              return attemptSave(includeMeta, false);
            }
            if (includeMeta) {
              return attemptSave(false, includeNew);
            }
            throw err;
          });
        };

        setSaveColumnMissing(false);
        return attemptSave(true, isBusiness).then((row) => {
          setBusy(false);
          setSaveLabel('');
          current.current.profile = row;
          setProfile(row);
          current.current.dbRole = current.current.role;
          fillAccount(row, (current.current.user && current.current.user.user_metadata) || {}, current.current.role);
          setEditing(false);
          clearDraft(current.current.user && current.current.user.id);
          showDetailsCard(row, (current.current.user && current.current.user.user_metadata) || {}, current.current.role, SUCCESS_TEXT[current.current.role], isPrivate);
          hydrateRateCard(row, current.current.user);
          if (editRef.current) { try { editRef.current.focus(); } catch (e2) { /* ignore */ } }
        });
      });
    }).catch((err) => {
      setBusy(false);
      setSaveLabel('');
      setSuccess('');
      if (err && err.message === 'SWITCH_FAILED') {
        setAccountStatus('Could not switch category right now. Please try again later.', true);
      } else {
        setAccountStatus('Could not save. Please try again.', true);
      }
    });
  };

  const onEdit = () => {
    if (!current.current.profile) return;
    setEditing(true);
    setFormConsent(false);
    setPrivacyAgreed(false);
    setTermsAgreed(false);
    current.current.role = current.current.dbRole || current.current.role;
    setRoleState(setRole(current.current.role));
    fillAccount(current.current.profile, (current.current.user && current.current.user.user_metadata) || {}, current.current.role);
    const restored = restoreDraft(current.current.user && current.current.user.id);
    if (!restored) setDraftNote('');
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
    setEditing(false);
    current.current.role = current.current.dbRole || current.current.role;
    setRoleState(setRole(current.current.role));
    const meta = (current.current.user && current.current.user.user_metadata) || {};
    fillAccount(current.current.profile, meta, current.current.role);
    setDraftNote('');
    showDetailsCard(current.current.profile, meta, current.current.role, SUCCESS_TEXT[current.current.role]);
    setTimeout(() => { if (editRef.current) { try { editRef.current.focus(); } catch (e) { /* ignore */ } } }, 0);
  };

  const saveRateCard = () => {
    if (!configured || !current.current.client || !current.current.user) {
      setRcMsg('Login setup in progress.', true);
      return;
    }
    if (!rcConsent) {
      setRcMsg('Please agree to the use of your details before saving.', true);
      return;
    }
    if (!rcPrivacyAgreed || !rcTermsAgreed) {
      setRcMsg('Please agree to the Privacy Policy and Terms of Service to continue.', true);
      return;
    }
    const rc = {
      reel: cleanNum(rcForm.reel),
      story: cleanNum(rcForm.story),
      static_post: cleanNum(rcForm.static_post),
      carousel: cleanNum(rcForm.carousel),
      ugc_video: cleanNum(rcForm.ugc_video),
      live_session: cleanNum(rcForm.live_session),
      usage_rights_pct: cleanNum(rcForm.usage_rights_pct),
      whitelisting_pct: cleanNum(rcForm.whitelisting_pct),
      barter: rcForm.barter === 'yes' ? 'yes' : 'no',
      notes: cleanText(rcForm.notes, 240)
    };

    setRcSaving(true);
    setRcMsg('');
    const isMissingColumn = (err) => {
      const code = err && err.code ? String(err.code) : '';
      const msg = err && err.message ? String(err.message) : '';
      if (code === '42703' || code === 'PGRST204') return true;
      return /rate_card/i.test(msg) && /column|schema cache/i.test(msg);
    };

    current.current.client.from(TABLES.influencer).update({ rate_card: rc }).eq('id', current.current.user.id).select('*').maybeSingle()
      .then((res) => {
        if (res.error) throw res.error;
        if (!res.data) {
          const base = current.current.profile || {};
          const row = {
            id: current.current.user.id,
            email: current.current.user.email || base.email || '',
            name: base.name || '',
            avatar_url: base.avatar_url || '',
            instagram_handle: base.instagram_handle || '',
            city: base.city || '',
            niche: base.niche || '',
            rate_card: rc
          };
          return current.current.client.from(TABLES.influencer).upsert(row, { onConflict: 'id' }).select('*').maybeSingle();
        }
        return res;
      })
      .then((res) => {
        if (res && res.error) throw res.error;
        setRcSaving(false);
        setRateCard(rc);
        setRcEditing(false);
        setRcColumnMissing(false);
        const row = res && res.data ? res.data : null;
        if (row) {
          setProfile(row);
          current.current.profile = row;
          hydrateRateCard(row, current.current.user);
        } else {
          const prof = current.current.profile ? { ...current.current.profile, rate_card: rc } : null;
          if (prof) { setProfile(prof); current.current.profile = prof; }
        }
        setRcMsg('Rate card saved.');
        setRcStatusError(false);
      })
      .catch((err) => {
        setRcSaving(false);
        if (isMissingColumn(err)) {
          try { window.localStorage.setItem('heck-rate-card-' + current.current.user.id, JSON.stringify(rc)); } catch (e) { /* ignore */ }
          setRateCard(rc);
          setRcEditing(false);
          setRcColumnMissing(true);
          setRcMsg('Saved on this device. Online saving will activate shortly.');
          setRcStatusError(false);
          const prof = current.current.profile ? { ...current.current.profile, rate_card: rc } : null;
          if (prof) { setProfile(prof); current.current.profile = prof; }
        } else {
          setRcMsg('Could not save your rate card. Please try again.', true);
          setRcStatusError(true);
        }
      });
  };

  const cancelRateCardEdit = () => {
    setRcEditing(false);
    setRcForm(mapRcToForm(rateCard));
    setRcMsg('');
    setRcStatusError(false);
    setRcConsent(false);
    setRcPrivacyAgreed(false);
    setRcTermsAgreed(false);
  };

  const runLogout = (btn) => {
    if (!current.current.client) {
      window.location.href = '/';
      return;
    }
    if (btn) btn.disabled = true;
    setAccountStatus('Logging out\\u2026');
    current.current.client.auth.signOut().then((res) => {
      if (btn) btn.disabled = false;
      if (res && res.error) {
        setAccountStatus('Could not log out. Please try again.', true);
        return;
      }
      window.location.href = '/';
    }).catch((err) => {
      if (btn) btn.disabled = false;
      setAccountStatus('Could not log out. Please try again.', true);
    });
  };

  const currentRole = current.current.role || role;
  const meta = (user && user.user_metadata) || {};
  const displayName = profile ? (cleanText(profile.name, 60) || cleanText(meta.full_name, 60) || cleanText(meta.name, 60) || '') : '';
  const handleValue = profile ? cleanText(profile.instagram_handle, 40) : '';
  const kind = profile ? (currentRole === 'business' ? cleanText(profile.business_type, 60) : cleanText(profile.niche, 60)) : '';

  const detailsName = displayName || 'Heck Media member';
  const initialsSource = String(displayName || (profile && profile.email) || 'HM').replace(/@.*$/, '').trim();
  const initialsParts = initialsSource.split(/[\\s._-]+/).filter(Boolean);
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

  /* Autosave draft. */
  useEffect(() => {
    if (phase !== 'signedIn' || view !== 'form') return;
    const uid = user && user.id;
    if (!uid) return;
    if (hasSubmittedProfile(profile, currentRole) && !editing) return;
    if (JSON.stringify(form) === JSON.stringify(initialFormRef.current)) return;
    const draft = { ...form };
    delete draft.contactEmail;
    delete draft.whatsapp;
    try {
      window.localStorage.setItem('heck-account-draft-' + uid, JSON.stringify(draft));
      setDraftNote('Draft saved on this device');
    } catch (e) { /* ignore */ }
  }, [form, phase, view, user, profile, currentRole, editing]);

  /* Unsaved-changes protection: beforeunload. */
  useEffect(() => {
    const isDirty = () => phase === 'signedIn' && view === 'form' && JSON.stringify(form) !== JSON.stringify(initialFormRef.current);
    const handler = (e) => {
      if (isDirty()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [phase, view, form]);

  const tier = suggestTier(rcFollowers);
  const isDirtyForm = () => phase === 'signedIn' && view === 'form' && JSON.stringify(form) !== JSON.stringify(initialFormRef.current);
  const handleLogout = (btn) => {
    if (isDirtyForm()) {
      const ok = window.confirm('You have unsaved changes. Log out anyway?');
      if (!ok) return;
    }
    runLogout(btn);
  };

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
            </div>

            {phase === 'loading' && (
              <div className="account-skeleton" aria-busy="true" aria-live="polite">
                <div className="skeleton-card" aria-hidden="true">
                  <div className="skeleton-bar skeleton-bar--lg" aria-hidden="true"></div>
                  <div className="skeleton-bar" aria-hidden="true"></div>
                  <div className="skeleton-bar skeleton-bar--sm" aria-hidden="true"></div>
                </div>
                <p className="account-loading" id="account-loading" role="status">Checking your login…</p>
              </div>
            )}

            {phase === 'profileError' && (
              <div className="account-card account-login" id="account-profile-error">
                <p className={'account-status is-error'} id="account-profile-error-status" role="status" aria-live="polite">{profileLoadError}</p>
                <div className="account-actions">
                  <button className="btn btn-dark" id="account-retry" type="button" onClick={retryProfileLoad} disabled={retryingProfile}>{retryingProfile ? 'Trying again…' : 'Try again'}</button>
                </div>
              </div>
            )}

            {phase === 'loggedOut' && (
              <div className="account-card account-login" id="account-login">
                <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Log in</p>
                <h2>Log in to Heck Media</h2>

                <SetupNote />

                <GoogleSignInButton
                  mode="login"
                  busy={googleBusy}
                  fallbackHandler={startGoogle}
                  onCredential={handleGoogleCredential}
                />
                <p className={'auth-status' + (authError ? ' is-error' : '')} id="auth-status" role="status" aria-live="polite">{authStatus}</p>

                <div className="auth-divider" id="auth-divider"><span>OR</span></div>

                <form className="account-form" id="account-login-form" noValidate onSubmit={(e) => { e.preventDefault(); (async () => {
                  const emailVal = String(loginEmail || '').trim();
                  if (!emailRe.test(emailVal)) { setLoginStatus('Enter a valid email address.'); setLoginStatusError(true); return; }
                  if (!loginPassword) { setLoginStatus('Please enter your password.'); setLoginStatusError(true); return; }
                  if (!configured) { setLoginStatus(SETUP_TEXT); setLoginStatusError(true); return; }
                  setLoginBusy(true);
                  setLoginStatus('');
                  setLoginStatusError(false);
                  try {
                    const client = await getClient();
                    const { error } = await client.auth.signInWithPassword({ email: emailVal, password: loginPassword });
                    if (error) throw error;
                  } catch (err) {
                    setLoginStatus('Something went wrong. Please try again.');
                    setLoginStatusError(true);
                  } finally {
                    setLoginBusy(false);
                  }
                })(); }}>
                  <div className="field">
                    <label htmlFor="account-login-email">Email</label>
                    <input id="account-login-email" name="email" type="email" maxLength={254} autoComplete="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="account-login-password">Password</label>
                    <div className="password-row">
                      <input id="account-login-password" name="password" type={showLoginPassword ? 'text' : 'password'} autoComplete="current-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowLoginPassword((v) => !v)}>{showLoginPassword ? 'Hide' : 'Show'}</button>
                    </div>
                  </div>
                  <div className="account-actions">
                    <button className="btn btn-dark" id="account-login-submit" type="submit" disabled={loginBusy}>{loginBusy ? 'Logging in…' : 'Log in'}</button>
                    <button className="btn btn-outline" id="account-forgot" type="button" disabled={loginBusy} onClick={async () => {
                      const emailVal = String(loginEmail || '').trim();
                      if (!emailRe.test(emailVal)) { setLoginStatus('Enter a valid email address.'); setLoginStatusError(true); return; }
                      setLoginBusy(true);
                      setLoginStatus('');
                      setLoginStatusError(false);
                      try {
                        const client = await getClient();
                        const { error } = await client.auth.resetPasswordForEmail(emailVal, { redirectTo: ACCOUNT_URL });
                        if (error) throw error;
                        setLoginStatus('If an account exists, a reset link has been sent.');
                        setLoginStatusError(false);
                      } catch (err) {
                        setLoginStatus('Something went wrong. Please try again.');
                        setLoginStatusError(true);
                      } finally {
                        setLoginBusy(false);
                      }
                    }}>Forgot password</button>
                  </div>
                  <p className={'auth-status' + (loginStatusError ? ' is-error' : '')} id="auth-status" role="status" aria-live="polite">{loginStatus}</p>
                </form>

                <p className="micro-note auth-micro"><a href="/?auth=signup">New here? Create an account</a></p>

                <p className="micro-note auth-micro">By continuing you agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</p>
              </div>
            )}

            {phase === 'passwordRecovery' && (
              <div className="account-card account-login" id="account-password-recovery">
                <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Set new password</p>
                <h2>Set a new password</h2>
                <form className="account-form" id="account-recovery-form" noValidate onSubmit={(e) => { e.preventDefault(); (async () => {
                  if (!passwordOk(newPassword)) { setRecoveryStatus('Password must be at least 8 characters with at least one letter and one number.'); setRecoveryStatusError(true); return; }
                  setRecoveryBusy(true);
                  setRecoveryStatus('');
                  setRecoveryStatusError(false);
                  try {
                    const client = current.current.client || await getClient();
                    const { error } = await client.auth.updateUser({ password: newPassword });
                    if (error) throw error;
                    const { data } = await client.auth.getSession();
                    const session = data && data.session;
                    recoveryPendingRef.current = false;
                    if (session && session.user) {
                      await handleSignedIn(client, session);
                    } else {
                      setPhase('loggedOut');
                    }
                  } catch (err) {
                    setRecoveryStatus('Something went wrong. Please try again.');
                    setRecoveryStatusError(true);
                  } finally {
                    setRecoveryBusy(false);
                  }
                })(); }}>
                  <div className="field">
                    <label htmlFor="account-new-password">New password</label>
                    <div className="password-row">
                      <input id="account-new-password" name="new_password" type={showNewPassword ? 'text' : 'password'} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowNewPassword((v) => !v)}>{showNewPassword ? 'Hide' : 'Show'}</button>
                    </div>
                  </div>
                  <div className="account-actions">
                    <button className="btn btn-dark" id="account-set-password" type="submit" disabled={recoveryBusy}>{recoveryBusy ? 'Saving…' : 'Set new password'}</button>
                  </div>
                  <p className={'auth-status' + (recoveryStatusError ? ' is-error' : '')} id="recovery-status" role="status" aria-live="polite">{recoveryStatus}</p>
                </form>
              </div>
            )}

            {phase === 'signedIn' && (
              <div className="account-wrap" id="account-panel">
                {/* FORM VIEW */}
                <div className="account-card" id="account-form-card" hidden={view !== 'form'}>
                  <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Your account</p>
                  <div className="account-head">
                    {profile && profile.avatar_url && <img className="account-avatar" id="account-avatar" alt="Your profile photo" width="56" height="56" src={profile.avatar_url} />}
                    <div>
                      <h2 id="account-title">Hello, <span id="account-name">{formName}</span></h2>
                      <p className="account-role" id="account-role">{currentRole === 'business' ? 'Business account' : 'Influencer account'}</p>
                    </div>
                  </div>
                  <p className="account-email" id="account-email">{profile ? (profile.email || '') : ''}</p>
                  <p className="account-help" id="account-help">{helpText}</p>
                  {draftNote && <p className="micro-note" id="account-draft-note" role="status" aria-live="polite">{draftNote}</p>}

                  <form className="account-form" id="account-form" noValidate onSubmit={onSubmit}>
                    <div className="form-grid">
                      <div className="field" style={{ gridColumn: '1 / -1' }}>
                        <span className="field-label" id="account-category-label">Account type <span className="req" aria-hidden="true">*</span></span>
                        <RoleChoices role={role} onChange={onCategoryChange} prefix="account-form-" />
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
                          onBlur={blurField('handle')}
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
                      <div className="field" hidden={currentRole === 'business'}>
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
                        <label htmlFor="account-business-name">Business name <span className="req" aria-hidden="true">*</span></label>
                        <input
                          id="account-business-name"
                          name="business_name"
                          type="text"
                          maxLength={60}
                          placeholder="e.g. your cafe name"
                          autoComplete="organization"
                          required
                          aria-required="true"
                          aria-describedby="account-business-name-error"
                          aria-invalid={errors.businessName ? 'true' : undefined}
                          value={form.businessName}
                          onChange={onField('businessName')}
                          ref={businessNameRef}
                        />
                        <span className="field-error" id="account-business-name-error" role="alert" hidden={!errors.businessName}>{errors.businessName}</span>
                      </div>
                      <div className="field" data-role-field="business" hidden={currentRole !== 'business'}>
                        <label htmlFor="account-business-category">Business category <span className="req" aria-hidden="true">*</span></label>
                        <select
                          id="account-business-category"
                          name="business_category"
                          required
                          aria-required="true"
                          aria-describedby="account-business-category-error"
                          aria-invalid={errors.businessCategory ? 'true' : undefined}
                          value={form.businessCategory}
                          onChange={onField('businessCategory')}
                          ref={businessCategoryRef}
                        >
                          <option value="">Select category</option>
                          {BUSINESS_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <span className="field-error" id="account-business-category-error" role="alert" hidden={!errors.businessCategory}>{errors.businessCategory}</span>
                      </div>
                      <div className="field" data-role-field="business" hidden={currentRole !== 'business'}>
                        <label htmlFor="account-state">State <span className="req" aria-hidden="true">*</span></label>
                        <SearchableSelect
                          id="account-state"
                          value={form.state}
                          onChange={(v) => setForm((f) => ({ ...f, state: v, citySelect: '', cityOther: '' }))}
                          options={ALL_REGIONS.map((s) => ({ value: s, label: s }))}
                          placeholder="Search state / UT"
                          error={errors.state}
                        />
                        <input type="hidden" ref={stateRef} />
                        <span className="field-error" id="account-state-error" role="alert" hidden={!errors.state}>{errors.state}</span>
                      </div>
                      <div className="field" data-role-field="business" hidden={currentRole !== 'business'}>
                        <label htmlFor="account-city-select">City <span className="req" aria-hidden="true">*</span></label>
                        <SearchableSelect
                          id="account-city-select"
                          value={form.citySelect}
                          onChange={(v) => setForm((f) => ({ ...f, citySelect: v }))}
                          options={[...citiesForState(form.state).map((c) => ({ value: c, label: c })), { value: 'Other — type my city', label: 'Other — type my city' }]}
                          placeholder={form.state ? 'Search city' : 'Select state first'}
                          error={errors.city}
                          disabled={!form.state}
                        />
                        <input type="hidden" ref={cityRef} />
                        {form.citySelect === 'Other — type my city' && (
                          <input
                            id="account-city-other"
                            name="city_other"
                            type="text"
                            maxLength={40}
                            placeholder="Type your city"
                            autoComplete="address-level2"
                            style={{ marginTop: '0.5rem' }}
                            value={form.cityOther}
                            onChange={onField('cityOther')}
                            ref={cityRef}
                          />
                        )}
                        <span className="field-error" id="account-city-error" role="alert" hidden={!errors.city}>{errors.city}</span>
                      </div>
                      <div className="field" data-role-field="business" hidden={currentRole !== 'business'}>
                        <label htmlFor="account-contact-email">Contact email <span className="req" aria-hidden="true">*</span></label>
                        <input
                          id="account-contact-email"
                          name="contact_email"
                          type="email"
                          maxLength={120}
                          placeholder="you@example.com"
                          autoComplete="email"
                          required
                          aria-required="true"
                          aria-describedby="account-contact-email-error"
                          aria-invalid={errors.contactEmail ? 'true' : undefined}
                          value={form.contactEmail}
                          onChange={onField('contactEmail')}
                          onBlur={blurField('contactEmail')}
                          ref={contactEmailRef}
                        />
                        <span className="field-error" id="account-contact-email-error" role="alert" hidden={!errors.contactEmail}>{errors.contactEmail}</span>
                      </div>
                      <div className="field" data-role-field="business" hidden={currentRole !== 'business'}>
                        <label htmlFor="account-whatsapp">WhatsApp number (optional)</label>
                        <input
                          id="account-whatsapp"
                          name="whatsapp_number"
                          type="tel"
                          inputMode="tel"
                          maxLength={16}
                          placeholder="10-digit mobile, +91 optional"
                          autoComplete="tel"
                          aria-describedby="account-whatsapp-error"
                          aria-invalid={errors.whatsapp ? 'true' : undefined}
                          value={form.whatsapp}
                          onChange={onField('whatsapp')}
                          onBlur={blurField('whatsapp')}
                          ref={whatsappRef}
                        />
                        <span className="field-error" id="account-whatsapp-error" role="alert" hidden={!errors.whatsapp}>{errors.whatsapp}</span>
                      </div>
                    </div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}>
                      <label className="auth-checkbox">
                        <input type="checkbox" checked={formConsent} onChange={(e) => setFormConsent(e.target.checked)} required aria-required="true" disabled={busy} />
                        <span>I agree that Heck Media may use my details for my report/audit and campaign contact{currentRole === 'influencer' ? ', and may share my rate card with brands for deals' : ''}. Read <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</span>
                      </label>
                    </div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}>
                      <p className="field-label">Before you save</p>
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
                    </div>
                    <div className="account-actions">
                      <button className="btn btn-dark" id="account-save" type="submit" disabled={busy}>{saveLabel || submitDefault}</button>
                      <button className="btn btn-outline" id="account-cancel" type="button" hidden={!profile || !hasSubmittedProfile(profile, currentRole)} onClick={onCancel}>Cancel</button>
                      <a className="btn btn-outline" id="account-pricing" href="/pricing">Pricing</a>
                      <button className="btn btn-outline" id="account-logout" type="button" onClick={(e) => handleLogout(e.currentTarget)}>Log out</button>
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
                      <img className="account-avatar details-avatar" id="details-avatar" alt="Your profile photo" width="64" height="64" src={profile.avatar_url} />
                    ) : (
                      <span className="account-avatar details-avatar details-initials" id="details-initials" aria-hidden="true">{initials}</span>
                    )}
                    <div className="details-hero-text">
                      <h2 id="details-name">{detailsName}</h2>
                      <p className="account-role" id="details-role">{currentRole === 'business' ? 'Business account' : 'Influencer account'}</p>
                      <p className="details-handle">
                        <a
                          id="details-handle-link"
                          href={handleValue ? 'https://instagram.com/' + encodeURIComponent(handleValue) : 'https://instagram.com/heckmedia.in'}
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
                    {currentRole === 'business' ? (
                      <>
                        <div><dt>Business name</dt><dd id="details-business-name">{(profile && cleanText(profile.business_name, 60)) || '—'}</dd></div>
                        <div><dt>Business category</dt><dd id="details-business-category">{(profile && cleanText(profile.business_category || profile.business_type, 60)) || '—'}</dd></div>
                        <div><dt>State</dt><dd id="details-state">{(profile && cleanText(profile.state, 60)) || '—'}</dd></div>
                        <div><dt>City</dt><dd id="details-city">{(profile && cleanText(profile.city, 40)) || '—'}</dd></div>
                        <div><dt>Contact email</dt><dd id="details-contact-email">{(profile && cleanText(profile.contact_email, 120)) || '—'}</dd></div>
                        <div><dt>WhatsApp</dt><dd id="details-whatsapp">{(profile && (profile.whatsapp_number || '—')) || '—'}</dd></div>
                        <div><dt>Instagram handle</dt><dd id="details-handle">{handleValue ? '@' + handleValue : '—'}</dd></div>
                        <div><dt>Status</dt><dd id="details-status">{dateText ? 'Submitted on ' + dateText : 'Submitted'}</dd></div>
                      </>
                    ) : (
                      <>
                        <div><dt id="details-kind-label">Niche</dt><dd id="details-kind">{kind || '—'}</dd></div>
                        <div><dt>City</dt><dd id="details-city">{(profile && cleanText(profile.city, 40)) || '—'}</dd></div>
                        <div><dt>Email</dt><dd id="details-email">{profile ? (profile.email || (user && user.email) || '—') : '—'}</dd></div>
                        <div><dt>Status</dt><dd id="details-status">{dateText ? 'Submitted on ' + dateText : 'Submitted'}</dd></div>
                      </>
                    )}
                  </dl>

                  {currentRole === 'influencer' && (
                    <div className="rate-card-section" id="rate-card-section">
                      <h3>My Rate Card</h3>
                      <p className="micro-note">Heck Media uses this to pitch you to brands. Private to your account for now.</p>

                      {!rcEditing ? (
                        <>
                          {!hasRateCard(rateCard) ? (
                            <div className="account-report-note" id="rate-card-empty">
                              <p>You haven't set your rates yet — brands see a clear rate card as professional. Add yours.</p>
                              <div className="account-actions">
                                <button className="btn btn-dark" id="rate-card-edit" type="button" onClick={() => { setRcEditing(true); setRcMsg(''); setRcConsent(false); setRcPrivacyAgreed(false); setRcTermsAgreed(false); }}>Edit rate card</button>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <dl className="details-list">
                                <div><dt>Instagram handle</dt><dd>{handleValue ? '@' + handleValue : '—'}</dd></div>
                                <div><dt>Niche</dt><dd>{kind || '—'}</dd></div>
                                <div><dt>City</dt><dd>{(profile && cleanText(profile.city, 40)) || '—'}</dd></div>
                                <div><dt>Reel</dt><dd>{money(rateCard.reel)}</dd></div>
                                <div><dt>Story (per story)</dt><dd>{money(rateCard.story)}</dd></div>
                                <div><dt>Static post</dt><dd>{money(rateCard.static_post)}</dd></div>
                                <div><dt>Carousel</dt><dd>{money(rateCard.carousel)}</dd></div>
                                <div><dt>UGC video (no posting)</dt><dd>{money(rateCard.ugc_video)}</dd></div>
                                <div><dt>Live session</dt><dd>{money(rateCard.live_session)}</dd></div>
                                <div><dt>Usage rights add-on</dt><dd>{pct(rateCard.usage_rights_pct)}</dd></div>
                                <div><dt>Whitelisting/boosting add-on</dt><dd>{pct(rateCard.whitelisting_pct)}</dd></div>
                                <div><dt>Barter accepted</dt><dd>{rateCard.barter === 'yes' ? 'Yes' : 'No'}</dd></div>
                                {rateCard.notes ? <div><dt>Notes</dt><dd>{rateCard.notes}</dd></div> : null}
                              </dl>
                              {rcColumnMissing && <p className="micro-note">Saved on this device. Online saving will activate shortly.</p>}
                              <div className="account-actions">
                                <button className="btn btn-dark" id="rate-card-edit" type="button" onClick={() => { setRcEditing(true); setRcMsg(''); setRcConsent(false); setRcPrivacyAgreed(false); setRcTermsAgreed(false); }}>Edit rate card</button>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <form className="account-form" id="rate-card-form" noValidate onSubmit={(e) => { e.preventDefault(); saveRateCard(); }}>
                          <div className="form-grid">
                            <div className="field">
                              <label htmlFor="rc-reel">Reel (INR)</label>
                              <input id="rc-reel" type="text" inputMode="numeric" value={rcForm.reel} onChange={(e) => setRcForm((f) => ({ ...f, reel: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-story">Story (per story) (INR)</label>
                              <input id="rc-story" type="text" inputMode="numeric" value={rcForm.story} onChange={(e) => setRcForm((f) => ({ ...f, story: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-static">Static post (INR)</label>
                              <input id="rc-static" type="text" inputMode="numeric" value={rcForm.static_post} onChange={(e) => setRcForm((f) => ({ ...f, static_post: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-carousel">Carousel (INR)</label>
                              <input id="rc-carousel" type="text" inputMode="numeric" value={rcForm.carousel} onChange={(e) => setRcForm((f) => ({ ...f, carousel: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-ugc">UGC video, no posting (INR)</label>
                              <input id="rc-ugc" type="text" inputMode="numeric" value={rcForm.ugc_video} onChange={(e) => setRcForm((f) => ({ ...f, ugc_video: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-live">Live session (optional) (INR)</label>
                              <input id="rc-live" type="text" inputMode="numeric" value={rcForm.live_session} onChange={(e) => setRcForm((f) => ({ ...f, live_session: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-usage">Usage rights add-on % (optional)</label>
                              <input id="rc-usage" type="text" inputMode="numeric" value={rcForm.usage_rights_pct} onChange={(e) => setRcForm((f) => ({ ...f, usage_rights_pct: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-white">Whitelisting/boosting add-on % (optional)</label>
                              <input id="rc-white" type="text" inputMode="numeric" value={rcForm.whitelisting_pct} onChange={(e) => setRcForm((f) => ({ ...f, whitelisting_pct: e.target.value }))} />
                            </div>
                            <div className="field">
                              <label htmlFor="rc-barter">Barter accepted?</label>
                              <select id="rc-barter" value={rcForm.barter} onChange={(e) => setRcForm((f) => ({ ...f, barter: e.target.value }))}>
                                <option value="no">No</option>
                                <option value="yes">Yes</option>
                              </select>
                            </div>
                            <div className="field" style={{ gridColumn: '1 / -1' }}>
                              <label htmlFor="rc-notes">Notes (optional, short)</label>
                              <textarea id="rc-notes" maxLength={240} value={rcForm.notes} onChange={(e) => setRcForm((f) => ({ ...f, notes: e.target.value }))} />
                              <p className="micro-note">Do not share personal data in notes.</p>
                            </div>
                          </div>

                          <div className="rate-card-suggest">
                            <p className="eyebrow"><span className="dot" aria-hidden="true"></span>Suggested range — you decide your price</p>
                            <div className="form-grid">
                              <div className="field">
                                <label htmlFor="rc-followers">Follower count (optional)</label>
                                <input id="rc-followers" type="text" inputMode="numeric" value={rcFollowers} onChange={(e) => setRcFollowers(e.target.value)} />
                              </div>
                              <div className="field">
                                <label htmlFor="rc-views">Median reel views (optional)</label>
                                <input id="rc-views" type="text" inputMode="numeric" value={rcViews} onChange={(e) => setRcViews(e.target.value)} />
                              </div>
                            </div>
                            {tier ? (
                              <p><strong>{tier.name} ({tier.note})</strong>: {tier.range}.</p>
                            ) : (
                              <p>Enter your follower count to see a suggested reel range.</p>
                            )}
                            <p className="micro-note">Usage and whitelisting typically add +30–100%. Price by median reel views, not followers. Keep creator, agency and usage fees separate. Ranges are a guide, not guaranteed income.</p>
                          </div>

                          <div className="field" style={{ gridColumn: '1 / -1' }}>
                            <label className="auth-checkbox">
                              <input type="checkbox" checked={rcConsent} onChange={(e) => setRcConsent(e.target.checked)} required aria-required="true" disabled={rcSaving} />
                              <span>I agree that Heck Media may use my details for my report/audit and campaign contact, and may share my rate card with brands for deals. Read <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</span>
                            </label>
                          </div>
                          <div className="field" style={{ gridColumn: '1 / -1' }}>
                            <p className="field-label">Before you save</p>
                            <div className="consent-checklist">
                              <label className="auth-checkbox">
                                <input
                                  type="checkbox"
                                  checked={rcPrivacyAgreed}
                                  onChange={(e) => setRcPrivacyAgreed(e.target.checked)}
                                  aria-label="I agree to the Privacy Policy"
                                  required
                                  aria-required="true"
                                  disabled={rcSaving}
                                />
                                <span>I agree to the <a href="/privacy" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Privacy Policy</a></span>
                              </label>
                              <label className="auth-checkbox">
                                <input
                                  type="checkbox"
                                  checked={rcTermsAgreed}
                                  onChange={(e) => setRcTermsAgreed(e.target.checked)}
                                  aria-label="I agree to the Terms of Service"
                                  required
                                  aria-required="true"
                                  disabled={rcSaving}
                                />
                                <span>I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Terms of Service</a></span>
                              </label>
                            </div>
                          </div>
                          <div className="account-actions">
                            <button className="btn btn-dark" id="rate-card-save" type="submit" disabled={rcSaving}>{rcSaving ? 'Saving…' : 'Save rate card'}</button>
                            <button className="btn btn-outline" id="rate-card-cancel" type="button" onClick={cancelRateCardEdit}>Cancel</button>
                          </div>
                          <p className={'account-status' + (rcStatusError ? ' is-error' : '')} id="rate-card-status" role="status" aria-live="polite">{rcStatus}</p>
                        </form>
                      )}
                    </div>
                  )}

                  {!privateNotice && !(profile && profile.report_status === 'report_sent') && (
                    <div className="account-report-note" id="account-report-preparing">
                      <p>Your one-time free analytics report is being prepared and will arrive in your Instagram DM.</p>
                    </div>
                  )}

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
                    <p className="private-notice-follow">Follow @heckmedia.in so we can reply to your DM.</p>
                    <a className="btn btn-dark private-notice-btn" href="https://ig.me/m/heckmedia.in" target="_blank" rel="noopener noreferrer">Send screenshots in Instagram DM</a>
                  </div>

                  {saveColumnMissing && (
                    <p className="micro-note" id="save-column-missing-note">Some fields may not be stored yet. They will activate shortly.</p>
                  )}

                  <div className="account-actions">
                    <button className="btn btn-dark" id="account-edit" type="button" onClick={onEdit} ref={editRef}>Edit</button>
                    <a className="btn btn-outline" id="account-pricing-details" href="/pricing">Pricing</a>
                    <button className="btn btn-outline" id="account-logout-details" type="button" onClick={(e) => handleLogout(e.currentTarget)}>Log out</button>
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