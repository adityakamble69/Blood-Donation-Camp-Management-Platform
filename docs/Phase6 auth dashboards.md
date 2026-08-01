# Phase 6 Plan — Auth (Donor/Hospital/Admin) + Role Dashboards

Status: **PLANNING — nothing built yet.** This doc breaks down what's needed before
any code gets written, per phases.md's format. Once the team agrees on this, it
becomes "Phase 6" in phases.md and gets split into sub-phases (6a–6d below) so it can
ship incrementally instead of one giant change.

## 0. Why this is a bigger deal than it sounds

Right now the app has **no login system at all**. A donor is identified only by their
phone number (rules.md's "no login system yet" comment shows up in Camp.js,
DonorRegister, etc.). Adding real auth means:
- New DB tables + a password/session model
- Every existing donor-facing flow (register, search, camp join, emergency request)
  either stays anonymous or gets rewired to use logged-in identity — **we need to
  decide which, per flow** (see section 4).
- Protected routes on the frontend (can't view `/donor/dashboard` unless logged in
  as a donor).
- Real security practices: password hashing, token expiry, don't leak other users'
  data.

This is realistically 3–5x the size of any single phase done so far. Recommend
treating it as its own mini-project with sub-phases, not one commit.

## 1. Scope decisions (team needs to agree before building)

