Architecture — lifeline

1. Tech Stack

Layer

Choice

Frontend

Svelte (Vite) + Tailwind CSS

Backend

Node.js + Express.js

Database

MySQL

ORM (recommended)

Sequelize or Prisma (pick one, Aditya + Mohit decide)

Deployment (frontend)

Vercel

Deployment (backend)

Railway

Deployment (DB)

Railway MySQL

Notifications

Nodemailer email for demo; in-app notifications; Twilio optional stretch

Authentication

JWT + bcrypt/bcryptjs

2. Roles

Admin
 ├── Donor management
 ├── Patient management
 ├── Hospital/NGO verification
 ├── Camp management
 ├── Emergency request management
 ├── Notification monitoring
 └── Reports/analytics

Donor
 ├── Profile
 ├── Availability
 ├── Camps
 ├── Donation history
 └── Emergency request inbox

Patient
 ├── Profile
 ├── Search donors
 ├── Create emergency request
 ├── Track requests
 └── Notification/history

Hospital / NGO
 ├── Organization profile
 ├── Camps
 ├── Camp registrations
 ├── Emergency requests
 └── Donor response tracking

3. High-Level App Flow

[Donor] --signup/register--> [Donor Profile] --> [My Dashboard]
                                      |
                                      +--> availability
                                      +--> camps
                                      +--> donation history
                                      +--> emergency inbox

[Patient] --signup--> [Patient Profile] --> [Patient Dashboard]
                                      |
                                      +--> search nearby donors
                                      +--> create emergency request
                                      +--> track request
                                      +--> see donor responses

[Hospital/NGO] --signup--> [Hospital Profile] --> [Hospital Dashboard]
                                      |
                                      +--> create/manage camps
                                      +--> create emergency request
                                      +--> monitor donor responses

[Emergency Request]
       |
       +--> match blood group + location + availability
       |
       +--> notifications_log
       |
       +--> matching donors
       |
       +--> donor accepts/declines
       |
       +--> patient/hospital sees progress
       |
       +--> completed / cancelled

[Admin] --> [Admin Dashboard]
              |
              +--> donors
              +--> patients
              +--> hospitals
              +--> camps
              +--> emergency requests
              +--> notifications
              +--> reports

4. Database Model

Core authentication

users
  id
  email UNIQUE
  password_hash
  role ENUM('donor','patient','hospital','admin')
  created_at
  updated_at

Role profiles

donors
  id
  user_id NULL UNIQUE -> users.id
  name
  blood_group
  phone
  email
  city
  address
  latitude
  longitude
  is_available
  created_at
  updated_at

patients
  id
  user_id UNIQUE -> users.id
  name
  phone
  email
  city
  address
  emergency_contact
  created_at
  updated_at

hospitals
  id
  user_id UNIQUE -> users.id
  name
  contact_phone
  address
  city
  latitude
  longitude
  is_verified
  is_active
  created_at
  updated_at

Existing core tables

camps
  id
  organizer_name
  organizer_contact
  created_by_user_id NULL -> users.id
  name
  date/time
  address/city
  latitude/longitude
  capacity
  status
  created_at
  updated_at

camp_registrations
  id
  camp_id -> camps.id
  donor_id -> donors.id
  status
  registered_at
  attended_at

emergency_requests
  id
  created_by_user_id NULL -> users.id
  patient_name
  contact_phone
  blood_group
  city
  hospital_name
  units_needed
  urgency
  latitude
  longitude
  status
  created_at
  updated_at

emergency_request_donors
  id
  emergency_request_id -> emergency_requests.id
  donor_id -> donors.id
  match_distance_km
  notification_status
  response_status
  response_reason
  notified_at
  responded_at
  fulfilled_at

notifications_log
  id
  emergency_request_id
  donor_id NULL
  user_id NULL
  channel ENUM('email','in_app')
  status ENUM('sent','failed')
  error_message
  sent_at

emergency_request_donors is the recommended Phase 7 addition because it gives the
system a durable record of which donors were matched, notified, accepted, or declined.

5. Folder & File Structure

