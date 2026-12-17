# Deploying MockMate

This guide deploys MockMate on free managed services:

| Piece | Service | What it hosts |
|---|---|---|
| Frontend | **Vercel** (or Netlify) | The static React build from `client/` |
| Backend | **Render** (free web service) | The FastAPI API from `server/` |
| Database | **Neon** (free Postgres) | Users, resumes, interviews, reports, roadmaps |

Nothing in the local workflow changes: without `DATABASE_URL` the backend still uses
`server/mockmate.db`, and without `VITE_API_URL` the client still proxies `/api` to
`http://127.0.0.1:8000`. The repository already contains `render.yaml`,
`client/vercel.json`, `client/netlify.toml` and the production hardening described below.

```
Browser ──► Vercel (React SPA) ──HTTPS/JSON──► Render (FastAPI) ──► Neon Postgres
                                                     │
                                                     └──► Google Gemini API
```

---

## 1. Create the Postgres database (Neon)

1. Sign in at <https://neon.tech> and create a project (choose the region closest to
   your users, for example Singapore or Mumbai).
2. Copy the **direct** connection string (the host without `-pooler`), which looks like:

   ```
   postgresql://neondb_owner:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```

   The backend accepts `postgres://`, `postgresql://` or `postgresql+psycopg://` and
   converts it to the `psycopg` driver automatically. Keep `?sslmode=require`.

3. No manual schema step is needed: the API creates the seven tables on first start
   (`Base.metadata.create_all`). The database starts empty; create accounts through
   the app after deployment.

> The demo account used for the report screenshots (`riya.demo@example.com`) was
> seeded locally and is not copied to production. Register a new account on the live
> site or ask the team to run a seed script against it.

---

## 2. Deploy the backend (Render)

### Option A — Blueprint (recommended)

1. Push this repository to GitHub (the `render.yaml` file must be at the repository root).
2. In Render: **New + → Blueprint**, select the repository and apply.
3. Render reads `render.yaml` and prompts for the values marked `sync: false`:

   | Variable | Value |
   |---|---|
   | `GEMINI_API_KEY` | Your key from <https://aistudio.google.com/apikey> |
   | `DATABASE_URL` | The Neon connection string from step 1 |
   | `CLIENT_ORIGINS` | Your frontend URL (set it after step 3, e.g. `https://mockmate.vercel.app`) |

   `JWT_SECRET` is generated automatically; `ENV=production`, `DISABLE_DOCS=1`,
   `PYTHON_VERSION=3.13.5` and `RATE_LIMIT_AI=120` come from the blueprint.

### Option B — Manual web service

Create a **Web Service** with these settings:

- **Root directory:** `server`
- **Runtime:** Python
- **Build command:** `pip install --upgrade pip && pip install -r requirements.txt`
- **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers`
- **Health check path:** `/api/health`
- **Instance type:** Free

Add the environment variables from the table above, plus:

| Variable | Value |
|---|---|
| `JWT_SECRET` | A long random string, e.g. generate one with `openssl rand -hex 32` or `python -c "import secrets; print(secrets.token_hex(32))"` |
| `PYTHON_VERSION` | `3.13.5` (or the closest 3.13.x / 3.12.x Render currently offers) |
| `ENV` | `production` (the API refuses to start with the default JWT secret when this is set) |
| `DISABLE_DOCS` | `1` (hides `/docs` in public) |
| `RATE_LIMIT_AI` | `120` (optional; Gemini-calling requests per IP per hour) |

If Render reports that the pinned Python version is unavailable, change
`PYTHON_VERSION` to a version Render lists for new services; the code needs Python 3.11+.

When the deploy finishes, open `https://<your-service>.onrender.com/api/health`; it
should return `{"status":"ok","service":"mockmate"}`.

> **Free-plan behaviour:** the service sleeps after 15 minutes without traffic and
> takes roughly 30–60 seconds to wake. Open the health URL a couple of minutes before
> a demo or viva. The first AI call can also take 10–40 seconds.

---

## 3. Deploy the frontend (Vercel or Netlify)

### Vercel

1. **Add New → Project** and import the same GitHub repository.
2. Set **Root Directory** to `client`. Vercel detects Vite and reads `client/vercel.json`
   (build `npm run build`, output `dist`, SPA rewrites to `index.html`).
3. Under **Environment Variables** add:

   | Name | Value | Environments |
   |---|---|---|
   | `VITE_API_URL` | `https://<your-service>.onrender.com/api` | Production |

   Include `/api` at the end. This value is baked in at build time, so changing it
   requires a redeploy.
4. Deploy and note the production URL (for example `https://mockmate.vercel.app`).

### Netlify (alternative)

1. **Add new site → Import an existing project**, select the repository.
2. **Base directory:** `client`. Netlify reads `client/netlify.toml`
   (command `npm run build`, publish `dist`, redirect `/* → /index.html 200`).
3. Add the environment variable `VITE_API_URL` with the same value as above and deploy.

---

## 4. Connect the two (CORS)

In Render, set `CLIENT_ORIGINS` to the exact frontend origin(s), comma-separated,
with `https://`, no trailing slash and no path:

```
CLIENT_ORIGINS=https://mockmate.vercel.app
```

Save the variable; Render redeploys automatically. If you later add a custom domain
or a fixed Vercel preview alias, append it to the same list.

> Vercel's per-deploy preview URLs change on every push. Use the production URL for
> CORS; add a preview origin only if you need to test previews from a browser.

---

## 5. Verify the deployment

