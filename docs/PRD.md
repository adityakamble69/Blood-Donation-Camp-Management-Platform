# PRD — Blood Donation Camp Management Platform ("lifeline")

## 1. Problem Statement
Blood donors and blood-needing patients are disconnected. Hospitals/NGOs run donation
camps but have no central system to register donors, search them by blood group and
location, or reach them fast during an emergency. This platform closes that gap.

## 2. Goals
- Let hospitals/NGOs organize and manage blood donation camps.
- Let donors register once and be discoverable by blood group + location.
- Let patients/relatives raise an emergency request and reach matching donors fast.
- Keep the system simple enough for a 4-person team to ship in phases.

## 3. Non-Goals (v1)
- Payment / monetization of any kind.
- Blood bank inventory management (units in fridge, expiry tracking).
- Donor health screening / medical eligibility automation.
- Native mobile app (web-first, responsive).

## 4. User Roles
| Role | Can do |
|---|---|
| **Donor** | Register, update availability, view/join camps, receive emergency alerts |
| **Patient / Relative** | Submit emergency request, search donors, view camps |
| **Hospital / NGO (Organizer)** | Create & manage camps, view registered donors for a camp |
| **Admin (implicit, TL-controlled)** | Oversee data, moderate, manual notification trigger if automated one fails |

## 5. Core Features (mapped to roadmap)
1. Donor registration — name, blood group, location, contact
2. Camp management — schedule camps, register attendees
3. Donor data stored in search-friendly DB structure
4. Search donors by blood group (filter + display)
5. Nearby-location filtering (closest donors to patient)
6. Emergency request system (submit urgent request)
7. Notify matching donors (alert on blood-group match)
8. Final testing + demo

## 6. Success Criteria (for demo)
- A donor can register in under 1 minute.
- A patient can submit an emergency request and see a ranked list of matching,
  nearby donors in under 5 seconds.
- An organizer can create a camp and see the live list of registered donors.
- At least one working notification path (email or SMS or on-screen alert) fires
  when a new emergency request matches a donor's blood group.

## 7. Out of Scope Risks (call out early)
- Real SMS/notification providers (Twilio etc.) need paid credits — use email
  (Nodemailer) or in-app alert as the demo-safe fallback.
- Precise geolocation requires either browser Geolocation API (patient side) or
  manually entered city/lat-long (donor side) — v1 uses city + optional lat/long.

## 8. Team
Aditya (TL, Database) · Sneha (Frontend) · Mohit (Backend) · Mrunali (Testing, Docs, Deployment)
