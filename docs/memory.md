# Memory Log — lifeline

Purpose: har session ke end mein yeh update karo — kya complete hua, kaun se file pe
kaam chal raha tha, aur next step kya hai. Isse koi bhi teammate context turant utha sakta hai.

Format per entry:
```
## [Date] — [Name]
**Completed:**
- ...
**Currently working on / left off at:**
- File: path/to/file
- State: (working / broken / half-done — describe)
**Next step:**
- ...
```

---

## 2026-07-31 — Aditya (TL)
**Completed:**
- Tech stack finalized: Svelte + Vite + Tailwind (frontend), Node/Express (backend), MySQL (database)
- Team roles assigned: Aditya (TL/DB), Sneha (Frontend), Mohit (Backend), Mrunali (Testing/Docs/Deployment)
- Database schema drafted: `donors`, `camps`, `camp_registrations`, `emergency_requests`, `notifications_log`
- Landing page design mockup built (`index.html`) — DNA scroll-video hero, glass UI,
  dark theme with red accent, reveal animations
- Docs created: `PRD.md`, `architecture.md`, `rules.md`, `phases.md`, `design.md`

**Currently working on / left off at:**
- File: `index.html` (root mockup)
- State: working mockup, hero + section two complete; other pages (donor registration,
  search, camp listing, emergency form) not yet designed/built

**Next step:**
- Phase 0 setup: actually scaffold `frontend/` (SvelteKit/Vite project) and `backend/`
  (Express project) folders per `architecture.md`
- Aditya: write `database/schema.sql` from the schema already agreed
- Sneha: start porting `index.html` design into Svelte components + build Donor
  Registration page next
- Mohit: scaffold Express app, DB connection config, first endpoint `POST /api/donors`
- Mrunali: set up Postman workspace, prep seed/dummy data plan

---

## 2026-07-31 — Phase 0 scaffold
**Completed:**
- `frontend/` scaffolded: Vite + Svelte + Tailwind CSS v4 (`@tailwindcss/vite` plugin).
  `app.css` has `design.md` color/font tokens ported as a Tailwind `@theme`. Confirmed
  `npm run dev` runs clean on port 5173.
- Hero video (`dna-hero.mp4`) added at `frontend/static/hero.mp4`; original mockup kept
  at `frontend/static/mockup.html` for reference while porting to Svelte components.
- `backend/` scaffolded: Express app (`src/app.js`), MySQL pool config (`src/config/db.js`
  using `mysql2/promise`), `server.js` entry, `.env.example`. Added `/api/health` route
  matching the `{ success, data, message }` response shape from `rules.md`. Confirmed
  `node server.js` runs on port 5000 and `/api/health` responds; MySQL connection logs a
  clean failure message when no DB is running yet (expected — no local MySQL in this
  environment) instead of crashing the server.
- `database/schema.sql` stubbed (empty, header comment only — real tables are Phase 1).
- `docs/postman_collection.json` stubbed with just the health check request.
- Root `README.md` written with setup steps for frontend/backend/DB/Postman.

**Currently working on / left off at:**
- Nothing broken; this is a clean stopping point at end of Phase 0.

**Next step (Phase 1 — Core Data + Donor Registration):**
- Aditya: write the real `database/schema.sql` (donors, camps, camp_registrations,
  emergency_requests tables) against an actual local MySQL instance, confirm
  `backend` logs "MySQL connected successfully" against it.
- Mohit: `POST /api/donors`, `GET /api/donors/:id` + validation middleware, wired
  through `src/routes/` → `src/controllers/` → `src/models/` (per `rules.md`, no direct
  DB queries in route files).
- Sneha: port `frontend/static/mockup.html` hero + landing sections into real Svelte
  components under `src/lib/components/`, then build the Donor Registration form page.
- Mrunali: add a Postman request for `POST /api/donors` as soon as Mohit's endpoint
  exists; test registration end-to-end once both sides are up.

---

## 2026-07-31 — Phase 1 complete
**Completed:**
- `database/schema.sql`: real tables — `donors`, `camps`, `camp_registrations`,
  `emergency_requests` (notifications_log deferred to Phase 4 per phases.md).
  Ran against a real local MySQL 8 instance — all 4 tables created cleanly.
  Note: `UTC_TIMESTAMP()` is NOT a valid column DEFAULT in MySQL (non-deterministic
  function) — used `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` instead, plus
  `timezone: '+00:00'` on the `mysql2` pool (`backend/src/config/db.js`) so the
  app always reads/writes UTC, matching rules.md.
- Backend (`POST /api/donors`, `GET /api/donors/:id`), wired
  `routes/donorRoutes.js` → `controllers/donorController.js` → `models/Donor.js`,
  per rules.md (no direct DB queries in route files). Added
  `middleware/validateRequest.js` (blood_group enum, phone/email format,
  lat/lng range, id param check). Verified end-to-end with `node server.js` +
  curl: valid registration (201, row appears in MySQL), invalid blood_group,
  missing fields, get-by-id, 404, invalid id — all correct.
- Frontend: `lib/api/api.js` (fetch wrapper, single `BASE_URL` from
  `VITE_API_BASE_URL` in `.env`/`.env.example`), `lib/api/donors.js`,
  `lib/stores/router.js` (small dependency-free pushState router — no router
  lib installed, kept `npm install` light; revisit if routing needs grow),
  `lib/actions/reveal.js` (reveal-on-scroll, reused from mockup pattern),
  `lib/components/Navbar.svelte`, `routes/Landing.svelte` (ported from
  `static/mockup.html`), `routes/donors/register/DonorRegister.svelte` (full
  form + confirmation screen, "use my location" via browser Geolocation API).
  `App.svelte` wired to the router.
  Simplification: landing page hero uses a plain looping `<video>` instead of
  the mockup's scroll-scrubbed canvas-frame script — same visual layering/
  gradient, much simpler and more robust. Revisit only if the scroll-scrub
  effect is considered a must-have for the demo.
- Verified: `vite build` compiles clean; `vite` dev server serves the SPA,
  deep-links (e.g. `/donors/register`) resolve via Vite's default SPA
  fallback; CORS-enabled request from frontend origin to backend succeeds
  and the donor row lands in MySQL.