Run these checks in order:

1. **Health:** `GET https://<api-host>/api/health` → `{"status":"ok","service":"mockmate"}`.
2. **Root:** `GET https://<api-host>/` → service information; `/docs` should be hidden
   when `DISABLE_DOCS=1`.
3. **Sign up / sign in** on the Vercel site; the dashboard should load.
4. **Resume Analyzer:** upload a text-based PDF or DOCX (≤ 5 MB). A failure here with
   successful login usually means `GEMINI_API_KEY` is missing or invalid.
5. **Interview:** start a short HR or Technical interview, answer one question and
   confirm the next question and the four scores appear.
6. **Finish:** complete the interview, open the report, then check Progress and the
   Roadmap; tick a task and reload to confirm persistence (this proves the database is
   wired correctly).
7. **Isolation:** register a second account and confirm it cannot open the first
   account's interview.
8. **Redeploy:** trigger a Render redeploy and confirm the account and data are still
   present (data lives in Neon, not on Render's ephemeral disk).
9. **Mobile:** open the site at ~390 px width and check navigation and the interview room.

---

## 6. Configuration reference

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | — (required) | Server-side Gemini key; never put it in Vercel/Netlify |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` | Primary model; the fallback chain still applies |
| `JWT_SECRET` | dev placeholder | Signs login tokens; must be a long random value in production |
| `ENV` | `development` | Set `production` to refuse the default `JWT_SECRET` |
| `DATABASE_URL` | `server/mockmate.db` | Use the Neon Postgres URL in production |
| `CLIENT_ORIGINS` | local Vite URLs | Comma-separated frontend origins allowed by CORS |
| `DISABLE_DOCS` | `0` | Set `1` to disable `/docs`, `/redoc`, `/openapi.json` |
| `RATE_LIMIT_ENABLED` | `1` | Set `0` only for local load testing |
| `RATE_LIMIT_GENERAL` / `_WINDOW` | `300` / `60` | All `/api/*` requests per IP per window (seconds) |
| `RATE_LIMIT_AUTH` / `_WINDOW` | `20` / `600` | Login/register attempts per IP per window |
| `RATE_LIMIT_AI` / `_WINDOW` | `120` / `3600` | Gemini-calling requests per IP per window |

The limiter is in-process and assumes a single Render instance (the free plan runs
one). If you ever scale out, move the buckets to Redis.

---

## 7. Operations and limits

- **Deploys:** pushing to the connected branch redeploys Render and Vercel/Netlify
  automatically. Render keeps a deploy history; Vercel offers instant rollback.
- **Logs:** Render → your service → **Logs** shows API requests and errors. Uvicorn
  access logs do not contain resume text.
- **Backups:** Neon keeps point-in-time history (see the Neon console); for a
  permanent public service, schedule a periodic `pg_dump`.
- **Gemini quota:** free keys have per-minute and per-day limits. Each interview turn,
  report, roadmap and daily challenge is an AI call; a 5-question interview costs
  roughly 7 calls. If users see “Gemini rate limit reached”, wait, lower traffic or add
  billing to the Google AI Studio project. The `RATE_LIMIT_AI` guard limits abuse per IP.
- **Cold starts:** free Render sleeps after inactivity; keep it warm or accept the
  first-request delay. Paid instance types remove this.
- **Voice:** speech recognition/synthesis uses the browser Web Speech API and requires
  HTTPS, which Vercel/Netlify provide. Chrome and Edge are the best-supported browsers.
- **Resume privacy:** resumes and interview answers are personal data stored in your
  Neon database. Keep the database URL and Gemini key private, avoid logging resume
  text, and add a delete-account flow before inviting the public.
- **Schema changes:** `create_all` only creates missing tables; it does not alter
  columns. If models change later, add Alembic migrations before deploying.

---

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Browser console: blocked by CORS policy | `CLIENT_ORIGINS` does not exactly match the frontend URL | Set the exact origin (`https://…`, no trailing slash), redeploy the API |
| All AI actions fail with 503 | `GEMINI_API_KEY` missing/invalid or quota exhausted | Check the Render env var and logs; try `/api/health` and a single resume upload |
| “Gemini rate limit reached” | Provider free-tier limit | Wait and retry; check AI Studio quota; the app already retries and falls back models |
| 429 “Too many requests” | In-app rate limit | Wait for the window in the `Retry-After` header, or raise the limit env var |
| 500 on every data request after deploy | Bad `DATABASE_URL` or missing `psycopg` | Confirm the Neon string includes the password and `sslmode=require`; check Render logs |
| Data disappears after redeploy | Still on SQLite | Set `DATABASE_URL` to Neon; Render's disk is ephemeral |
| Health check passes, frontend shows network error | `VITE_API_URL` missing `/api` or wrong host | Set `https://<api-host>/api` and redeploy the frontend |
| First request after idle takes ~1 minute | Render free cold start | Expected; warm the API before a demo or use a paid instance |
| Voice button does nothing | Browser unsupported or page not HTTPS | Use Chrome/Edge over the HTTPS Vercel/Netlify URL |

---

## 9. Cost

| Item | Free tier | Notes |
|---|---|---|
| Vercel / Netlify | Free | Plenty for a college project; custom domain optional |
| Render web service | Free | Sleeps after 15 min idle; paid instance removes cold starts |
| Neon Postgres | Free | 0.5 GB storage; direct connection recommended |
| Gemini API | Free tier | Rate-limited; billing optional |
| Domain (optional) | — | Typically ~$10/year |
