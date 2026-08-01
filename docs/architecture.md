# Architecture — lifeline

## 1. Tech Stack
| Layer | Choice |
|---|---|
| Frontend | Svelte (Vite) + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MySQL |
| ORM (recommended) | Sequelize or Prisma (pick one, Aditya + Mohit decide) |
| Deployment (frontend) | Vercel — see `docs/DEPLOYMENT.md` for full steps |
| Deployment (backend) | Railway |
| Deployment (DB) | Railway MySQL |
| Notifications | Nodemailer (email) for demo; Twilio SMS optional stretch |

## 2. High-Level App Flow

```
[Donor] --register--> [Frontend: Donor Form] --POST /api/donors--> [Backend] --> [MySQL: donors]

[Patient] --search--> [Frontend: Search Page] --GET /api/donors?blood_group=&city=--> [Backend]
                                                                                 --> [MySQL query]
                                                                                 <-- ranked donor list

[Patient] --emergency--> [Frontend: Emergency Form] --POST /api/emergency-requests--> [Backend]
                                                            --> [MySQL: emergency_requests]
                                                            --> [Match donors by blood_group + city]
                                                            --> [Notification service] --> [Matching donors]

[Organizer] --create camp--> [Frontend: Camp Form] --POST /api/camps--> [Backend] --> [MySQL: camps]
[Donor] --join camp--> POST /api/camps/:id/register --> [MySQL: camp_registrations]
```

## 3. Folder & File Structure

```
lifeline/
├── frontend/                      # Sneha
│   ├── src/
│   │   ├── lib/
│   │   │   ├── components/        # Navbar.svelte, DonorCard.svelte, CampCard.svelte,
│   │   │   │                      # EmergencyBanner.svelte, BloodBadge.svelte
│   │   │   ├── api/                # api.js (fetch wrapper), donors.js, camps.js, emergency.js
│   │   │   └── stores/              # donorStore.js, authStore.js (if auth added)
│   │   ├── routes/ (or pages/)
│   │   │   ├── +page.svelte         # Landing page
│   │   │   ├── donors/register/     # Donor registration
│   │   │   ├── donors/search/       # Search donors
│   │   │   ├── camps/                # Camp listing + camp detail
│   │   │   └── emergency/            # Emergency request form
│   │   ├── app.css                   # Tailwind entry
│   │   └── main.js
│   ├── static/
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                        # Mohit
│   ├── src/
│   │   ├── config/db.js             # MySQL connection
│   │   ├── models/                  # Donor.js, Camp.js, CampRegistration.js, EmergencyRequest.js
│   │   ├── controllers/             # donorController.js, campController.js, emergencyController.js
│   │   ├── routes/                  # donorRoutes.js, campRoutes.js, emergencyRoutes.js
│   │   ├── services/                # notifyService.js, geoService.js (Haversine)
│   │   ├── middleware/              # errorHandler.js, validateRequest.js
│   │   └── app.js
│   ├── server.js
│   └── .env.example
│
├── database/                       # Aditya
│   ├── schema.sql                   # CREATE TABLE statements
│   ├── seed.sql                     # dummy data for testing/demo
│   └── er-diagram.png
│
├── docs/                            # Mrunali + all
│   ├── PRD.md
│   ├── architecture.md
│   ├── rules.md
│   ├── phases.md
│   ├── design.md
│   ├── memory.md
│   └── postman_collection.json
│
└── README.md
```

## 4. API Contract (v1 — Mohit + Aditya finalize together)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/donors | Register donor |
| GET | /api/donors?blood_group=&city= | Search/filter donors |
| GET | /api/donors/nearby?lat=&lng=&blood_group= | Nearby donors (Haversine) |
| GET | /api/donors/:id | Donor detail |
| POST | /api/camps | Create camp |
| GET | /api/camps | List camps |
| GET | /api/camps/:id | Camp detail |
| POST | /api/camps/:id/register | Donor registers for camp |
| POST | /api/emergency-requests | Submit emergency request |
| GET | /api/emergency-requests?status=open | List open requests — used by landing page's nearest-alert widget |
| GET | /api/emergency-requests/:id | Request status |
| GET | /api/hospitals?city= | Public — verified hospital directory for Contact page (name, phone, address, city only; no auth, no email) |
| GET | /api/hospitals/me/requests | Hospital dashboard data — requireAuth + requireRole('hospital') |
| (internal) | notifyService.notifyMatchingDonors() | Called after emergency request created |

## 5. Data Flow Notes
- Backend never trusts frontend-computed distance — nearby search always computed
  server-side (Haversine formula in the SQL query or in JS after fetching candidates).
- Emergency request creation is the single trigger point for notification — keep
  that logic in one service (`notifyService.js`), not scattered in controllers.
- Landing page's hero alert (post-Phase-4 addition) computes distance
  client-side in `Landing.svelte` against the already-fetched, capped
  (`LIMIT 100`) open-requests list — this is display-only, not a trusted
  search result, so it doesn't need a dedicated server-side "nearby" query
  like `/api/donors/nearby` does.