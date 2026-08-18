Phases — lifeline

The original roadmap covered the public donor, camp, search, and emergency flows.
The expanded roadmap below keeps those completed phases intact and adds Patient,
Donor emergency-response, Hospital, Admin, and Analytics modules as incremental phases.

Phase 0 — Setup (all) ✅ COMPLETE

Repo and folder structure

Svelte + Vite + Tailwind frontend

Node + Express backend

MySQL database

Design system and Postman workspace

Exit criteria: frontend/backend run locally and backend can connect to MySQL.

Phase 1 — Core Data + Donor Registration ✅ COMPLETE

donors, camps, camp_registrations, emergency_requests

Donor registration API/UI

Validation and MySQL persistence

Exit criteria: donor registration works end-to-end.

Phase 2 — Camp Management ✅ COMPLETE

Create/list/detail camp APIs

Camp detail UI

Donor camp registration

Demo camp seed data

Exit criteria: organizer can create a camp and donors can register.

Phase 3 — Search + Location ✅ COMPLETE

Blood-group and city filtering

Nearby donor search using Haversine distance

Distance-sorted results

Exit criteria: matching donors can be searched and ranked by distance.

Phase 4 — Emergency Requests + Notifications ✅ COMPLETE

Emergency request creation

Donor matching by blood group + location

Nodemailer/in-app notification service

Notification logs

Request status APIs

Exit criteria: matching donors are visibly notified.

Phase 5 — Testing + Demo Polish ✅ COMPLETE / MAINTENANCE

Regression testing

Postman collection

README/demo documentation

Responsive pass

Vercel + Railway deployment

Exit criteria: existing public flows remain demo-ready.

Phase 6 — Authentication + Role Dashboards ✅ COMPLETE

6a — Auth Foundation

users table

JWT authentication

Password hashing

Role middleware

Donor/Hospital signup

Seeded Admin account

6b — Login + Route Guards

Role-based login

Auth store

Protected routes

Dashboard redirects

6c — Donor Dashboard

Donor profile

Blood group card

Availability toggle

Donation/camp history

6d — Hospital Dashboard

Hospital profile

Requests/camps created by the hospital

Notified donor counts

6e — Admin Dashboard

Platform statistics

Donor management

Hospital verification

Admin-only APIs

Current status: Phase 6 auth and the initial Donor/Hospital/Admin dashboards are already implemented according to memory.md.

Phase 7 — Patient + Donor Emergency Experience

This is the next major feature phase. It adds the missing Patient account/dashboard and
turns the existing notification log into an actual donor response workflow.

Phase 7A — Patient Authentication & Data Model

Aditya + Mohit

Add patient to the users.role enum.

Create patients table linked to users.

Add nullable created_by_user_id to emergency_requests where needed.

Keep public/anonymous emergency submission working.

Add patient signup/signin and GET /api/patients/me.

Exit criteria: patient can sign up/sign in and their profile is linked to their requests.

Phase 7B — Patient Dashboard

Sneha + Mohit

/patient/dashboard

Overview cards: active requests, completed requests, cancelled requests.

Create emergency request.

My requests/history.

Request detail page.

Request lifecycle/status timeline.

Cancel/close request.

Profile edit.

Notifications.

Exit criteria: logged-in patient can create, view, track, and close their own requests.

Phase 7C — Donor Emergency Inbox

Sneha + Mohit

Incoming emergency request list for donors.

Request detail with blood group, units, city/hospital, distance, and urgency.

Accept / decline actions.

Optional decline reason.

Accepted-request history.

Notification state changes.

Exit criteria: a matched donor can see an incoming request and respond to it.

Phase 7D — Request Response Tracking

Mohit + Aditya

Track notified donors.

Track accepted/declined responses.

Add response status and timestamps.

Patient sees response progress.

Hospital sees response progress.

Prevent duplicate responses.

Exit criteria: one emergency request shows accurate notified, accepted, declined, and completed states.

Phase 7E — Patient Search Experience