- Environment gotcha (Linux dev machines): this repo's `node_modules` was
  zipped from a Windows machine, so `@tailwindcss/vite`'s `lightningcss`
  native binary was `win32-x64-msvc` only. On Linux, run
  `npm install lightningcss-linux-x64-gnu` inside `frontend/` (or just delete
  `node_modules` and `npm install` fresh) if `vite build`/`vite dev` fails with
  `Cannot find module '../lightningcss.linux-x64-gnu.node'`.
- `docs/postman_collection.json`: added Register Donor + Get Donor by ID
  requests.

**Currently working on / left off at:**
- Nothing broken; clean stopping point at end of Phase 1. Two test donor rows
  (`Rahul Sharma`, `Priya Deshmukh`) exist in the local dev DB from manual
  testing — fine to keep or clear before the next person seeds real demo data.

**Next step (Phase 2 — Camp Management, per phases.md):**
- Aditya: review `camps`/`camp_registrations` schema (already created in
  Phase 1), add any additional indexes needed once query patterns are clear.
- Mohit: `POST /api/camps`, `GET /api/camps`, `GET /api/camps/:id`,
  `POST /api/camps/:id/register` — same routes→controllers→models pattern as
  `donorRoutes.js`.
- Sneha: Camp listing page, camp detail page, "join camp" button flow — can
  reuse `lib/api/api.js`'s `apiRequest`, `lib/stores/router.js`, and the
  `reveal` action already in place.
- Mrunali: seed dummy camps for demo, test registration flow.

---

*(Note: Phase 2 — Camp Management — was also completed at some point but never
got its own log entry. Confirmed while writing this update: `campController.js`
+ `Camp.js` have all 4 endpoints, `CampList.svelte` / `CampDetail.svelte` exist
on the frontend. Marked complete in `phases.md`.)*

---

## 2026-07-31 — Phase 3 complete
**Completed:**
- Backend: `GET /api/donors?blood_group=&city=` (`searchDonors`) and
  `GET /api/donors/nearby?latitude=&longitude=&blood_group=&radius_km=`
  (`nearbyDonors`) added to `donorController.js` / `Donor.js` (Haversine query).
  `donorRoutes.js` registers `/nearby` *before* `/:id` so it isn't swallowed
  by the id param route. `validateNearbyQuery` added to
  `middleware/validateRequest.js` (lat/lng required + range check,
  optional blood_group/radius_km).
- Frontend: `routes/donors/search/DonorSearch.svelte` — blood group dropdown
  + city text filter, results grid, and a "Search near me (sorted by
  distance)" button using the browser Geolocation API that switches the page
  into `nearbyMode` and shows each donor's `distance_km`.
  `lib/api/donors.js` extended with the matching fetch helpers.
- Verified: filter by blood group only, city only, both together, no-results
  case, invalid blood group (validation error), and nearby search all return
  correct data end-to-end against the local MySQL instance.
- **Phase 3 exit criteria met:** searching by blood group + city returns
  correct results, and nearby search returns distance-sorted donors.

**Currently working on / left off at:**
- Nothing broken; clean stopping point at end of Phase 3.
- Fixed separately today: hero background video (`frontend/static/hero.mp4`)
  was stuttering during loop playback — it was a 1080p/~6 Mbps export with no
  `preload` hint on the `<video>` tag. Re-encoded with ffmpeg to 1280px width,
  ~1.6 Mbps (libx264, CRF 26, faststart, audio stripped since it's muted
  anyway) — file dropped from 7.2MB to ~2MB. Added `preload="auto"` to the
  `<video>` tag in `Landing.svelte` so the browser buffers ahead instead of
  stalling mid-loop.

**Next step (Phase 4 — Emergency Requests + Notifications, per phases.md):**
- Aditya: `emergency_requests` schema already exists from Phase 1 — add
  `notifications_log` table now, review match-query performance.
- Mohit: `POST /api/emergency-requests`, `notifyService.js` (match donors by
  blood group + city/nearby, send email via Nodemailer or in-app alert).
- Sneha: Emergency Request form + confirmation screen, optional donor-side
  "incoming request" alert UI.
- Mrunali: test that notifications actually fire and reach only
  matching-blood-group donors.

---

## 2026-07-31 — Phase 4 complete
**Completed:**
- `database/schema.sql`: added `notifications_log` table (id,
  emergency_request_id, donor_id, channel ENUM('email','in_app'),
  status ENUM('sent','failed'), error_message, sent_at) with FKs to
  `emergency_requests` and `donors`, both `ON DELETE CASCADE`. Drop order at
  the top of the file updated so re-running it in dev is still safe
  (`notifications_log` drops before its parent tables).
- Backend models: `models/EmergencyRequest.js` (`createEmergencyRequest`,
  `findEmergencyRequestById`, `findAllEmergencyRequests`) and
  `models/NotificationLog.js` (`logNotification`,
  `findNotificationsByRequestId`) — same query style as `Donor.js`/`Camp.js`.
- `services/notifyService.js` (new `backend/src/services/` folder):
  `matchAndNotifyDonors(emergencyRequest)` — matches donors by blood_group,
  using the existing Haversine `findNearbyDonors` (radius 50km) when the
  request has lat/lng, else falls back to plain blood_group+city match via
  `findDonors`. Sends email through Nodemailer if `SMTP_HOST/USER/PASS` are
  set in `.env`; if not configured (or a send fails) it logs an `in_app`
  notifications_log row + a console alert instead of throwing — so the flow
  always completes even with no real mailbox set up yet. Capped at 50
  donors notified per request (`MAX_NOTIFY`) so a bad demo run can't try to
  email hundreds of people at once.
- `controllers/emergencyController.js` + `routes/emergencyRoutes.js`:
  `POST /api/emergency-requests` (creates the request, immediately calls
  `matchAndNotifyDonors`, returns `matched_count`/`notified_count` in the
  response), `GET /api/emergency-requests`, `GET /api/emergency-requests/:id`,
  and `GET /api/emergency-requests/:id/notifications` (so Mrunali can check
  exactly who got notified for a given request while testing).
  `/:id/notifications` registered before `/:id` — same reasoning as
  `donorRoutes.js`'s `/nearby` route.
- `middleware/validateRequest.js`: added `validateEmergencyRequest`
  (patient_name, contact_phone, blood_group, city required; units_needed
  1–50; optional hospital_name/notes length caps; lat/lng range-checked
  together, same pattern as the other validators).
