PRD — Blood Donation Camp Management Platform ("lifeline")

1. Problem Statement

Blood donors and blood-needing patients are disconnected. Hospitals/NGOs run donation
camps but have no central system to register donors, search them by blood group and
location, reach them quickly during an emergency, and track the complete request lifecycle.
Lifeline closes this gap through role-based donor, patient, hospital/NGO, and admin workflows.

2. Goals

Let donors register once, manage availability, join camps, and respond to emergency requests.

Let patients/relatives create and track blood requests and find matching nearby donors.

Let hospitals/NGOs create and manage camps and emergency requests.

Let admins manage donors, patients, hospitals, camps, emergency requests, notifications, and reports.

Provide role-based dashboards with protected access.

Keep the system simple enough for the 4-person team to ship incrementally.

3. Non-Goals (v1)

Payment / monetization of any kind.

Blood bank inventory management (units in fridge, expiry tracking).

Automated donor health screening / medical eligibility decisions.

Native mobile app (web-first, responsive).

AI reliability scoring or fake AI confidence badges.

Paid SMS/Twilio as the primary notification path.

4. User Roles

Role

Main capabilities

Donor

Register, manage profile, update availability, view/join camps, receive emergency alerts, accept/decline requests, view donation history

Patient / Relative

Create emergency requests, search donors, view camps, track request status, view matched/accepted donor progress, manage profile

Hospital / NGO

Manage organization profile, create/manage camps, view camp registrations, create/manage emergency requests, view matched/notified/responded donors

Admin

Platform overview, donor management, patient management, hospital verification, camp management, emergency request management, notification monitoring, reports, moderation

Admin accounts are seeded directly in the database; there is no public admin signup.

5. Core Features

A. Authentication & Access

Role-based login: Donor / Patient / Hospital / Admin

Donor, Patient, and Hospital signup

Seeded Admin account

JWT authentication and protected dashboard routes

Role-based authorization

Profile management and password change

B. Donor

Donor registration — name, blood group, location, contact

Availability toggle

Emergency incoming-request inbox

Accept / decline emergency request

Donation history

Camp registration and camp history

Profile edit

Notification center

C. Patient

Patient registration/login

Patient dashboard

Create emergency blood request

My requests/history

Request lifecycle tracking

Search/filter nearby donors

View matched donor count and response progress

Cancel/close request when appropriate

Profile management

Notifications

D. Hospital / NGO

Hospital/NGO signup and profile

Admin verification

Create/edit/cancel camps

View camp registrations and attendance status

Create emergency requests

Track matched, notified, accepted, and declined donors

Mark blood arranged / request completed

Organization dashboard

E. Admin

Platform dashboard and live statistics

Donor management

Patient management

Hospital/NGO management and verification

Camp management

Emergency request management

Notification monitoring and retry for failed notifications

Basic moderation / activate-deactivate controls

Reports and analytics

Basic admin activity log

F. Search, Location & Matching

Search donors by blood group

Filter by city

Nearby donor search using Haversine distance

Availability-aware results

Blood-group + location matching for emergency requests

Server-side distance calculation for trusted search results

G. Notifications

Emergency request matching notification

Donor incoming-request notification

Patient request status notification

Hospital request progress notification

In-app notification log

Email notification via Nodemailer for demo

Retry failed notifications from Admin

H. Camps

Camp listing/detail

Create/manage camp

Donor registration

Registration/attendance tracking

Camp statistics

6. Emergency Request Lifecycle

Created
  ↓
Matching Donors
  ↓
Donors Notified
  ↓
Donor Responses
  ├── Accepted
  └── Declined
  ↓
Blood Arranged
  ↓
Completed

Requests may also be cancelled when they are no longer required.

7. Success Criteria (for demo)

A donor can register/sign in and update availability quickly.

A patient can create an emergency request and see matching nearby donors quickly.

Matching donors receive a visible notification.

A donor can accept/decline an emergency request.

A patient can track an emergency request from creation through completion/cancellation.

An organizer can create a camp and see registered donors.

An admin can manage donors, patients, hospitals, camps, emergency requests, and notification status.

Dashboard data is protected by role-based authorization.

8. Out of Scope Risks / Constraints

Real SMS/Twilio providers need paid credits; use email/in-app notifications for the demo.

Precise geolocation uses browser Geolocation API or manually entered city/lat-long.

Blood-bank stock/inventory is intentionally not modeled.

Medical eligibility remains informational/user-controlled; the system must not make medical decisions.

9. Team

Aditya (TL, Database) · Sneha (Frontend) · Mohit (Backend) · Mrunali (Testing, Docs, Deployment)