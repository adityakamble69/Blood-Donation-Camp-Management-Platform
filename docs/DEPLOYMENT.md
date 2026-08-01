# Deployment Guide — Vercel (frontend) + Railway (backend + MySQL)

This assumes you don't have a GitHub repo pushed yet. Both Vercel and
Railway deploy from a git repo, so that's step 1.

---

## 0. Before you push anything to GitHub

- `backend/.env` currently has a **real Gmail App Password** in it
  (`SMTP_PASS`). It's already git-ignored (`backend/.gitignore` has `.env`),
  so it won't get committed — but double check with `git status` before
  your first commit that `backend/.env` doesn't show up as a new file.
- `JWT_SECRET` in `.env` is a dev placeholder (`lifeline-dev-secret-change-me`).
  Generate a real one for production:
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
  You'll paste this into Railway's variables in step 2, not into any file.
- `.env.example` files now exist in both `backend/` and `frontend/` — these
  ARE meant to be committed (no real secrets in them), so whoever clones the
  repo knows what variables to set.

---

## 1. Push to GitHub

```bash
cd "Blood Donation Camp Management Platform"
git init
git add .
git status   # sanity check: .env files should NOT be in this list
git commit -m "Initial commit"
```
Create a new repo on GitHub, then:
```bash
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

---

## 2. Backend + MySQL on Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from
   GitHub repo** → pick your repo.
2. Railway will try to deploy the whole monorepo as one service. Fix that:
   in the new service's **Settings → Root Directory**, set it to `backend`.
3. **Add MySQL**: in the same project, click **+ New → Database → Add
   MySQL**. Railway spins up a MySQL instance and gives it its own set of
   variables (`MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`,
   `MYSQLDATABASE`).
4. **Set your backend service's variables** (Settings → Variables). Add
   these, referencing the MySQL plugin's variables so they stay in sync
   (type `${{` and Railway will autocomplete the reference):
   ```
   DB_HOST=${{MySQL.MYSQLHOST}}
   DB_PORT=${{MySQL.MYSQLPORT}}
   DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   DB_NAME=${{MySQL.MYSQLDATABASE}}
   JWT_SECRET=<the long random string you generated above>
   JWT_EXPIRES_IN=7d
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=<your gmail address>
   SMTP_PASS=<your gmail App Password>
   SMTP_FROM=<your gmail address>
   ```
   Leave `PORT` alone — Railway sets it automatically and `server.js`
   already reads `process.env.PORT`.
   Leave `FRONTEND_URL` unset for now — you'll add it in step 4, after
   Vercel gives you a URL.
5. **Run the schema** against the Railway MySQL database. Easiest way:
   Railway's MySQL service has a **Data** tab with a query console — open
   it and paste the entire contents of `database/schema.sql`, then run it.
   (Alternative: use the connection details from the MySQL service's
   **Connect** tab with any MySQL client, e.g. `mysql -h <host> -P <port>
   -u <user> -p <db> < database/schema.sql`.)
6. Railway will deploy automatically. Once it's live, copy the public URL
   from **Settings → Networking → Generate Domain** (something like
   `https://lifeline-backend-production.up.railway.app`).
7. **Verify**: open `https://<your-railway-url>/api/health` in a browser —
   you should see `{"success":true,"data":{"status":"ok"},...}`. If not,
   check the service's **Deployments → View Logs** for the actual error
   (commonly a DB variable typo, or schema not yet run).

---

## 3. Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import
   the same GitHub repo.
2. Vercel auto-detects Vite, but confirm these settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)
3. **Environment Variables** — add:
   ```
   VITE_API_BASE_URL=https://<your-railway-url>/api
   ```
   (the same Railway URL from step 2.6, with `/api` on the end). This gets
   baked into the build, so it must be set *before* you deploy.
4. Click **Deploy**. Once done, you'll get a URL like
   `https://lifeline.vercel.app`.
5. The `frontend/vercel.json` already in the repo rewrites all routes to
   `index.html`, so refreshing on a deep link like `/contact` or
   `/donors/register` won't 404 — this is required since the app uses
   client-side routing (`router.js`), not a server-rendered framework.

---

## 4. Connect them back together (CORS)

Right now the backend's CORS is wide open (any origin allowed) if
`FRONTEND_URL` isn't set — fine for getting things working, but tighten it:

1. Go back to Railway → your backend service → **Variables**.
2. Add:
   ```
   FRONTEND_URL=https://lifeline.vercel.app
   ```
   (your actual Vercel URL from step 3.4 — no trailing slash).
3. Railway redeploys automatically. Now the backend only accepts requests
   from your real frontend.

---

## 5. Final checks

- Visit your Vercel URL → landing page loads.
- Click **Contact** → hospital list loads (empty is fine if no hospitals
  are verified yet — see `docs/architecture.md` for the admin verify flow).
- Submit the **Emergency** form → confirm no CORS error in the browser
  console (F12) and the request appears if you check
  `GET /api/emergency-requests` on the Railway URL directly.
- If you use Gmail SMTP: send one real emergency request and confirm an
  email actually arrives — Gmail App Passwords occasionally need
  regenerating if 2FA settings changed since the password was created.

## Common failure modes

| Symptom | Likely cause |
|---|---|
| Vercel page loads but every API call fails | `VITE_API_BASE_URL` wrong or missing — check it was set *before* the build, redeploy after fixing |
| Refreshing `/contact` shows a blank/404 page | `vercel.json` rewrite missing or not deployed — confirm the file is in `frontend/` and committed |
| Backend `/api/health` times out | Root Directory not set to `backend` on Railway, or the service crashed — check Deploy Logs |
| "Server sent back something unexpected" in the app | Backend returned HTML/error page instead of JSON — usually DB env vars wrong, or schema not run yet |
| CORS error in browser console | `FRONTEND_URL` on Railway doesn't exactly match the Vercel URL (check `https://`, no trailing slash) |