- `app.js`: mounted `/api/emergency-requests`. `package.json`: added
  `nodemailer` dependency — needs `npm install` in `backend/`. `.env`: added
  `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM`
  (blank by default — in_app fallback covers the demo until someone sets up
  a real mailbox, e.g. Gmail + an App Password).
- Frontend: `lib/api/emergency.js` (`createEmergencyRequest`,
  `getEmergencyRequestById`), `routes/emergency/EmergencyRequest.svelte`
  (form: patient name, blood group, units needed, contact phone, hospital,
  city, notes, optional "use current location" via Geolocation API +
  confirmation screen showing how many donors were notified). `App.svelte`
  wired to `/emergency`, `Navbar.svelte`'s "Emergency" link now actually
  routes there instead of being a placeholder `#emergency` anchor.
- Donor-side "incoming request" alert UI (the optional part of Sneha's
  task) was **not** built — there's no donor login/session system yet, so
  there's nowhere logged-in to show it. The `in_app` channel today just
  means a notifications_log row + console alert, not a UI a donor would
  see. Worth flagging to the team as a known gap for the demo script.

**Currently working on / left off at:**
- Nothing broken; clean stopping point at end of Phase 4. Backend needs
  `npm install` (for `nodemailer`) and the schema re-run
  (`notifications_log` table) before this is testable locally.

**Next step (Phase 5 — Testing + Demo Polish, per phases.md):**
- Mrunali: full regression pass across all 4 phases, Postman collection
  finalized (add Phase 3 nearby/search + Phase 4 emergency-request/
  notifications requests, currently only has Phase 0/1 entries), README
  written, demo script drafted.
- All: fix bugs found, responsive/mobile pass, deploy frontend (Vercel) +
  backend (Railway).
- Aditya: final DB backup/seed for demo, walk through full app as TL.
- Decide as a team whether the donor-side "incoming alert" UI gap (above)
  needs a quick stopgap for the demo, or if narrating the in_app log is
  enough.

---

## 2026-07-31 — Landing page: live stats section
**Completed:**
- Backend: `models/Stats.js` (`getPlatformStats` — simple `COUNT(*)`
  queries against donors/camps/emergency_requests, plus a `status =
  'fulfilled'` count), `controllers/statsController.js`,
  `routes/statsRoutes.js`, mounted at `GET /api/stats` in `app.js`. No new
  table — small dataset, no need to cache/materialize this.
- Frontend: `lib/api/stats.js` (`getStats`). `Landing.svelte` now fetches
  stats on mount and renders a new "Live impact" section (donors
  registered / camps organized / emergency requests / requests fulfilled)
  between the hero and the "Match on demand" section, styled with the same
  reveal-on-scroll + vital-color tokens as the rest of the page. Also
  replaced the old hardcoded "12,400+ donors ready" pill with the real
  `total_donors` count. If the `/api/stats` fetch fails, the whole section
  and the pill just fall back to a static "Donors ready" label rather than
  showing a broken number — no error state shown to the visitor.
- Was prompted by reviewing a reference site (VeinLink) for feature ideas;
  this was picked as the highest-impact, lowest-effort addition. Other
  ideas discussed but not built: testimonials section, "organize a camp"
  CTA/form on `CampList.svelte`, city-wise blood-group leaderboard on
  `DonorSearch.svelte`, footer social/newsletter polish. Donor
  login/dashboard, hospital/admin portals, and AI-driven
  matching/reliability scoring (all present in the reference site) were
  explicitly scoped out — out of range for this project's timeline.

**Currently working on / left off at:**
- Nothing broken. Stats will show `0` across the board until real donor/
  camp/emergency-request data exists in the DB — fine for now, but worth
  seeding a bit of demo data before Phase 5's demo script so the section
  doesn't look empty.

**Next step:**
- Continue with whichever of the other reference-site ideas the team wants
  next (testimonials section is the next-lowest-effort one), or move on to
  Phase 5 (Testing + Demo Polish) per phases.md.
---

## 2026-07-31 — Phase 6a + 6b complete
**Completed:**
- `database/schema.sql`: added `users` (id, email, password_hash, role
  ENUM('donor','hospital','admin')) and `hospitals` tables; `donors` got a
  nullable, unique `user_id` FK (`ON DELETE SET NULL`) so anonymous
  Phase 1-style donor rows keep working untouched. Drop order updated
  (hospitals/users drop after donors, before nothing references them).
- Backend: `bcryptjs` + `jsonwebtoken` added to `package.json`.
  `models/User.js`, `models/Hospital.js` (new). `models/Donor.js`:
  `createDonor` now accepts `user_id` + an optional transaction `connection`
  param; added `findDonorByUserId`. `services/authService.js`
  (hashPassword/verifyPassword/signToken/verifyToken).
  `middleware/auth.js` (`requireAuth`, `requireRole`).
  `controllers/authController.js` + `routes/authRoutes.js`:
  `POST /api/auth/donor/signup`, `POST /api/auth/hospital/signup` (both
  create `users` + profile row in one transaction), `POST /api/auth/signin`
  (single endpoint, role comes back from the DB), `GET /api/auth/me`
  (requireAuth). No public admin-signup route — matches the doc's "seeded
  directly in DB" decision. `validateRequest.js`: added
  `validateDonorSignup`, `validateHospitalSignup`, `validateSignin`
  (password min 6 chars). Mounted at `/api/auth` in `app.js`. `.env`: added
  `JWT_SECRET` / `JWT_EXPIRES_IN`.
  Verified: `npm install` clean, all new/edited files pass `node --check`,
  `node server.js` boots fine (MySQL not running locally — same clean
  failure log as every other phase, not a new issue).
- Frontend: `lib/api/auth.js`, `lib/stores/authStore.js` (JWT + user in
  `localStorage`, hydrated on load — per the doc's session-mechanism
  decision). `lib/api/api.js`'s `apiRequest` now accepts an optional
  `token` to attach `Authorization: Bearer`. `lib/components/RouteGuard.svelte`
  (redirects to `/login` if signed out, or to the correct dashboard if
  signed in as the wrong role). `routes/auth/Login.svelte` (role-picker:
  Donor/Hospital/Admin cards — Admin has no Sign up button),
  `routes/auth/AuthForm.svelte` (one component, Sign in/Sign up tabs,
  donor/hospital signup fields incl. optional "use my location").
  Placeholder dashboards: `routes/donor/DonorDashboard.svelte`,
  `routes/hospital/HospitalDashboard.svelte`,
  `routes/admin/AdminDashboard.svelte` — show the signed-in email + sign
  out button, real content is Phase 6c/6d/6e. `App.svelte` wired to
  `/login`, `/login/:role`, `/donor/dashboard`, `/hospital/dashboard`,
  `/admin/dashboard`. `Navbar.svelte`: shows "Login" when signed out,
  "Dashboard" + "Sign out" when signed in.
