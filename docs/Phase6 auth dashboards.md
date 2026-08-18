Phase 6 — Auth + Role Dashboards

Status: COMPLETE

Phase 6 introduced authenticated users and the initial Donor, Hospital, and Admin dashboards.
The expanded roadmap now continues with Patient and advanced management modules in
phases.md as Phases 7–10.

1. Scope Decisions

Decision

Final approach

Session

JWT stored in localStorage, sent as Authorization: Bearer <token>

Password hashing

bcrypt / bcryptjs

Admin signup

No public signup; Admin account is seeded directly in DB

User model

One users table + role-specific profile tables

Existing anonymous donor registration

Kept for backward compatibility

Public emergency request

Kept public; authentication is additive

Patient account

Added after the initial Phase 6 implementation as Phase 7

2. Current User Model

users
  id
  email (unique)
  password_hash
  role ENUM('donor','patient','hospital','admin')
  created_at
  updated_at

Role-specific tables:

donors
  user_id -> users.id (nullable for anonymous legacy donors)

patients
  user_id -> users.id (unique)
  name
  contact_phone
  city
  address
  created_at
  updated_at

hospitals
  user_id -> users.id (unique)
  name
  contact_phone
  address
  city
  latitude
  longitude
  is_verified
  created_at
  updated_at

The patient role and patients table are the planned Phase 7 schema expansion.

3. Implemented Phase 6 Backend

models/User.js

models/Hospital.js

models/Donor.js

services/authService.js

middleware/auth.js

controllers/authController.js

routes/authRoutes.js

controllers/adminController.js

routes/adminRoutes.js

Authentication endpoints

POST /api/auth/donor/signup

POST /api/auth/hospital/signup

POST /api/auth/signin

GET /api/auth/me

Existing admin endpoints

GET /api/admin/stats

GET /api/admin/donors

PATCH /api/admin/donors/:id

GET /api/admin/hospitals

PATCH /api/admin/hospitals/:id/verify

All admin endpoints use authentication + admin role authorization.

4. Implemented Phase 6 Frontend

Login

Role-based login UI for Donor / Hospital / Admin.

Admin has sign-in only.

Donor and Hospital have signup flows.

Auth state persists through authStore.js.

Protected dashboard routes use route guards.

Donor Dashboard

Blood group card.

Availability toggle.

Donation/camp history.

Profile edit.

Hospital Dashboard

Hospital profile.

Emergency requests created by the hospital.

Notified donor counts.

Camps organized by the hospital.

Admin Dashboard

Platform statistics.

Donor table.

Donor activate/deactivate.

Hospital table.

Hospital verify/unverify.

5. Phase 7 — Patient + Donor Emergency Experience

7A — Patient Auth/Data

Add patient role to users.

Add patients profile table.

Link patient accounts to emergency requests.

Keep anonymous emergency submission available.

Add POST /api/auth/patient/signup.

Add patient profile endpoint.

7B — Patient Dashboard

/patient/dashboard

Overview statistics.

New emergency request.

My active requests.

Request history.

Request detail.

Request status timeline.

Cancel/close request.

Profile edit.

Notifications.

7C — Donor Emergency Inbox

/donor/emergency-requests

Incoming matched requests.

Request detail.

Distance and urgency.

Accept.

Decline.

Optional decline reason.

Accepted request history.

7D — Response Tracking

Add a response record/status for each matched donor:

matched → notified → accepted/declined → fulfilled

Track timestamps so Patient, Hospital, and Admin see consistent progress.

6. Phase 8 — Admin + Hospital Management

Admin → Patients

List/search/filter patients.

View patient profile.

View request history.

Activate/deactivate.

View active requests.

Admin → Emergency Requests

View all requests.

Filter by blood group/city/status/urgency/date.

View matched donors.

View notification history.

Retry failed notifications.

Moderate/close requests where required.

Admin → Donors

Search/filter.

Availability.

Activate/deactivate.

Donation history.

Camp history.

Emergency response history.

Admin → Hospitals

List.

Verify/unverify.

Activate/deactivate.

View camps.

View emergency requests.

View outcomes.

Admin → Camps

All camps.

Upcoming/completed/cancelled.

Registrations.

Attendance.

Organizer.

Edit/cancel.

7. Phase 9 — Notifications + Analytics

Notification Center

Donor notifications.

Patient notifications.

Hospital notifications.

Admin notification log.

Sent/failed status.

Retry failed email.

Reports

Donors by blood group/city.

Patients by city.

Emergency request trends.

Most requested blood groups.

Completed/cancelled requests.

Camp registration/attendance.

Notification success rate.

Blood Demand Analytics

Use emergency-request demand only. Do not turn this into blood-bank inventory management.

Admin Activity Log

Record important administrative actions such as verification, activation/deactivation,
request moderation, and notification retries.

8. Explicitly Not Building

Public Admin signup.

AI reliability/confidence scoring.

Fake AI medical decisions.

Blood-bank inventory/expiry management.

Paid SMS/Twilio as the first notification channel.

Automated medical eligibility decisions.

9. Build Order

Phase 6 COMPLETE
      ↓
7A Patient Auth/Data
      ↓
7B Patient Dashboard
      ↓
7C Donor Emergency Inbox
      ↓
7D Request Response Tracking
      ↓
8 Admin + Hospital Management
      ↓
9 Notifications + Analytics
      ↓
10 Final QA + Deployment

10. Exit Criteria

Phase 6 is considered complete because authenticated Donor, Hospital, and Admin flows
and the initial dashboards are implemented.

The overall expanded platform is complete only when Phase 7–10 exit criteria in
phases.md are also satisfied.