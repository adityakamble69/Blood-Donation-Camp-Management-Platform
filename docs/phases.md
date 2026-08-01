# Phases — lifeline

Roadmap ke 8 steps ko 5 phases mein group kiya hai, taaki team parallel kaam kar sake.

## Phase 0 — Setup (all)
- Repo create, folder structure set (per `architecture.md`)
- Tech stack install: Svelte+Vite+Tailwind (Sneha), Node+Express (Mohit), MySQL (Aditya)
- `design.md` finalize — colors/fonts/components so Sneha has a single source of truth
- Postman workspace set up (Mrunali)
- **Exit criteria:** empty frontend + empty backend both run locally, backend connects to MySQL.

## Phase 1 — Core Data + Donor Registration (Roadmap 1–3)
- Aditya: `schema.sql` — donors, camps, camp_registrations, emergency_requests tables
- Mohit: `POST /api/donors`, `GET /api/donors/:id`, basic validation middleware
- Sneha: Donor registration form UI (name, blood group, location, contact) + landing page
- Mrunali: test donor registration end-to-end, log bugs
- **Exit criteria:** a donor can register through the UI and the row appears in MySQL.

## Phase 2 — Camp Management (Roadmap 2) ✅ COMPLETE
- Aditya: review camp/camp_registrations schema, add indexes
- Mohit: `POST /api/camps`, `GET /api/camps`, `GET /api/camps/:id`, `POST /api/camps/:id/register`
- Sneha: Camp listing page, camp detail page, "join camp" button flow
- Mrunali: seed dummy camps for demo, test registration flow
- **Exit criteria:** organizer can create a camp, donor can register for it, list updates live.

## Phase 3 — Search + Location (Roadmap 4–5) ✅ COMPLETE
- Mohit: `GET /api/donors?blood_group=&city=`, `GET /api/donors/nearby` (Haversine query)
- Aditya: confirm lat/long columns indexed, help optimize the nearby query
- Sneha: Search Donors page — blood group filter dropdown, city input, results grid,
  "sort by distance" toggle
- Mrunali: test filter combinations, edge cases (no results, invalid blood group)
- **Exit criteria:** searching by blood group + city returns correct, distance-sorted donors.

## Phase 4 — Emergency Requests + Notifications (Roadmap 6–7)
- Mohit: `POST /api/emergency-requests`, `notifyService.js` (match donors by blood group
  + city/nearby, send email via Nodemailer or in-app alert)
- Aditya: `emergency_requests` + `notifications_log` tables, review match query performance
- Sneha: Emergency Request form, confirmation screen, (optional) donor-side "incoming
  request" alert UI
- Mrunali: test notification actually fires and reaches the right donors only
- **Exit criteria:** submitting an emergency request notifies at least matching-blood-group
  donors, visibly (email inbox or in-app).

## Phase 5 — Testing + Demo Polish (Roadmap 8)
- Mrunali: full regression pass, Postman collection finalized, README written, demo script
- All: fix bugs found, responsive/mobile pass, deploy frontend (Vercel) + backend (Railway)
- Aditya: final DB backup/seed for demo, walk through full app as TL
- **Exit criteria:** deployed, working demo covering all 8 roadmap steps, no console errors.

---
**Suggested order of work:** Phase 0 → 1 → 2 and 3 can run partially in parallel once
Phase 1 backend/DB basics exist → 4 → 5.