/* Heck Media — Express app.
 * Shared by the local server (server/index.js) and Vercel (api/index.js).
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const checkHandle = require('./routes/checkHandle');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
const ALLOWED_ORIGINS = [
  'https://heckmedia.in',
  'https://www.heckmedia.in',
  'https://heck-media.vercel.app',
  'http://localhost:5173'
];
app.use(cors({
  origin: function (origin, cb) {
    if (!origin) return cb(null, true);
    if (ALLOWED_ORIGINS.indexOf(origin) !== -1) return cb(null, true);
    return cb(null, false);
  },
  methods: ['GET', 'HEAD', 'OPTIONS'],
  credentials: false
}));
app.use(express.json({ limit: '32kb' }));

/* JSON parse / body size errors must be handled immediately after express.json(),
 * otherwise they fall through and surface as 500. Keep detail out of responses. */
app.use(function (err, req, res, next) {
  if (err && (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400))) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request too large' });
  }
  return next(err);
});

/* General API limiter. The check-handle route keeps its own stricter
 * 10 req/min token bucket with Retry-After. */
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', apiLimiter);

app.get('/api/health', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    service: 'heck-media-api',
    time: new Date().toISOString()
  });
});

app.get('/api/check-handle', checkHandle);
app.all('/api/check-handle', checkHandle);

/* Unknown API routes return JSON instead of the SPA shell. */
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/* Serve the Vite build locally. On Vercel, static files are served by the platform. */
const distDir = path.join(__dirname, '..', 'dist');
app.use(express.static(distDir));
app.get('*', (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

/* Generic error handler: no stack or internal detail. */
app.use(function (err, req, res, next) {
  return res.status(500).json({ error: 'Server error' });
});

module.exports = app;