lifeline/
├── frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── components/
│   │   │   │   ├── Navbar.svelte
│   │   │   │   ├── DonorCard.svelte
│   │   │   │   ├── PatientRequestCard.svelte
│   │   │   │   ├── CampCard.svelte
│   │   │   │   ├── EmergencyBanner.svelte
│   │   │   │   ├── NotificationBell.svelte
│   │   │   │   └── BloodBadge.svelte
│   │   │   ├── api/
│   │   │   │   ├── api.js
│   │   │   │   ├── auth.js
│   │   │   │   ├── donors.js
│   │   │   │   ├── patients.js
│   │   │   │   ├── hospitals.js
│   │   │   │   ├── camps.js
│   │   │   │   ├── emergency.js
│   │   │   │   ├── notifications.js
│   │   │   │   └── admin.js
│   │   │   └── stores/
│   │   │       ├── authStore.js
│   │   │       └── notificationStore.js
│   │   ├── routes/
│   │   │   ├── Landing.svelte
│   │   │   ├── login/
│   │   │   ├── donor/
│   │   │   │   └── dashboard/
│   │   │   ├── patient/
│   │   │   │   └── dashboard/
│   │   │   ├── hospital/
│   │   │   │   └── dashboard/
│   │   │   ├── admin/
│   │   │   │   └── dashboard/
│   │   │   ├── donors/search/
│   │   │   ├── camps/
│   │   │   └── emergency/
│   │   └── app.css
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Donor.js
│   │   │   ├── Patient.js
│   │   │   ├── Hospital.js
│   │   │   ├── Camp.js
│   │   │   ├── CampRegistration.js
│   │   │   ├── EmergencyRequest.js
│   │   │   ├── EmergencyRequestDonor.js
│   │   │   └── NotificationLog.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── donorController.js
│   │   │   ├── patientController.js
│   │   │   ├── hospitalController.js
│   │   │   ├── campController.js
│   │   │   ├── emergencyController.js
│   │   │   ├── notificationController.js
│   │   │   └── adminController.js
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── notifyService.js
│   │   │   └── geoService.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validateRequest.js
│   │   └── app.js
│   └── server.js
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── er-diagram.png
│
└── docs/
    ├── PRD.md
    ├── architecture.md
    ├── rules.md
    ├── phases.md
    ├── design.md
    ├── memory.md
    └── postman_collection.json

6. API Contract — Current + Planned

Authentication

Method

Endpoint

Purpose

POST

/api/auth/donor/signup

Donor signup

POST

/api/auth/patient/signup

Patient signup — Phase 7

POST

/api/auth/hospital/signup

Hospital signup

POST

/api/auth/signin

Shared sign-in

GET

/api/auth/me

Current authenticated user

Donors

Method

Endpoint

Purpose

POST

/api/donors

Anonymous donor registration

GET

/api/donors

Search/filter donors

GET

/api/donors/nearby

Nearby donors

GET

/api/donors/:id

Donor detail

GET

/api/donors/me

Logged-in donor profile/history

PATCH

/api/donors/me

Donor availability/profile updates

GET

/api/donors/me/emergency-requests

Donor emergency inbox — Phase 7

PATCH

/api/donors/me/emergency-requests/:id

Accept/decline — Phase 7

Patients

Method

Endpoint

Purpose

GET

/api/patients/me

Patient profile/history — Phase 7

PATCH

/api/patients/me

Patient profile update — Phase 7

GET

/api/patients/me/requests

Patient's requests — Phase 7

GET

/api/patients/me/requests/:id

Request detail — Phase 7

Camps

Method

Endpoint

Purpose

POST

/api/camps

Create camp

GET

/api/camps

List camps

GET

/api/camps/:id

Camp detail

POST

/api/camps/:id/register

Donor registers for camp

Emergency Requests

Method

Endpoint

Purpose

POST

/api/emergency-requests

Create emergency request

GET

/api/emergency-requests

Public/open request list

GET

/api/emergency-requests/:id

Request status

GET

/api/emergency-requests/:id/notifications

Notification log

GET

/api/emergency-requests/:id/donors

Matched donor responses — Phase 7

PATCH

/api/emergency-requests/:id/status

Request lifecycle update — Phase 7

Hospital

Method

Endpoint

Purpose

GET

/api/hospitals

Public verified hospital directory

GET

/api/hospitals/me/requests

Hospital requests

GET

/api/hospitals/me/camps

Hospital camps — Phase 8

Admin

Method

Endpoint

Purpose

GET

/api/admin/stats

Admin dashboard stats

GET

/api/admin/donors

All donors

PATCH

/api/admin/donors/:id

Donor management

GET

/api/admin/patients

All patients — Phase 8

PATCH

/api/admin/patients/:id

Patient management — Phase 8

GET

/api/admin/hospitals

All hospitals

PATCH

/api/admin/hospitals/:id/verify

Hospital verification

GET

/api/admin/camps

All camps — Phase 8

GET

/api/admin/emergency-requests

All emergency requests — Phase 8

POST

/api/admin/notifications/:id/retry

Retry failed notification — Phase 8

GET

/api/admin/reports/*

Reports/analytics — Phase 9

7. Security & Data Rules

Backend never trusts frontend-computed distance for trusted search.

Every endpoint validates input on the backend.

Role guards protect dashboard/admin endpoints.

Users can access only their own private patient/donor/hospital data unless an authorized admin/organizer endpoint allows otherwise.

Donor phone/email must not be unnecessarily exposed in public search results.

Emergency request creation remains the single trigger point for matching + notification logic.

All dates/times are stored in UTC.

Secrets remain in .env and are never committed.