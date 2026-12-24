# Heck Media — Ai Powered influencer Management Agency

Heck Media website rebuilt as a React + Vite front end with an Express API, deployed to Vercel. Content, design, pricing, links, chatbot answers, and SEO metadata match the live site. Supabase login and profile tables stay the same.

## Architecture

```
client/          React + Vite front end
  index.html     SEO meta, Open Graph, Twitter cards, JSON-LD
  public/        robots.txt, sitemap.xml, llms.txt, assets/ (logo, og-image)
  src/
    main.jsx     React entry
    App.jsx      Simple pathname routing: / and /account
    styles.css   Site styles (same as live site)
    components/  Landing, Account, Header, AuthModal, ChatBot
    lib/         supabase client, chatbot answers, reveal hook
server/          Express app + routes + optional Mongo model
  app.js         Express app: helmet, cors, rate limit, /api routes, static dist
  routes/checkHandle.js  GET /api/check-handle (ported from live site)
  models/Profile.js      Mongoose schema (optional MongoDB mirror)
  db.js          Connects MongoDB only if MONGODB_URI is set
  index.js       Local server: dist + API
api/index.js     Vercel serverless entry. Exports the Express app.
vercel.json      Build, rewrites, headers, function maxDuration
```

## Features

- **Landing page (`/`)**: all live sections — hero with 3D cards and gold dust, trust strip, swipe cards, creators, brands, how it works, pricing (20% / 25% and example maths), plans and packages, proof and examples, niches, about, link hub, FAQ, final call to action. Login and sign up modal. Links: JOIN `https://ig.me/m/heckmedia.in?text=JOIN`, BRAND `https://ig.me/m/heckmedia.in?text=BRAND`.
- **Account page (`/account`)**: Google sign-in via Supabase with an account type selector (Influencer / Business). Profile rows use `profiles_influencers` and `profiles_businesses`. Public / Private selector, private account notice with DM screenshots button, details card with Edit and Log out. Success messages match the live site. Column-missing fallback still works if `submitted_at` / `report_status` are not in the table yet.
- **Chatbot**: same guided prewritten answers, guardrails, and suggestion flow. No external API.
- **API**:
  - `GET /api/health` → `{ ok, service, time }`
  - `GET /api/check-handle?username=<handle>` → `{ username, is_private, exists }` (`null` means could not verify; never guesses). Ported per-IP token bucket (10 requests/minute, `429` + `Retry-After`), 10-minute cache, 3s timeout, strict handle check.
- **MongoDB (optional)**: `server/models/Profile.js` mirrors a profile (role, handle, niche, businessType, city, reportStatus, timestamps). The app only connects when `MONGODB_URI` is set, and runs fully without it. Supabase stays the primary profile store.
- **SEO**: title, meta description, canonical, Open Graph, Twitter card, and JSON-LD (`Organization`, `WebPage`, `BreadcrumbList`, `WebSite`, `Service`, `FAQPage`). `robots.txt` disallows `/account`; `sitemap.xml`, `llms.txt` are served from `client/public`.

## Environment variables

Copy values into `.env` (not committed) or set them in Vercel → Project → Settings → Environment Variables.

| Name | Required | Where | Notes |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | No (has public default) | client build | Supabase project URL. Default is the live project `https://xdpbarrqqasmsnwtkryi.supabase.co`. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | No (has public default) | client build | Supabase publishable (anon) key. Never use the service role key. |
| `MONGODB_URI` | No | server | Enables MongoDB. Leave unset to run on Supabase only. |
| `PORT` | No | local server | Local port, default `3000`. |

The client defaults are public values from the live site's `config.js`. Set the env vars to point at another Supabase project. Keep the Supabase tables (`schema.sql`) and Google provider enabled in the same project. Set the Google redirect URL in Supabase to `<your-domain>/account` and `http://localhost:5173/account`.

## Run locally

```bash
npm install
npm run dev       # Vite dev server at http://localhost:5173 (proxies /api to :3000)
npm run build     # Vite build to ./dist
npm start         # Express server at http://localhost:3000 serving dist + /api
```

For local full-stack testing, run `npm run build` then `npm start`. Then open `http://localhost:3000` and `http://localhost:3000/account`.

Quick API checks:

```bash
curl http://localhost:3000/api/health
curl "http://localhost:3000/api/check-handle?username=heckmedia.in"
curl -i "http://localhost:3000/api/check-handle?username=bad handle"
```

## Deploy with Vercel

1. Import this folder as a Vercel project.
2. Vercel reads `vercel.json`: build command `npm run build`, output directory `dist`, rewrites `/api/*` to `/api/index.js`, SPA fallback to `index.html` for non-API paths, security headers, and `maxDuration: 10` for the API function.
3. Add env vars in the Vercel dashboard if you need to override the Supabase defaults or enable MongoDB.
4. Add the production `/account` URL to Supabase → Authentication → URL Configuration → Redirect URLs.

## Notes

- The site does not display "Patna" and does not show fake proof or invented client results. Example numbers are labelled illustrative.
- `/account` is a client route. Vercel rewrites non-API paths to `index.html`; local Express serves `dist/index.html` for unmatched paths.
- `styles.css` is copied from the live site, so visual design stays the same.