| Question | Recommendation | Why |
|---|---|---|
| Session mechanism? | JWT, stored in `localStorage`, sent as `Authorization: Bearer <token>` | Simplest to add to the existing fetch-wrapper (`api.js`) without a cookie/CORS dance. Tradeoff: less secure than httpOnly cookies (XSS could steal it) — acceptable for a college project, call it out in the demo if asked. |
| Password hashing? | `bcrypt` (or `bcryptjs` if native bcrypt gives Windows build trouble — same issue class as the `lightningcss` native-binary gotcha already in memory.md) | Industry standard, one dependency. |
| Who can sign up as Admin? | **Nobody, via the UI.** Admin accounts are seeded directly in the DB (`database/seed.sql` or a one-off script) by Aditya. Only Donor and Hospital get public signup. | Matches rules.md's spirit — don't build things that create obvious abuse vectors (anyone self-signing-up as admin) for a demo app. |
| One `users` table or three? | **One `users` table** (id, email, password_hash, role, created_at) + role-specific profile tables (`donors` already exists, new `hospitals` table) linked by `user_id`. | Avoids duplicating email/password logic three times; login flow is one code path branching on `role`. |
| Does existing anonymous donor registration go away? | **No.** Keep `POST /api/donors` (no login) *and* add donor signup (creates a `users` row + a `donors` row together). An existing anonymous donor can be "claimed" later by signing up with the same phone — stretch goal, not required for v1. | Don't break Phase 1–4 flows that already work and are tested. |
| Emergency request submission — does it require hospital login? | **No, keep it public** (anyone can submit one today — a patient's relative, not necessarily a registered hospital). Hospital dashboard adds a *separate* "requests I created" view for logged-in hospitals, but the public form stays. | Losing the public emergency form would be a regression — that's the core "someone bleeding needs help NOW" use case. |

## 2. New database tables (Aditya)

```
users
  id, email (unique), password_hash, role ENUM('donor','hospital','admin'),
  created_at, updated_at

hospitals   -- new table, parallel to donors
  id, user_id (FK -> users, unique), name, contact_phone, address, city,
  latitude, longitude, is_verified BOOLEAN DEFAULT FALSE, created_at, updated_at
```

Changes to existing tables:
- `donors`: add nullable `user_id INT NULL, FK -> users(id), UNIQUE` — nullable so
  anonymous (Phase 1-style) donor rows keep working; populated when a donor signs up.
- `camps.organizer_name/organizer_contact` stay as-is for v1 (free-text) rather than
  forcing every camp creator to have a hospital account — revisit only if the team
  wants camps strictly tied to verified hospitals later.

`is_verified` on `hospitals` maps to the "hospital verifies donor" / "account
verified" badge idea from the reference site — for v1 this can just be a manual
toggle an admin flips from the Admin Dashboard, no automated verification workflow.

## 3. Backend (Mohit)

New files, same layered pattern as everything else (`routes → controllers →
models`, no DB queries in route files):

- `models/User.js` — createUser, findUserByEmail, findUserById
- `models/Hospital.js` — createHospital, findHospitalByUserId, findHospitalById,
  listHospitals (admin), setHospitalVerified (admin)
- `services/authService.js` — hashPassword, verifyPassword, signToken, verifyToken
- `middleware/auth.js` — `requireAuth` (verifies JWT, attaches `req.user`),
  `requireRole('donor' | 'hospital' | 'admin')` (403 if role doesn't match)
- `controllers/authController.js` + `routes/authRoutes.js`:
  - `POST /api/auth/donor/signup` — creates `users` row (role='donor') + `donors`
    row in one transaction, returns token
  - `POST /api/auth/hospital/signup` — creates `users` row (role='hospital') +
    `hospitals` row (is_verified defaults false), returns token
  - `POST /api/auth/signin` — single endpoint, body has `email + password`, looks
    up `users` by email, checks role matches what the frontend expected (or just
    returns whatever role it finds — frontend routes based on the response)
  - `GET /api/auth/me` — `requireAuth`, returns the current user + their
    donor/hospital profile
- Dashboard-specific read endpoints (new, behind `requireAuth` +
  `requireRole(...)`):
  - `GET /api/donors/me` — donor's own profile + donation history
    (`camp_registrations` joined) — donor dashboard
  - `GET /api/hospitals/me/requests` — emergency requests + camps created by this
    hospital (needs `emergency_requests`/`camps` to optionally carry a
    `created_by_user_id` — see open question below)
  - `GET /api/admin/donors`, `GET /api/admin/hospitals`,
    `PATCH /api/admin/hospitals/:id/verify` — admin management + uses existing
    `GET /api/stats` for the numbers

**Open question for Mohit + Aditya to resolve before building:** do
`emergency_requests` and `camps` need a `created_by_user_id` column so a hospital's
dashboard can show "requests I made"? Recommend **yes, nullable** — keeps the
public/anonymous submission path working, but attaches ownership when the submitter
is logged in.

## 4. Frontend (Sneha)

### Navbar / entry point
- Navbar's existing links stay; add a single **"Login"** button (replacing/next to
  today's "Register as donor" CTA — decide which). Clicking it goes to `/login`.

### `/login` — role picker
- Three cards: **Donor / Hospital / Admin** (same visual language as existing
  cards — `border-l-2 border-[var(--color-vital)]` badges, glass panels), each with
  its own "Sign in" and "Sign up" buttons — matches the reference site's
  role-picker pattern already seen in the video. Admin card only shows **Sign in**
  (no public signup, per section 1).

### `/login/:role` (or `/login/donor`, `/login/hospital`, `/login/admin`) — auth form
- One component, toggles between Sign in / Sign up mode (tab or link).
- Donor signup form = today's `DonorRegister.svelte` fields **plus** email +
  password (email currently optional for donors — becomes **required** for anyone
  signing up, still optional for the old anonymous-registration path).
- Hospital signup form = name, contact phone, address, city, email, password.
- On success: store `{ token, user }` via a new `lib/stores/authStore.js`
  (writable store, persisted to `localStorage`, hydrated on app load), redirect to
  the matching dashboard.

### Dashboards
- `/donor/dashboard` — blood type card, availability toggle (`PATCH` a new
  `/api/donors/me` endpoint), donation history list (reuses `camp_registrations`
  data), profile edit.
- `/hospital/dashboard` — active emergency requests created by this hospital +
  notified-donor counts (reuses Phase 4's `notifications_log` data via
  `GET /api/emergency-requests/:id/notifications`), camps this hospital organized,
  a shortcut into the existing Emergency Request form pre-filled with the
  hospital's info.
- `/admin/dashboard` — platform stats (reuse `GET /api/stats`, already built),
  donors table (activate/deactivate — flips `is_available` or a new `is_active`),
  hospitals table (verify/unverify).
- **Route guards:** a small helper in `router.js` (or a wrapper component) checks
  `authStore` before rendering a dashboard route; redirects to `/login` if not
  authenticated, or to the correct dashboard if logged in as the wrong role.

### Explicitly NOT building (flag as out of scope, matches the reference-site
review from before)
- Admin "Security Audit Logs" / AI reliability scoring / AI confidence badges —
  cosmetic AI-flavored features from the reference site, no real ML here, would be
  fake dressing. Skip.
- SMS/Twilio — already out of scope per rules.md.
- Password reset / "forgot password" email flow — nice-to-have, cut for v1 unless
  time remains after the core dashboards work.

## 5. Suggested build order (sub-phases)

1. **Phase 6a — Auth foundation:** `users` table, `hospitals` table, `donors.user_id`
   column, `authService.js`, `authController.js`/`authRoutes.js`, `auth.js`
   middleware. Exit criteria: can signup as donor or hospital via Postman, get a
   token back, call `GET /api/auth/me` successfully with it.
2. **Phase 6b — Frontend login/signup UI:** `/login` role picker, `/login/:role`
   form, `authStore.js`, route guards. Exit criteria: can sign up/sign in through
   the UI and land on an (empty/placeholder) dashboard page.
3. **Phase 6c — Donor Dashboard:** real donor dashboard UI + `/api/donors/me`
   (+availability PATCH). Exit criteria: a signed-up donor sees their real data and
   can toggle availability.
4. **Phase 6d — Hospital Dashboard:** hospital dashboard UI + `/api/hospitals/me/requests`.
   Exit criteria: a signed-up hospital sees requests/camps they created.
5. **Phase 6e — Admin Dashboard:** admin dashboard UI + `/api/admin/*` endpoints +
   seeded admin account. Exit criteria: admin can view stats and verify a hospital.

Each sub-phase gets its own memory.md entry when done, same as every phase so far.

## 6. Risks / things to watch

- **Scope creep vs. deadline.** This is the biggest addition yet — if the team is
  close to a deadline, consider shipping 6a+6b+6c (donor-only auth) first and
  treating hospital/admin dashboards as stretch goals, rather than trying to land
  all five sub-phases at once.
- **Breaking existing flows.** `DonorRegister.svelte`, `CampDetail.svelte`'s "join
  camp by phone" flow, and the public Emergency Request form must keep working
  exactly as-is for anonymous users — auth is additive, not a replacement, for v1.
- **bcrypt native binary on Windows.** Same class of issue as the `lightningcss`
  gotcha already logged in memory.md — if `npm install bcrypt` fails on a Windows
  dev machine, switch to the pure-JS `bcryptjs` package instead.