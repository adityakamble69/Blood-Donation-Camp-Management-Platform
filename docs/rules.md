# Rules — lifeline

## Do
- Follow the folder structure in `architecture.md` — don't create random new top-level folders.
- Every API endpoint returns JSON in the shape: `{ success: boolean, data, message }`.
- Validate all form input on both frontend (UX) and backend (security) — never trust
  frontend-only validation.
- Blood group values are always one of: `A+ A- B+ B- O+ O- AB+ AB-` — validate against
  this exact set, both frontend dropdown and backend enum.
- Store phone numbers as strings, not numbers (leading zeros / country codes break otherwise).
- All dates/times stored in UTC in MySQL; format for display on the frontend only.
- Commit small, working chunks — one feature per commit, not one giant commit at the end.
- Before pushing, pull latest from `main`/`dev` to avoid merge conflicts.
- Update `memory.md` at the end of each work session — what got done, what file you were in.
- Use `.env` for all secrets (DB password, API keys) — never hardcode, never commit `.env`.
- Write a short comment above any non-obvious SQL query or geolocation math.

## Avoid
- Don't put business logic inside Svelte components — API calls go through `lib/api/`.
- Don't query MySQL directly from route files — always go through `controllers/` → `models/`.
- Don't skip error handling on API calls — every fetch needs a try/catch + user-facing message.
- Don't hardcode API URLs in the frontend — use a single `BASE_URL` config/env variable.
- Don't store raw lat/long from unverified user input without basic range validation
  (lat -90 to 90, lng -180 to 180).
- Don't build the SMS/Twilio notification path first — build email/in-app alert first
  (free, no credits needed), Twilio is a stretch goal only.
- Don't merge directly to `main` without at least one other teammate reviewing (even a
  quick look) — use PRs/branches, not direct pushes, once more than one person touches
  the same file.
- Don't leave `console.log` debug statements in committed code — clean up before commit.
- Don't reinvent the color/type system — follow `design.md` tokens exactly so all pages
  look consistent across whoever builds them.

## Branching (suggested)
- `main` — always working/demo-able
- `dev` — integration branch
- `feature/donor-registration`, `feature/camp-management`, `feature/emergency-request`, etc.
  — one branch per roadmap item, merge into `dev` when working, `dev` → `main` before demo.