Sneha + Mohit

Donor search inside patient dashboard.

Blood group filter.

City filter.

Distance filter.

Available-only filter.

Safe donor contact flow.

Exit criteria: patient can find available matching donors without exposing unnecessary private data.

Phase 8 — Complete Admin + Hospital Management

Phase 8A — Admin Patient Management

Aditya + Mohit + Sneha

All patients table.

Search/filter by name, city, status.

View patient profile.

View request history.

Activate/deactivate patient account.

View active emergency request.

Exit criteria: Admin can manage and inspect patient accounts safely.

Phase 8B — Admin Emergency Management

All emergency requests.

Filter by status, blood group, city, urgency, date.

View matched donors.

View notification history.

Retry failed notifications.

Close/cancel request when required by moderation/admin workflow.

Exit criteria: Admin can monitor the full emergency-request lifecycle.

Phase 8C — Donor Management Upgrade

Search/filter all donors.

Available/unavailable status.

Activate/deactivate donor.

View donation/camp history.

View emergency response history.

Optional verification flags for profile/contact verification.

Exit criteria: Admin can manage the donor directory without changing donor-owned data incorrectly.

Phase 8D — Hospital / NGO Management Upgrade

Hospital list.

Verify/unverify.

Activate/deactivate.

View hospital profile.

View camps created.

View emergency requests created.

View request outcomes.

Exit criteria: Admin has complete organization oversight.

Phase 8E — Camp Management Upgrade

Admin all-camps view.

Upcoming/completed/cancelled filters.

Registered donor count.

Attendance status.

Organizer information.

Camp edit/cancel controls.

Exit criteria: Admin and organizers can manage the full camp lifecycle.

Phase 9 — Notifications, Reports & Analytics

Phase 9A — Notification Center

Donor notifications.

Patient notifications.

Hospital notifications.

Admin notification logs.

Sent/failed status.

Retry failed email notifications.

Phase 9B — Admin Reports

Donors by blood group.

Donors by city.

Patients by city.

Emergency requests over time.

Most requested blood groups.

Completed vs cancelled requests.

Camp registrations and attendance.

Notification success/failure rate.

Phase 9C — Blood Demand Analytics

This is demand analytics only, not blood-bank inventory.

Current emergency demand by blood group.

City-wise demand.

High-demand blood groups.

Request trend charts.

Exit criteria: Admin dashboard provides useful platform-level operational insights.

Phase 9D — Basic Admin Activity Log

Admin login/activity records.

Donor activation/deactivation.

Patient activation/deactivation.

Hospital verification changes.

Emergency request moderation.

Notification retry actions.

Exit criteria: important administrative actions can be reviewed.

Phase 10 — Final QA + Production Hardening

Testing

Role-based authorization tests.

Donor/patient/hospital ownership tests.

Emergency request lifecycle tests.

Notification tests.

Camp tests.

Search/location tests.

Validation and error handling.

Mobile/responsive testing.

Security

Verify JWT expiry.

Verify password hashing.

Verify role guards.

Verify users cannot access another user's private dashboard data.

Verify admin-only endpoints.

Verify private donor contact data is not unnecessarily exposed.

Confirm .env secrets are never committed.

Deployment

Final MySQL schema/seed.

Railway backend.

Railway MySQL.

Vercel frontend.

Production CORS.

Final smoke test.

Final exit criteria: all four roles work end-to-end and the demo covers donor,
patient, hospital/NGO, emergency, camp, admin, notification, and reporting workflows.

Suggested Development Order

Phase 0 → 1 → 2 + 3 → 4 → 5 → 6
                               ↓
                         Phase 7 Patient
                               ↓
                    Phase 8 Admin/Hospital
                               ↓
                    Phase 9 Analytics
                               ↓
                         Phase 10 QA

Do not start Phase 9 analytics before Phase 7 request-response data is stable.
Phase 8 and Phase 9 can partially run in parallel after the core Phase 7 data model is stable.