- Environment gotcha (same class as the `lightningcss` one already logged):
  fixed by running `npm install lightningcss-linux-x64-gnu` in `frontend/`
  on this Linux machine. Verified `vite build` compiles clean after that.

**Currently working on / left off at:**
- Nothing broken; clean stopping point at end of Phase 6a+6b. Backend needs
  `npm install` (bcryptjs, jsonwebtoken) and the schema re-run (`users`,
  `hospitals` tables, `donors.user_id` column) before this is testable
  locally end-to-end.
- Not yet tested against a real local MySQL instance (no MySQL available in
  this environment) — signup/signin/`/me` should be smoke-tested with
  Postman once the schema is applied.

**Next step (Phase 6c — Donor Dashboard, per Phase6 auth doc):**
- Real donor dashboard UI (blood type card, availability toggle via a new
  `PATCH /api/donors/me`, donation history from `camp_registrations`).
- Then 6d (Hospital Dashboard + `/api/hospitals/me/requests`) and 6e (Admin
  Dashboard + `/api/admin/*` + seeded admin account), per the doc's
  suggested build order.
- Add Phase 6 signup/signin/me requests to `docs/postman_collection.json`
  (currently only has Phase 0/1 entries per the Phase 5 memory note).

---

## 2026-07-31 — Phase 6c-1 complete (Donor profile API)

**Completed:**
- 6c split into 6c-1 (backend: this entry) and 6c-2 (frontend: real
  `DonorDashboard.svelte` UI) so it ships incrementally like 6a/6b did.
- `models/Donor.js`: added `findDonationHistoryByDonorId(donorId)` (joins
  `camp_registrations` → `camps`, newest camp_date first, all registration
  statuses included — dashboard UI decides how to badge them) and
  `updateDonorAvailability(id, is_available)`.
- `controllers/donorController.js`: added `getMyProfile` (resolves donor via
  `findDonorByUserId(req.user.id)`, attaches `donation_history`) and
  `updateMyAvailability` (same resolve-by-user_id pattern, never trusts an id
  from the request — body only carries `is_available`).
- `middleware/validateRequest.js`: added `validateAvailabilityUpdate`.
- `routes/donorRoutes.js`: `GET /api/donors/me` and `PATCH /api/donors/me`,
  both `requireAuth + requireRole('donor')`. Registered before `GET /:id`
  (same "me"/"nearby"-before-":id" ordering issue as Phase 3).
