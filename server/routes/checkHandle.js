/* Heck Media — private/public Instagram handle check.
 *
 * GET /api/check-handle?username=<handle>
 * Returns JSON: { username, is_private: true|false|null, exists: true|false|null }
 * null means "could not verify". This handler never guesses.
 *
 * Ported from the live site's api/check-handle.js:
 * - per-IP in-memory token bucket (10 requests/minute/IP, then 429 + Retry-After)
 * - successful results cached in-memory for 10 minutes per username
 * - 3s upstream timeout, GET only, strict handle validation
 * - Cache-Control: no-store for errors, cacheable success for valid results
 * - generic error JSON with no stack or internal detail
 */

var HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;
var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
var APP_ID = '936619743392459';
var FETCH_TIMEOUT_MS = 3000;

var RATE_LIMIT = 10;
var RATE_WINDOW_MS = 60 * 1000;
var CACHE_TTL_MS = 10 * 60 * 1000;
var MAX_BUCKETS = 5000;
var MAX_CACHE_ENTRIES = 5000;

var buckets = new Map();
var cache = new Map();

function fetchWithTimeout(url, headers) {
  if (typeof AbortController === 'undefined') {
    return fetch(url, { headers: headers });
  }
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, FETCH_TIMEOUT_MS);
  return fetch(url, { headers: headers, signal: controller.signal }).then(function (res) {
    clearTimeout(timer);
    return res;
  }, function (err) {
    clearTimeout(timer);
    throw err;
  });
}

function pruneMap(map, max) {
  if (map.size <= max) return;
  var now = Date.now();
  map.forEach(function (value, key) {
    var stale = value.expiresAt != null
      ? value.expiresAt <= now
      : now - value.updatedAt > RATE_WINDOW_MS;
    if (stale) map.delete(key);
  });
  while (map.size > max) {
    var first = map.keys().next();
    if (first.done) break;
    map.delete(first.value);
  }
}

function getClientIp(req) {
  var xff = req && req.headers ? req.headers['x-forwarded-for'] : '';
  if (Array.isArray(xff)) xff = xff[0];
  var ip = String(xff || '').split(',')[0].trim();
  if (!ip && req && req.headers) {
    ip = String(req.headers['x-real-ip'] || '').trim();
  }
  if (!ip && req && req.socket && req.socket.remoteAddress) {
    ip = String(req.socket.remoteAddress);
  }
  return ip || 'unknown';
}

function takeToken(ip) {
  var now = Date.now();
  var bucket = buckets.get(ip);
  if (!bucket) {
    buckets.set(ip, { tokens: RATE_LIMIT - 1, updatedAt: now });
    pruneMap(buckets, MAX_BUCKETS);
    return { allowed: true, retryAfter: 0 };
  }
  var refill = ((now - bucket.updatedAt) / RATE_WINDOW_MS) * RATE_LIMIT;
  bucket.tokens = Math.min(RATE_LIMIT, bucket.tokens + refill);
  bucket.updatedAt = now;
  if (bucket.tokens < 1) {
    var missing = 1 - bucket.tokens;
    var retryAfter = Math.max(1, Math.ceil((missing * RATE_WINDOW_MS) / RATE_LIMIT / 1000));
    return { allowed: false, retryAfter: retryAfter };
  }
  bucket.tokens -= 1;
  return { allowed: true, retryAfter: 0 };
}

function getCached(username) {
  var key = username.toLowerCase();
  var entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.result;
}

function setCached(username, result) {
  cache.set(username.toLowerCase(), {
    result: { username: result.username, is_private: result.is_private, exists: result.exists },
    expiresAt: Date.now() + CACHE_TTL_MS
  });
  pruneMap(cache, MAX_CACHE_ENTRIES);
}

async function checkHandle(username) {
  var out = { username: username, is_private: null, exists: null };

  /* Primary: Instagram web profile info API. */
  try {
    var res = await fetchWithTimeout(
      'https://www.instagram.com/api/v1/users/web_profile_info/?username=' + encodeURIComponent(username),
      {
        'x-ig-app-id': APP_ID,
        'User-Agent': UA,
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    );
    if (res && res.ok) {
      var data = await res.json();
      var user = data && data.data && data.data.user;
      if (user && typeof user.is_private === 'boolean') {
        out.is_private = user.is_private;
        out.exists = true;
        return out;
      }
      /* data.user === null can mean deleted, blocked or rate-limited. Do not guess. */
    }
  } catch (e) {
    /* Timeout or network error: try the HTML fallback. */
  }

  /* Fallback: profile HTML page, look for "is_private":true/false. */
  try {
    var pageRes = await fetchWithTimeout(
      'https://www.instagram.com/' + encodeURIComponent(username) + '/',
      {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    );
    if (pageRes && pageRes.ok) {
      var html = await pageRes.text();
      var match = /"is_private"\s*:\s*(true|false)/.exec(String(html || ''));
      if (match) {
        out.is_private = match[1] === 'true';
        out.exists = true;
        return out;
      }
    }
  } catch (e) {
    /* Could not verify. Stay null. */
  }

  return out;
}

/* Express route handler. */
module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  var method = String((req && req.method) || 'GET').toUpperCase();
  if (method !== 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    res.status(405).json({ error: 'Method not allowed', is_private: null, exists: null });
    return;
  }

  var limit = takeToken(getClientIp(req));
  if (!limit.allowed) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', String(limit.retryAfter));
    res.status(429).json({ error: 'Too many requests', is_private: null, exists: null });
    return;
  }

  var raw = req && req.query ? req.query.username : '';
  if (Array.isArray(raw)) raw = raw[0];
  var username = String(raw || '').trim();

  if (!HANDLE_RE.test(username)) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(400).json({
      error: 'Invalid username',
      username: username,
      is_private: null,
      exists: null
    });
    return;
  }

  var cached = getCached(username);
  if (cached) {
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.status(200).json(cached);
    return;
  }

  var result;
  try {
    result = await checkHandle(username);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ username: username, is_private: null, exists: null });
    return;
  }

  if (result && result.exists === true) {
    setCached(username, result);
    res.setHeader('Cache-Control', 'public, max-age=600');
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }
  res.status(200).json(result);
};
