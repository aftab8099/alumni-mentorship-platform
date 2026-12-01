# Deploy Alumni Mentorship Platform — FREE (Render + MongoDB Atlas + Vercel)

Permanent live link in about 15 minutes. No money needed — all three have a free tier.
You do the account sign-ups (the agent can't create accounts for you). Everything else is copy-paste.

**What goes where**

| Part | Service | Free tier |
|---|---|---|
| Backend (Node + Express) | Render Web Service | Free — sleeps after inactivity |
| Database (MongoDB) | MongoDB Atlas M0 | Free — 512 MB |
| Frontend (React + Vite) | Vercel | Free — hobby |

**Demo accounts after deploy** (seeded automatically on first backend start):

| Role | Email | Password |
|---|---|---|
| Student | student@alumni.com | Student@123 |
| Mentor | mentor@alumni.com | Mentor@123 |
| Admin | admin@alumni.com | Admin@123 |

---

## Step 0 — Put the code on GitHub (2 min)

1. Go to https://github.com/new
2. Repository name: `alumni-mentorship-platform`
3. Tick **nothing** — no README, no .gitignore, no license (the project already has its own files).
4. Click **Create repository**.
5. **Send the repo link to Muse** — Muse will push the code there.
6. Check on GitHub that the files are there and there is **no `.env` file** in the repo. (`.env` has secrets — it is blocked by `.gitignore`. If you ever see it on GitHub, delete it immediately and change the JWT secret.)

> ⚠️ Never paste passwords or secrets in chat. Paste them directly into the Render / Atlas dashboard fields only.

---

## Step 1 — MongoDB Atlas (free M0 cluster, ~5 min)

1. Sign up / log in at https://www.mongodb.com/cloud/atlas — free account, no card needed.
2. **Create a cluster:** Create → choose **M0 FREE** → pick a region near you (e.g. Mumbai `ap-south-1` if shown) → Cluster name anything, e.g. `alumni` → Create. Cluster takes 1–3 minutes to start.
3. **Create a database user:** left menu → **Database Access** → Add New Database User → username e.g. `alumni_user` → password: click **Autogenerate Secure Password** and **copy it somewhere safe** → Built-in Role: **Read and write to any database** → Add User.
4. **Allow network access:** left menu → **Network Access** → Add IP Address → **Allow Access from Anywhere `0.0.0.0/0`** → Confirm. (Needed because Render's IP changes — without this the backend can't connect.)
5. **Copy the connection string:** left menu → **Database** → your cluster → **Connect** → **Drivers** → copy the string. It looks like:
   `mongodb+srv://alumni_user:<password>@alumni.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<password>` with the password from step 3. Add the database name after `.net/` if you want: `...mongodb.net/alumni?...`
7. Keep this full string ready — it goes into Render as `MONGODB_URI` in Step 2.

---

## Step 2 — Render (backend, ~5 min)

1. Sign up / log in at https://render.com — **sign up with GitHub** (easiest, it can see your repo).
2. Dashboard → **New +** → **Web Service** → connect/select the `alumni-mentorship-platform` repo.
3. Fill the settings exactly like this:

| Setting | Value |
|---|---|
| Name | `alumni-mentorship-api` |
| Region | Singapore (or nearest) |
| Branch | `main` |
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `node server.js` |
| Instance Type | **Free** |

4. **Environment variables** — scroll to Environment Variables → Add:

| Key | Value |
|---|---|
| `MONGODB_URI` | the Atlas string from Step 1 |
| `JWT_SECRET` | a long random secret — generate one: run `openssl rand -hex 32` in a terminal, or use any password generator with 32+ characters. Never use `change-me-to-a-long-random-secret-in-production`. |
| `FRONTEND_URL` | leave empty for now — you fill it in Step 4 after Vercel |
| `BACKEND_URL` | leave empty for now — you fill it in Step 4 |

   (Do NOT set `PORT` — Render sets it automatically.)
5. Click **Create Web Service**. First deploy takes 2–5 minutes.
6. When it says **Live**, copy your backend URL from the top of the page. It looks like:
   `https://alumni-mentorship-api.onrender.com`
7. Quick check: open `https://alumni-mentorship-api.onrender.com/api/health` in your browser — you should see `{"status":"ok","service":"alumni-mentorship-platform"}`.
8. **First load is slow:** Render free tier sleeps after ~15 minutes of no traffic. The first request after sleep takes 30–60 seconds. That is normal on the free plan — just wait and refresh once.

> There is also a `render.yaml` file in the repo (a Render Blueprint). You can ignore it and use the manual steps above — manual is simpler for a first deploy.

---

## Step 3 — Vercel (frontend, ~5 min)

**⚠️ Read this first — the most common mistake:**
The frontend builds API URLs like this: `fetch(VITE_API_URL + "/api/mentors")`.
So `VITE_API_URL` must be the Render origin **WITHOUT `/api` at the end**.

✅ Correct: `VITE_API_URL=https://alumni-mentorship-api.onrender.com`
❌ Wrong: `VITE_API_URL=https://alumni-mentorship-api.onrender.com/api` (this would call `/api/api/mentors` and everything breaks)

1. Sign up / log in at https://vercel.com — **sign up with GitHub**.
2. Dashboard → **Add New… → Project** → Import the `alumni-mentorship-platform` repo.
   - If Vercel says "You need to add a Login Connection to your GitHub account first", connect GitHub in Vercel → Settings → Git → Login Connections first (this happened on the Job Portal deploy — a 1-minute fix).
3. Fill the settings exactly like this:

| Setting | Value |
|---|---|
| Framework Preset | **Vite** (auto-detected) |
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

   (A `frontend/vercel.json` file with the build/output settings is already in the repo.)
4. **Environment Variables** — before clicking Deploy, add:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://alumni-mentorship-api.onrender.com` (your real Render URL from Step 2 — no `/api`, no trailing `/`) |

   ⚠️ Vite puts this value into the code **at build time**. If you add/change it later, you must **Redeploy** in Vercel for it to take effect.
5. Click **Deploy**. When it finishes, copy your site URL, e.g.:
   `https://alumni-mentorship-platform.vercel.app`

---

## Step 4 — Connect them together + test (3 min)

1. **In Render:** open your `alumni-mentorship-api` service → **Environment** → add/edit:
   - `FRONTEND_URL` = your Vercel URL, e.g. `https://alumni-mentorship-platform.vercel.app` (no trailing `/`)
   - `BACKEND_URL` = your Render URL, e.g. `https://alumni-mentorship-api.onrender.com` (no trailing `/`)
   - Click **Save Changes** — Render redeploys automatically (takes 1–2 min).
   - Why: `FRONTEND_URL` tells the backend which site may call it (CORS).
2. **Test the live site** — open your Vercel URL and try everything:
   - [ ] Homepage loads and shows 7 mentors
   - [ ] Search "Python" → filtered mentors appear
   - [ ] Login as Student (`student@alumni.com` / `Student@123`) → open a mentor → book a session
   - [ ] Login as Mentor (`mentor@alumni.com` / `Mentor@123`) → Mentor Dashboard → Confirm the request → Chat → send a message
   - [ ] Mentor marks the session Completed → Student → My Bookings → leave a review
   - [ ] Login as Admin (`admin@alumni.com` / `Admin@123`) → Admin Dashboard shows stats, users, bookings
   - [ ] Log out, sign up a new student account and log in with it
3. Done! Share the Vercel URL in your resume / LinkedIn / GitHub README. This is your permanent link.

---

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| Render build fails (`npm install` error) | Rare; usually a bad push | Check Render → Logs. Re-deploy. Make sure `backend/package.json` is in the repo. |
| Render deploy succeeds but `/api/health` shows nothing / app crashes | Can't connect to MongoDB | Check `MONGODB_URI` in Render env vars (full string, password replaced, no `< >` brackets left). In Atlas, check Network Access has `0.0.0.0/0` and the DB user exists. Then Manual Deploy → Clear build cache & deploy. |
| `MongooseServerSelectionError` / connection timeout in Render logs | Atlas IP allowlist | Atlas → Network Access → add `0.0.0.0/0`. Wait 1 min, redeploy Render. |
| Frontend loads but mentors never appear / login fails with "Failed to fetch" | Wrong `VITE_API_URL` | In Vercel → Settings → Environment Variables: must be `https://<your-render>.onrender.com` with **no `/api`** and **no trailing `/`**. Then **Redeploy** (changing the variable alone is not enough). |
| `CORS error` / `blocked by CORS policy` in browser console | `FRONTEND_URL` wrong or missing | In Render, set `FRONTEND_URL` to the exact Vercel URL (no trailing `/`). Render redeploys automatically. |
| First page load takes 30–60s, then works | Render free tier sleeping | Normal. Wait and refresh once. (Paid plan removes this; not needed for a demo.) |
| Vercel shows 404 on refresh of a page like `/mentors/…` | SPA routing | Vercel + Vite handles this automatically for this project. If it happens, check Root Directory is `frontend` and redeploy. |
| Login works locally but not on the live site | Old build cached | Vercel → Deployments → ⋯ → Redeploy. Then hard-refresh the site (Ctrl+Shift+R). |

---

## Honest limits (say these in interviews if asked)

- **Render free sleeps:** after ~15 min idle, first load is slow (30–60s). Normal on free tier.
- **Chat is polling, not WebSocket:** messages refresh every 5 seconds. Real-time would need Socket.io.
- **No real email:** notifications are in-app only; no SMTP is configured.
- **Seeded mentors are demo data** (7 mentor profiles + 3 demo accounts), not real people.
- **Change `JWT_SECRET`** in Render — never use the example value from `.env.example`.
