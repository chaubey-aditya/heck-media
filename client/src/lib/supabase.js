/* Public Supabase config — same project as the live site (public URL + publishable key).
 * Vite env vars override the defaults: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY.
 */
import { createClient } from '@supabase/supabase-js';

const DEFAULT_URL = 'https://xdpbarrqqasmsnwtkryi.supabase.co';
const DEFAULT_KEY = 'sb_publishable_JvxGvkBje8peSxsAy9keWA_yGOkVaqu';
const DEFAULT_SUPPORT = 'https://ig.me/m/heckmedia.in';

export const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL || DEFAULT_URL).trim().replace(/\/+$/, '');
export const supabaseKey = String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_KEY).trim();
export const supportUrl = String(import.meta.env.VITE_SUPPORT_URL || DEFAULT_SUPPORT).trim();

const urlOk = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl);
const keyOk = supabaseKey.length > 40 && supabaseKey.indexOf('PASTE_') === -1 && supabaseKey.indexOf('YOUR_') === -1;
export const configured = urlOk && keyOk;

/* Google and email logins always return to the account page.
 * Use /account.html because that address is in the Supabase allowlist.
 */
const ALLOWED_ORIGINS = new Set([
  'https://heckmedia.in',
  'https://www.heckmedia.in',
  'https://heck-media.vercel.app'
]);

function isAllowedOrigin(origin) {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const u = new URL(origin);
    if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
  } catch (e) {
    return false;
  }
  return false;
}

export const ACCOUNT_URL = (isAllowedOrigin(window.location.origin) ? window.location.origin : 'https://heckmedia.in') + '/account.html';

export const ROLE_KEY = 'heck-account-role';
export const TABLES = { influencer: 'profiles_influencers', business: 'profiles_businesses' };
export const SETUP_TEXT = 'Login is temporarily unavailable. Please DM @heckmedia.in on Instagram meanwhile.';

let clientPromise = null;
export function getClient() {
  if (!configured) return Promise.reject(new Error('Login is not configured yet.'));
  if (!clientPromise) {
    clientPromise = Promise.resolve(
      createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce'
        }
      })
    );
  }
  return clientPromise;
}

export function getRole() {
  let saved = '';
  try { saved = window.localStorage.getItem(ROLE_KEY) || ''; } catch (e) { saved = ''; }
  return saved === 'business' ? 'business' : 'influencer';
}

export function setRole(role, save) {
  role = role === 'business' ? 'business' : 'influencer';
  if (save !== false) {
    try { window.localStorage.setItem(ROLE_KEY, role); } catch (e) { /* private mode */ }
  }
  return role;
}

export function cleanText(raw, max) {
  return String(raw || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max || 60);
}

/* Accept @handle, handle, or an Instagram profile URL. Return the bare handle. */
export function parseHandle(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/^https?:\/\//i, '').replace(/^(www\.)?instagram\.com\//i, '');
  s = s.replace(/^@+/, '').replace(/[/?#].*$/, '');
  return s;
}

export const handleRe = /^(?=.*[A-Za-z0-9])[A-Za-z0-9._]{1,30}$/;

export const SUCCESS_TEXT = {
  influencer: 'Submitted successfully. Your free analytics report will be sent to your Instagram DM. Please make sure your DMs are open and follow @heckmedia.in so we can reach you.',
  business: 'Submitted successfully. Your free page audit will be sent to your Instagram DM. Please make sure your DMs are open and follow @heckmedia.in so we can reach you.'
};

export function urlAuthError() {
  const hash = String(window.location.hash || '');
  if (!hash) return '';
  const match = /(^#|&)error_description=([^&]+)/.exec(hash);
  if (!match) return '';
  try {
    return decodeURIComponent(match[2].replace(/\+/g, ' '));
  } catch (e) {
    return 'Login was cancelled or failed.';
  }
}
