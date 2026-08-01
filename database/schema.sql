-- lifeline database schema
-- Owner: Aditya
-- Phase 1 — Core Data + Donor Registration (Roadmap 1-3)
-- Tables here: donors, camps, camp_registrations, emergency_requests.
-- notifications_log is added in Phase 4 alongside the notification service.
-- Phase 6a — Auth: users, hospitals tables added; donors gets a nullable
-- user_id FK so existing anonymous donor rows (Phase 1-4) keep working
-- untouched, and gets populated only when a donor signs up.

-- UTC storage note (rules.md: "all dates/times stored in UTC"): we use MySQL's
-- TIMESTAMP type for created_at/updated_at, which MySQL always stores internally
-- as UTC and converts on read/write using the connection's time_zone. The backend
-- pool (src/config/db.js) sets the connection time_zone to '+00:00', so what the
-- app sees is UTC. DATE/TIME columns below (camp_date, last_donation_date, etc.)
-- are plain calendar values with no timezone conversion, which is what we want
-- for a date picked by a user rather than a server-generated instant.

-- Reset order matters: children before parents, so re-running this file is safe in dev.
DROP TABLE IF EXISTS camp_registrations;
DROP TABLE IF EXISTS emergency_requests;
DROP TABLE IF EXISTS camps;
DROP TABLE IF EXISTS donors;
DROP TABLE IF EXISTS hospitals;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------------
-- users
-- Phase 6a. One shared table for all roles (donor/hospital/admin) rather than
-- three separate login tables — avoids duplicating email/password logic;
-- role-specific data lives in donors/hospitals, linked by user_id.
-- Admin rows are never created via public signup (seeded directly, see
-- docs/Phase6 auth dashboards.md section 1) — no public admin-signup endpoint
-- exists in authRoutes.js.
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('donor','hospital','admin') NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_users_role (role)
);

-- ---------------------------------------------------------------------------
-- hospitals
-- Phase 6a. Parallel to donors — one row per hospital user. is_verified is a
-- manual admin toggle for v1 (no automated verification workflow).
-- ---------------------------------------------------------------------------
CREATE TABLE hospitals (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL UNIQUE,
  name            VARCHAR(150) NOT NULL,
  contact_phone   VARCHAR(20) NOT NULL,
  address         VARCHAR(255) NULL,
  city            VARCHAR(100) NOT NULL,
  latitude        DECIMAL(9,6) NULL,
  longitude       DECIMAL(9,6) NULL,
  is_verified     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_hospitals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_hospitals_lat CHECK (latitude  IS NULL OR (latitude  BETWEEN -90  AND 90)),
  CONSTRAINT chk_hospitals_lng CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),

  INDEX idx_hospitals_city (city)
);

-- ---------------------------------------------------------------------------
-- donors
-- Core donor record. Phone stored as VARCHAR (rules.md — leading zeros /
-- country codes break if stored numeric). blood_group is a strict enum per
-- rules.md's exact set. lat/lng are optional (city-only donors are valid,
-- v1 allows manual/no geolocation) but range-checked when present.
-- ---------------------------------------------------------------------------
CREATE TABLE donors (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NULL UNIQUE, -- Phase 6a: NULL = anonymous (Phase 1-style) donor, still fully supported
  name            VARCHAR(100) NOT NULL,
  blood_group     ENUM('A+','A-','B+','B-','O+','O-','AB+','AB-') NOT NULL,
  phone           VARCHAR(20) NOT NULL,
  email           VARCHAR(150) NULL,
  city            VARCHAR(100) NOT NULL,
  latitude        DECIMAL(9,6) NULL,
  longitude       DECIMAL(9,6) NULL,
  is_available    BOOLEAN NOT NULL DEFAULT TRUE,
  last_donation_date DATE NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_donors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_donors_lat CHECK (latitude  IS NULL OR (latitude  BETWEEN -90  AND 90)),
  CONSTRAINT chk_donors_lng CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),

  -- Phase 3 search is filtered by blood_group + city and sorted by distance —
  -- index the columns that query hits directly.
  INDEX idx_donors_blood_group (blood_group),
  INDEX idx_donors_city (city),
  INDEX idx_donors_lat_lng (latitude, longitude)
);

-- ---------------------------------------------------------------------------
-- camps
-- Hospital/NGO organized donation camps (Phase 2).
-- ---------------------------------------------------------------------------
CREATE TABLE camps (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  organizer_name  VARCHAR(150) NOT NULL,
  organizer_contact VARCHAR(20) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  address         VARCHAR(255) NULL,
  latitude        DECIMAL(9,6) NULL,
  longitude       DECIMAL(9,6) NULL,
  camp_date       DATE NOT NULL,
  start_time      TIME NULL,
  end_time        TIME NULL,
  description     TEXT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT chk_camps_lat CHECK (latitude  IS NULL OR (latitude  BETWEEN -90  AND 90)),
  CONSTRAINT chk_camps_lng CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),

  INDEX idx_camps_city (city),
  INDEX idx_camps_date (camp_date)
);

-- ---------------------------------------------------------------------------
-- camp_registrations
-- Join table: which donor registered ("joined") which camp (Phase 2).
-- One donor can't double-register for the same camp.
-- ---------------------------------------------------------------------------
CREATE TABLE camp_registrations (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  camp_id         INT NOT NULL,
  donor_id        INT NOT NULL,
  status          ENUM('registered','attended','cancelled') NOT NULL DEFAULT 'registered',
  registered_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_campreg_camp  FOREIGN KEY (camp_id)  REFERENCES camps(id)  ON DELETE CASCADE,
  CONSTRAINT fk_campreg_donor FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  CONSTRAINT uq_camp_donor UNIQUE (camp_id, donor_id),

  INDEX idx_campreg_camp (camp_id),
  INDEX idx_campreg_donor (donor_id)
);

-- ---------------------------------------------------------------------------
-- emergency_requests
-- Patient/relative urgent requests (Phase 4). city/lat-lng used to match
-- + rank nearby donors of the needed blood_group via notifyService.
-- ---------------------------------------------------------------------------
CREATE TABLE emergency_requests (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  patient_name      VARCHAR(100) NOT NULL,
  contact_phone     VARCHAR(20) NOT NULL,
  blood_group       ENUM('A+','A-','B+','B-','O+','O-','AB+','AB-') NOT NULL,
  units_needed      INT NOT NULL DEFAULT 1,
  hospital_name     VARCHAR(150) NULL,
  city              VARCHAR(100) NOT NULL,
  latitude          DECIMAL(9,6) NULL,
  longitude         DECIMAL(9,6) NULL,
  status            ENUM('open','fulfilled','cancelled') NOT NULL DEFAULT 'open',
  notes             TEXT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT chk_emreq_lat CHECK (latitude  IS NULL OR (latitude  BETWEEN -90  AND 90)),
  CONSTRAINT chk_emreq_lng CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),

  INDEX idx_emreq_blood_group (blood_group),
  INDEX idx_emreq_city (city),
  INDEX idx_emreq_status (status)
);