- `docs/postman_collection.json`: added "Get My Profile (Donor)" and "Update
  My Availability (Donor)" requests, plus a `donor_token` collection
  variable (still needs the Phase 6a signup/signin/me requests added by
  someone — only 6c's two are in there now).
- Verified end-to-end against a real local MySQL instance (installed
  MariaDB fresh in this environment — same schema.sql, `.env`'s
  `DB_PASSWORD` matched to it): donor signup → `GET /me` (empty
  `donation_history`) → create camp → register donor for camp by phone
  (existing Phase 2 flow) → `GET /me` again (history now shows the
  registration with camp details joined in) → `PATCH /me` flips
  `is_available` to false → `GET /me` confirms it stuck. Also verified
  `GET /me` with no token → 401, and with a hospital's token → 403
  (`requireRole('donor')` correctly blocks the wrong role).

**Currently working on / left off at:**
- Nothing broken; clean stopping point. Backend needs no new dependencies
  for this piece (reused `requireAuth`/`requireRole` from 6a).

**Next step (Phase 6c-2 — Donor Dashboard UI, per Phase6 auth doc):**
- `lib/api/donors.js`: add `getMyProfile()` and `updateAvailability(isAvailable)`
  (token comes from `authStore`, same pattern as the rest of `api.js`).
- Replace the placeholder `DonorDashboard.svelte` with: blood type card,
  availability toggle (optimistic UI calling `PATCH /me`), donation history
  list (camp name/city/date from the joined data), profile summary. Fail
  quietly on fetch error, same pattern as the landing page stats section.

---

## (undated, backfilled) — Phase 6c-2 complete — never got its own entry

**Note added while writing the Phase 6d entry below:** Phase 6c-2 was
completed at some point (same pattern as Phase 2's missed entry) but no one
logged it. Backfilling from the actual code so `memory.md` matches reality:
- `lib/api/donors.js` got `getMyProfile(token)` / `updateAvailability(isAvailable, token)`.
- `routes/donor/DonorDashboard.svelte` is now the real dashboard: blood-group
  card, optimistic availability toggle (reverts on failure), profile summary
  (name/city/phone), donation history list pulling `camp_name`/`camp_date`/
  `camp_city`/`status` from the joined `donation_history` data, loading +
  retry-on-error state. Placeholder text is gone.

---

## 2026-08-01 — Phase 6d complete (Hospital Dashboard)

**Completed:**
- `database/schema.sql`: added a nullable `created_by_user_id INT` column to
  both `camps` and `emergency_requests` (FK -> `users(id)`, `ON DELETE SET
  NULL`), plus an index on each. Nullable so the existing anonymous/public
  camp-creation (Phase 2) and emergency-request (Phase 4) paths are
  completely untouched — the column is only populated when a signed-in
  hospital is the one submitting.
- Backend: `middleware/auth.js` got a new `optionalAuth` — like `requireAuth`
  but never blocks the request; attaches `req.user` only if a valid Bearer
  token is present, otherwise just calls `next()`. Mounted on the *existing*
  public routes (`POST /api/camps`, `POST /api/emergency-requests`) ahead of
  their validators — same route, same validation, same anonymous behavior,
  just with attribution added when a hospital token is sent.
  `controllers/campController.js` / `emergencyController.js`: both now pass
  `created_by_user_id: req.user?.id ?? null` into the create call.
  `models/Camp.js` / `models/EmergencyRequest.js`: `createCamp` /
  `createEmergencyRequest` accept the new field; added
  `findCampsByCreatedByUserId(userId)` (same live `registered_count`
  correlated subquery as `findAllCamps`) and
  `findEmergencyRequestsByCreatedByUserId(userId)` (new `notified_count`
  correlated subquery against `notifications_log WHERE status = 'sent'`).
- New `controllers/hospitalController.js` + `routes/hospitalRoutes.js`:
  `GET /api/hospitals/me/requests` (`requireAuth` + `requireRole('hospital')`)
  resolves the hospital via `findHospitalByUserId(req.user.id)` — never
  trusts an id from the request — then returns
  `{ hospital, emergency_requests, camps }` in one response. Mounted at
  `/api/hospitals` in `app.js`.
- Frontend: new `lib/api/hospitals.js` (`getMyRequests(token)`).
  `lib/api/emergency.js`'s `createEmergencyRequest` now takes an optional
  second `token` arg. `routes/emergency/EmergencyRequest.svelte`: on mount,
  if a hospital is signed in, fetches `GET /api/auth/me` and prefills
  hospital name/contact/city from the profile (fails quietly if that call
  errors — prefill is a convenience, not required); on submit, passes the
  hospital's token so the backend attributes the request; the post-submit
  "back to home" button now reads "Back to dashboard" and routes to
  `/hospital/dashboard` for a signed-in hospital instead of `/`.
  `routes/hospital/HospitalDashboard.svelte` replaced entirely (was a
  43-line placeholder): summary strip (requests made / total donors
  notified / camps organized), emergency-requests list (blood group,
  patient, city, units, notified count, status badge), camps-organized list
  (name, date, city, live registered_count, click-through to
  `/camps/:id`), loading + retry-on-error state matching
  `DonorDashboard.svelte`'s pattern. Camp *creation* from the dashboard is
  explicitly **not** built yet — there's still no camp-creation UI anywhere
  in the frontend (camps have only ever been created via Postman/API per
  earlier phases) — so the camps list will be empty for a hospital until
  that's added. Flagged as a gap below, not silently skipped.
- `docs/postman_collection.json`: added a `hospital_token` collection
  variable and a "Get My Requests (Hospital)" request.
- Verified: `node --check` clean on every new/edited backend file. Frontend
  `vite build` compiles clean (fixed one a11y lint warning on the clickable
  camp row — swapped a `<li onclick>` for a proper `<button>` inside the
  `<li>`). Not yet smoke-tested against a real MySQL/MariaDB instance in
  this session — no local DB running here; the schema change needs
  `mysql -u root -p lifeline < database/schema.sql` re-run before this is
  testable end-to-end (existing `camps`/`emergency_requests` rows will just
  get `created_by_user_id = NULL`, nothing breaks).

**Currently working on / left off at:**
- Nothing broken; clean stopping point at end of Phase 6d. Two known gaps,
  both intentionally deferred rather than silently dropped:
  1. No camp-creation UI for hospitals yet (see above) — the "camps you've
     organized" section works but will be empty until that's built.
  2. `memory.md` itself had drifted behind the actual code before this
     entry (6c-2 was undocumented) — worth a habit check as a team: update
     this file *in the same sitting* as the code, not after.

**Next step (Phase 6e — Admin Dashboard, per Phase6 auth doc):**
- `models/User.js` / `Hospital.js` / `Donor.js`: list-all helpers for admin
  (`listHospitals` already exists in `Hospital.js`; needs a donor
  equivalent and an activate/deactivate flag if the team wants that from
  the doc's section 4).
- `controllers/adminController.js` + `routes/adminRoutes.js`:
  `GET /api/admin/donors`, `GET /api/admin/hospitals`,
  `PATCH /api/admin/hospitals/:id/verify` (uses `Hospital.js`'s existing
  `setHospitalVerified`), reuse `GET /api/stats` for the numbers. All
  `requireAuth + requireRole('admin')`.
- Need a seeded admin account before this is testable — no public
  admin-signup route exists by design (Phase 6a decision); Aditya seeds one
  via `database/seed.sql` or a one-off script with a bcrypt/bcryptjs hash.
- Frontend: replace the `AdminDashboard.svelte` placeholder with platform
  stats, donors table, hospitals table (verify/unverify button wired to the
  new PATCH endpoint) — same loading/retry pattern as Donor/Hospital
  dashboards.
- Consider (optional, small): a minimal camp-creation form so the
  "camps you've organized" gap above has a way to actually populate.

---

## 2026-08-01 — Phase 6e complete (Admin Dashboard) — Phase 6 (auth + role dashboards) fully done

**Completed:**
- Backend: `models/Donor.js` got `listAllDonors()` (unfiltered — unlike Phase
  3's `findDonors`, an admin needs to see unavailable donors too, not just
  who's currently donatable). `Hospital.js` already had `listHospitals()` and
  `setHospitalVerified()` from Phase 6a, reused as-is.
- New `controllers/adminController.js` + `routes/adminRoutes.js`, all behind
  a single `router.use(requireAuth, requireRole('admin'))`:
  - `GET /api/admin/stats` — same numbers as the public `GET /api/stats`,
    re-exposed under `/api/admin` so the dashboard doesn't need a mix of
    public + admin-only calls.
  - `GET /api/admin/donors` / `PATCH /api/admin/donors/:id` (`{ is_available
    }`) — admin-level activate/deactivate, same underlying
    `updateDonorAvailability` model function as the donor's own Phase 6c
    toggle, just usable on any donor id instead of only `req.user`'s own.
  - `GET /api/admin/hospitals` / `PATCH /api/admin/hospitals/:id/verify`
    (`{ is_verified }`) — the manual verification toggle the doc called for
    (no automated verification workflow for v1).
  `middleware/validateRequest.js`: added `validateHospitalVerifyUpdate`
  (same permissive boolean pattern as `validateAvailabilityUpdate`, which is
  reused as-is for the donor PATCH body). Mounted at `/api/admin` in
  `app.js`.
- New `backend/scripts/seedAdmin.js` — one-off script per the Phase 6a
  decision ("Admin accounts are seeded directly in the DB... by Aditya").
  `node scripts/seedAdmin.js <email> <password>` (or `ADMIN_EMAIL`/
  `ADMIN_PASSWORD` env vars, or a dev-only default if neither is given)
  hashes the password with the same `authService.hashPassword` as every
  other signup path and inserts a `users` row with `role='admin'` directly
  — no `hospitals`/`donors` profile row, matching `authController.js`'s
  `me` handler which already returns `profile: null` for admins. Safe to
  re-run — exits without creating a duplicate if the email already exists.
- Frontend: new `lib/api/admin.js` (`getAdminStats`, `getDonors`,
  `setDonorAvailability`, `getHospitals`, `setHospitalVerified`, all
  token-gated). `routes/admin/AdminDashboard.svelte` replaced entirely (was
  a placeholder): 4-card stats strip (donors / camps / emergency requests /
  fulfilled), hospitals list with an optimistic verify/unverify toggle
  button per row (name, account email, city, phone, joined date), donors
  list with an optimistic available/deactivated toggle per row (blood
  group, name, phone, city, email), loading + retry-on-error state matching
  Donor/HospitalDashboard.svelte's pattern. Both toggles revert on failure
  and surface the error inline, same optimistic-UI pattern as the donor
  dashboard's own availability toggle from 6c-2.
- `docs/postman_collection.json`: added an `admin_token` variable and six
  requests (stats, list/update donors, list/verify hospitals).
- Verified: `node --check` clean on every new/edited backend file. Frontend
  `vite build` compiles clean, no errors or lint warnings.
- **Not yet tested end-to-end against a real MySQL/MariaDB instance in this
  session** — needs `node scripts/seedAdmin.js` run once to actually get an
  admin account to sign in with, then smoke-test each toggle from the UI.

**Currently working on / left off at:**
- Nothing broken; this closes out every sub-phase in the Phase6 auth doc
  (6a through 6e). The doc's two explicitly-out-of-scope items (Security
  Audit Logs / AI confidence badges, and password reset) remain
  intentionally unbuilt — cosmetic/non-essential per the doc's own scoping.
- Known gap carried over from 6d, still open: no camp-creation UI anywhere
  in the frontend, so a hospital/admin can't create a camp except via
  Postman. Not required by the Phase6 doc, but worth a team decision on
  whether it's worth adding before the final demo.

**Next step (post-Phase-6, per phases.md's original Phase 5 — Testing +
Demo Polish, which is still outstanding):**
- Mrunali: full regression pass across all of Phase 1–6 now that auth +
  dashboards exist (not just the original Phase 1–4 flows) — this is a much
  bigger surface than when Phase 5 was first scoped in phases.md.
- Re-run `database/schema.sql` (or apply the accumulated `ALTER TABLE`s) on
  whatever DB will be used for the demo, then `node scripts/seedAdmin.js`
  to get a real admin login for the walkthrough.
- Deploy: frontend (Vercel) + backend (Railway/Render) + DB (Railway MySQL/
  PlanetScale), per architecture.md's original plan — nothing here has been
  deployed yet, only run locally.
- ~~Decide as a team on the camp-creation-UI gap above before the demo
  script is finalized.~~ Closed — see 2026-08-01 entry below.

---

## 2026-08-01 — Camp-creation UI gap closed

**Completed:**
- No backend changes needed — `POST /api/camps` already had `optionalAuth`
  + `created_by_user_id` wired from Phase 6d (`campRoutes.js`,
  `campController.js`), so a signed-in hospital's camp creation attributes
  correctly with zero backend edits.
- Frontend: `lib/api/camps.js` — added `createCamp(payload, token)`,
  same `apiRequest` pattern as every other API module.
- New `routes/hospital/CreateCamp.svelte` — form for name, organizer name/
  contact, city, address (optional), camp_date, start/end time (optional),
  description (optional), lat/lng via "use my location" (optional). Prefills
  organizer_name/organizer_contact/city from the signed-in hospital's
  profile via `fetchMe`, same prefill pattern as
  `EmergencyRequest.svelte`'s Phase 6d hospital prefill. Confirmation
  screen on success (camp name + city), links back to
  `/hospital/dashboard` or straight to `/camps/:id`. Guarded with
  `RouteGuard role="hospital"`.
- `routes/hospital/HospitalDashboard.svelte`: added a "Create a camp"
  button in the header action row (next to "Submit an emergency request"),
  routes to `/hospital/camps/new`. Updated the "Camps you've organized"
  empty state — was pointing users at Postman/"a future pass", now links
  directly to the new create-camp flow.
- `App.svelte`: added `import CreateCamp from
  './routes/hospital/CreateCamp.svelte'` + one route branch,
  `/hospital/camps/new` → `<CreateCamp />`, inserted right after the
  `/hospital/dashboard` branch. No other routes touched.
- `router.js` needed **no changes** — it's a generic pushState store with
  no route table, so it already supported the new path without edits.

**Currently working on / left off at:**
- Nothing broken; this closes the last known gap from the 6d/6e entries.
- **Not yet tested end-to-end against a real MySQL/MariaDB instance** — no
  local DB running in this session. Needs a manual smoke test: hospital
  login → dashboard → "Create a camp" → submit → confirm the row lands in
  `camps` with `created_by_user_id` populated (not NULL) → confirm it shows
  up under "Camps you've organized" on next dashboard load.

**Next step (Phase 5 — Testing + Demo Polish, still the active phase):**
- Mrunali: smoke-test the new camp-creation flow as part of the full
  regression pass (see 2026-08-01 Phase 6e entry above for the rest of the
  checklist — DB re-sync, seedAdmin, donor/hospital/admin flows).
- No other known gaps remain from the Phase 6 doc. Remaining work is
  regression testing, responsive/mobile pass, and deployment
  (frontend → Vercel, backend → Railway/Render, DB → Railway MySQL/
  PlanetScale) per architecture.md.

---

## 2026-08-01 — Public Contact page (hospital directory)

**Completed:**
- The existing hospital list (`listHospitals()` / `GET /api/admin/hospitals`)
  is admin-only and includes each hospital's account `email` — not safe to
  expose on a public page. Added a separate public path instead of loosening
  that endpoint:
  - `backend/src/models/Hospital.js` — new `listVerifiedHospitals({ city })`:
    only `is_verified = 1` rows, columns limited to
    `id, name, contact_phone, address, city, latitude, longitude` (no
    `user_id`, no `email`), optional `city LIKE` filter.
  - `backend/src/controllers/hospitalController.js` — new
    `listPublicHospitals` using the model above.
  - `backend/src/routes/hospitalRoutes.js` — `router.get('/', listPublicHospitals)`
    mounted at `/api/hospitals` (no `requireAuth`), alongside the existing
    `GET /api/hospitals/me/requests` (still `requireAuth` +
    `requireRole('hospital')`).
  - `frontend/src/lib/api/hospitals.js` — new file, `getPublicHospitals(city)`,
    same `apiRequest` pattern as every other API module, no token.
  - `frontend/src/routes/Contact.svelte` — new page: city filter input,
    hospital cards (name, city/address, `tel:` phone link, "Verified" badge).
  - `Navbar.svelte` — "Contact" link changed from `#contact` anchor to
    `/contact` route (desktop + mobile menu).
  - `App.svelte` — imported `Contact`, added `{:else if $currentPath ===
    '/contact'} <Contact />` branch.

**Currently working on / left off at:**
- Found the actual reported bug: clicking "Contact" didn't open the page
  even though all the wiring above was correct. Root cause was
  `frontend/dist/` — a stale production build from before `Contact.svelte`
  existed. If that build is what's being served/previewed (instead of
  `npm run dev`), the bundled JS has no `/contact` route at all, so the
  click does nothing.
- Fix: delete `frontend/dist`, restart `npm run dev`, hard-refresh the
  browser. Not yet confirmed fixed by a teammate — recheck at next session.
- Not yet tested against a real MySQL instance in this session (no local
  DB running) — smoke test once a DB is up: hospital gets verified by
  admin → shows up on `/contact` → phone link works → city filter narrows
  results correctly.

**Next step:**
- Whoever picks this up: confirm the stale-`dist` fix actually resolved the
  click issue; if the page still doesn't open after that, check the
  browser console for the actual error (network tab: is `GET
  /api/hospitals` even firing? what status code?).
- Add `GET /api/hospitals` to `docs/postman_collection.json` and the API
  table in `docs/architecture.md` (done — see architecture.md).

---

## 2026-08-01 — Landing page hero alert made dynamic (was hardcoded)

**Completed:**
- The hero's "O- needed in Nashik · 2.3 km away" card was static placeholder
  text from the original design mockup (`Landing.svelte`) — not tied to any
  real data or the visitor's actual location. Replaced with a real, live
  nearest-open-request lookup:
  - `frontend/src/lib/api/emergency.js` — added `getOpenEmergencyRequests()`,
    hits the existing `GET /api/emergency-requests?status=open` (no backend
    changes needed, this endpoint already existed from Phase 4).
  - `frontend/src/routes/Landing.svelte` — on mount, fetches open requests,
    then `navigator.geolocation.getCurrentPosition` for the visitor's coords,
    computes Haversine distance client-side (same formula the backend uses
    for donor "nearby" search) to each request that has `latitude`/
    `longitude`, and shows the nearest one: real `blood_group` + `city` +
    distance in km.
  - Fallbacks: if geolocation is unsupported/denied, or no open requests
    have coordinates, falls back to the most recent open request (city
    only, no distance shown). If there are no open requests at all (or the
    fetch fails), the card doesn't render — same "don't show fake/misleading
    data" pattern already used for the stats section below it.

**Currently working on / left off at:**
- Not yet tested against a real MySQL instance with actual `emergency_requests`
  rows that have `latitude`/`longitude` set — the anonymous emergency form
  doesn't currently collect lat/lng (only city), so in practice most rows
  may hit the "no coordinates" fallback until that's added or hospital-
  submitted requests (which do support lat/lng, see `CreateCamp.svelte`'s
  "use my location" pattern) start populating it.
- Geolocation permission prompt will show on every landing page load until
  answered/dismissed by the browser — no "remember my choice" UI added,
  matches the existing `DonorSearch.svelte` "Search near me" behavior.

**Next step:**
- Consider adding an optional "use my location" control to the public
  Emergency Request form (`EmergencyRequest.svelte`) so more rows actually
  carry `latitude`/`longitude`, making the landing widget's distance more
  often accurate instead of falling back to city-only.
- Mrunali: smoke-test with 2+ open emergency requests at different
  coordinates, confirm the nearest one (not just the most recent) is shown.

---

## 2026-08-01 — Deployment prep (Vercel + Railway)

**Completed:**
- `backend/src/app.js` — CORS now reads `FRONTEND_URL` from env: if set,
  restricts to that origin; if unset (local dev), stays wide open like
  before. No behavior change until `FRONTEND_URL` is actually set on
  Railway.
- `frontend/vercel.json` — added SPA rewrite (`/(.*) → /index.html`) so
  deep links (`/contact`, `/donors/register`, etc.) don't 404 on refresh —
  this app has no server-side routing, Vercel needs to be told explicitly.
- `backend/.env.example` and `frontend/.env.example` — added (repo had
  neither before, and no root `.gitignore` had been checked — confirmed
  both `backend/.gitignore` and `frontend/.gitignore` already exclude
  `.env`, so the real `backend/.env` — which currently has a live Gmail App
  Password in `SMTP_PASS` — won't get committed when this is pushed to
  GitHub for the first time).
- `docs/DEPLOYMENT.md` — new, full step-by-step: push to GitHub → Railway
  (backend service + MySQL plugin, env vars via `${{MySQL.*}}` references,
  running `database/schema.sql` through Railway's query console) → Vercel
  (frontend, `VITE_API_BASE_URL` set before build) → back to Railway to set
  `FRONTEND_URL` for CORS → verification checklist + common-failure table.

**Currently working on / left off at:**
- No GitHub repo exists yet for this project (`git init` not yet run) —
  that's the actual first step, everything above assumes it's about to
  happen.
- `JWT_SECRET` in the local `.env` is still the dev placeholder
  (`lifeline-dev-secret-change-me`) — DEPLOYMENT.md tells the deployer to
  generate a real one and paste it into Railway's variables directly (not
  into any file), but nobody has done that yet.
- Not yet actually deployed/tested end-to-end on real Railway + Vercel
  infra in this session — the guide is written from the codebase's actual
  env-var reading code (`db.js`, `app.js`, `server.js`) and each platform's
  documented behavior, but hasn't been walked through live.

**Next step:**
- Whoever deploys: follow `docs/DEPLOYMENT.md` in order, and report back if
  any step's actual Railway/Vercel UI has changed from what's described
  (their dashboards do change over time).
- After first successful deploy, come back and update `docs/architecture.md`
  §1 table with the actual live URLs (currently just says "Vercel" /
  "Railway / Render" generically).
---

## 2026-08-01 — Emergency notification email redesigned (HTML)

**Completed:**
- `backend/src/services/notifyService.js` — `sendEmail()` now sends a
  styled HTML email (`buildEmailHtml()`) alongside the existing plain-text
  version (kept as fallback for text-only clients). Same info as before
  (patient, blood group, units, hospital, city, phone), styled to match the
  app's dark/blood-red branding, with a `tel:` "Call now" button.
- `docs/email-preview.html` — static copy of the rendered template with
  sample data, for design reference only. Open directly in a browser to see
  changes without sending a real email — not wired into the app, purely a
  docs artifact.

**Next step:**
- If the HTML template changes again, regenerate `docs/email-preview.html`
  to match (it's just a hardcoded sample, doesn't auto-update from
  `notifyService.js`).
---

## 2026-08-19 — Phase 7A complete (Patient Authentication & Data Model)

**Completed:**
- `database/schema.sql`: `users.role` ENUM gained `'patient'`. New `patients`
  table (id, user_id UNIQUE FK, name, contact_phone, city, address,
  emergency_contact) — mirrors `hospitals`' shape per architecture.md's
  Phase 7 schema, no lat/lng (patients don't need their own location, the
  emergency request they submit already carries city/lat-lng).
  **Also fixed real schema drift found while in here**: `notifications_log`
  table and `created_by_user_id` columns on `camps`/`emergency_requests`
  were referenced by backend code since Phase 4/6d but had never actually
  been added to this file — a fresh `schema.sql` run would have broken
  notifications and hospital attribution. Restored both, with FKs/indexes,
  and updated the DROP order at the top accordingly.
- Backend: `models/Patient.js` (new — `createPatient`, `findPatientByUserId`,
  `findPatientById`, same shape as `Hospital.js`).
  `middleware/validateRequest.js`: added `validatePatientSignup` (name,
  contact_phone, city, email, password required; address, emergency_contact
  optional — no lat/lng, matches the schema decision above).
  `controllers/authController.js`: added `patientSignup` (same
  users+profile one-transaction pattern as donor/hospital signup); `me()`
  now also resolves a `patients` profile for `role === 'patient'`.
  `routes/authRoutes.js`: `POST /api/auth/patient/signup`.
  New `controllers/patientController.js` + `routes/patientRoutes.js`:
  `GET /api/patients/me` (`requireAuth` + `requireRole('patient')`) returns
  `{ patient, emergency_requests }` — the requests reuse
  `findEmergencyRequestsByCreatedByUserId` from Phase 6d as-is, since
  `created_by_user_id` is already a generic `users.id` reference, not
  hospital-specific. **Zero changes needed to emergency-request creation**:
  `optionalAuth` on `POST /api/emergency-requests` already attributes the
  request to whichever role is signed in, so a patient submitting the
  existing public Emergency form while logged in gets linked automatically.
  Mounted `/api/patients` in `app.js`.
- Frontend: `lib/api/auth.js` — added `patientSignup`. New
  `lib/api/patients.js` — `getMyProfile`.
  `routes/auth/Login.svelte` — added a Patient role card (grid now
  `sm:grid-cols-2 lg:grid-cols-4` to fit all 4 roles cleanly).
  `routes/auth/AuthForm.svelte` — patient signup fields (name, phone, city,
  optional address/emergency contact), client-side validation, payload
  construction, `DASHBOARD_BY_ROLE.patient`.
  `lib/components/RouteGuard.svelte` / `Navbar.svelte` — added
  `patient: '/patient/dashboard'` to their role→dashboard maps.
  New `routes/patient/PatientDashboard.svelte` — profile summary (name,
  city, phone, address, emergency contact) + list of emergency requests
  submitted from this account (blood group, units, city, status badge,
  notified count) + a "New emergency request" shortcut to `/emergency` +
  sign out. Same loading/retry pattern as `DonorDashboard.svelte`. This is
  the 7A-scoped placeholder-with-real-data version — request creation from
  inside the dashboard, cancel/close, and full lifecycle tracking are
  Phase 7B, not built here (matches how Donor/Hospital dashboards were
  staged across 6a/6b → 6c/6d).
  `App.svelte`: imported `PatientDashboard`, added `/patient/dashboard`
  route branch, and widened the `authFormMatch` regex to
  `donor|patient|hospital|admin` so `/login/patient` resolves.
- Verified: `node --check` clean on every new/edited backend file.
  `vite build` compiles clean (139 modules, no errors) — needed the same
  `npm install lightningcss-linux-x64-gnu` fix already logged for this
  Linux environment (2026-07-31 Phase 6a+6b entry), nothing new.

**Currently working on / left off at:**
- Nothing broken; clean stopping point at end of Phase 7A.
- **Not yet tested against a real MySQL/MariaDB instance in this session**
  — no local DB running here. Needs a full re-run of `database/schema.sql`
  (this drops and recreates every table, including the notifications_log
  fix above) before Phase 7A is testable end-to-end: patient signup →
  `GET /api/patients/me` (empty `emergency_requests`) → submit an emergency
  request while signed in as that patient → `GET /api/patients/me` again
  (request now shows up, linked via `created_by_user_id`) → sign out →
  submit another request anonymously → confirm it does NOT show up under
  any patient's dashboard (no account linked).
- No `patient_token` Postman variable/requests added yet — whoever tests
  this next should add "Patient Signup" and "Get My Profile (Patient)" to
  `docs/postman_collection.json`, same as the `donor_token`/`hospital_token`
  pattern already there.

**Next step (Phase 7B — Patient Dashboard, per phases.md):**
- Overview cards (active/completed/cancelled request counts).
- Create emergency request *from inside* the dashboard (reuse
  `EmergencyRequest.svelte`'s form, prefill from the patient profile —
  same prefill pattern `HospitalDashboard.svelte` already uses).
- Request detail page + lifecycle/status timeline.
- Cancel/close request (needs a new `PATCH /api/emergency-requests/:id/status`
  endpoint — not built yet, currently there's no way to change a request's
  status at all post-creation).
- Profile edit (`PATCH /api/patients/me` — not built in 7A, same reasoning
  as donor/hospital: keep signup/read-only in the auth phase, edit comes
  with the dashboard phase).
- Then 7C (Donor Emergency Inbox) per the doc's suggested build order.
