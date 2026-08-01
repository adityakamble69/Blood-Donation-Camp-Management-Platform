import pool from '../config/db.js';

/**
 * Insert a new donor row. Returns the inserted donor's id.
 *
 * `user_id` (Phase 6a) links this donor to a `users` row when they signed up
 * with an account — left `null` for the original anonymous (Phase 1-style)
 * registration flow, which keeps working unchanged.
 * `connection` (Phase 6a) lets donor signup insert the `users` row and this
 * `donors` row in one transaction — see authController.js.
 */
export async function createDonor(
  { name, blood_group, phone, email = null, city, latitude = null, longitude = null, user_id = null },
  connection = pool
) {
  const [result] = await connection.query(
    `INSERT INTO donors (name, blood_group, phone, email, city, latitude, longitude, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, blood_group, phone, email, city, latitude, longitude, user_id]
  );
  return result.insertId;
}

/**
 * Fetch a donor profile by its owning user_id (Phase 6a) — used by
 * GET /api/auth/me and the (Phase 6c) donor dashboard to resolve "my
 * profile". Returns undefined for donors with no linked account (or if the
 * user_id doesn't match any donor, which shouldn't normally happen).
 */
export async function findDonorByUserId(user_id) {
  const [rows] = await pool.query(
    `SELECT id, user_id, name, blood_group, phone, email, city, latitude, longitude,
            is_available, last_donation_date, created_at, updated_at
     FROM donors WHERE user_id = ?`,
    [user_id]
  );
  return rows[0];
}

/**
 * Fetch a single donor by phone number. Used by camp registration (Phase 2) —
 * there's no login/auth system yet, so a donor "identifies" themself by the
 * phone number they registered with. Returns undefined if not found.
 */
export async function findDonorByPhone(phone) {
  const [rows] = await pool.query(
    `SELECT id, name, blood_group, phone, email, city, latitude, longitude,
            is_available, last_donation_date, created_at, updated_at
     FROM donors WHERE phone = ?`,
    [phone]
  );
  return rows[0];
}

/**
 * Fetch a single donor by id. Returns undefined if not found.
 */
export async function findDonorById(id) {
  const [rows] = await pool.query(
    `SELECT id, name, blood_group, phone, email, city, latitude, longitude,
            is_available, last_donation_date, created_at, updated_at
     FROM donors WHERE id = ?`,
    [id]
  );
  return rows[0];
}

/**
 * Phase 6c: flip a donor's own availability from the dashboard toggle.
 */
export async function updateDonorAvailability(id, is_available) {
  await pool.query(`UPDATE donors SET is_available = ? WHERE id = ?`, [is_available, id]);
  return findDonorById(id);
}

/**
 * Phase 6c: donation history for the donor dashboard.
 */
export async function findDonationHistoryByDonorId(donorId) {
  const [rows] = await pool.query(
    `SELECT cr.id AS registration_id, cr.status, cr.registered_at,
            c.id AS camp_id, c.name AS camp_name, c.city AS camp_city,
            c.address AS camp_address, c.camp_date, c.start_time, c.end_time
     FROM camp_registrations cr
     JOIN camps c ON c.id = cr.camp_id
     WHERE cr.donor_id = ?
     ORDER BY c.camp_date DESC, cr.registered_at DESC`,
    [donorId]
  );
  return rows;
}

/**
 * Phase 6e: all donors for the Admin Dashboard — unlike findDonors (Phase 3
 * search), this is NOT filtered to is_available = TRUE, since an admin needs
 * to see and manage every donor, available or not.
 */
export async function listAllDonors() {
  const [rows] = await pool.query(
    `SELECT id, user_id, name, blood_group, phone, email, city, latitude, longitude,
            is_available, last_donation_date, created_at, updated_at
     FROM donors
     ORDER BY created_at DESC
     LIMIT 500`
  );
  return rows;
}

/**
 * Phase 3: search donors by blood_group and/or city. Only shows available
 * donors — someone marked unavailable shouldn't surface in "who can donate
 * right now" search results.
 */
export async function findDonors({ blood_group, city } = {}) {
  const conditions = ['is_available = TRUE'];
  const params = [];

  if (blood_group) {
    conditions.push('blood_group = ?');
    params.push(blood_group);
  }
  if (city) {
    conditions.push('city = ?');
    params.push(city);
  }

  const [rows] = await pool.query(
    `SELECT id, name, blood_group, phone, email, city, latitude, longitude,
            is_available, last_donation_date, created_at, updated_at
     FROM donors
     WHERE ${conditions.join(' AND ')}
     ORDER BY created_at DESC
     LIMIT 100`,
    params
  );
  return rows;
}

/**
 * Phase 3: find available donors within `radius_km` of (lat, lng), sorted
 * nearest-first, optionally filtered by blood_group.
 *
 * Distance math: Haversine formula (great-circle distance on a sphere of
 * Earth's radius ~6371km). We compute it in SQL so we can ORDER BY / filter
 * on it directly instead of pulling every donor row into Node and sorting
 * there. `latitude`/`longitude` params are bound twice each because the
 * formula uses them twice in the acos() expression — see param order below.
 */
export async function findNearbyDonors({ latitude, longitude, blood_group, radius_km = 25 }) {
  const conditions = ['is_available = TRUE', 'latitude IS NOT NULL', 'longitude IS NOT NULL'];
  const params = [latitude, longitude, latitude];

  if (blood_group) {
    conditions.push('blood_group = ?');
    params.push(blood_group);
  }

  // distance_km bound param goes last (used in HAVING, after SELECT computes it)
  params.push(radius_km);

  const [rows] = await pool.query(
    `SELECT id, name, blood_group, phone, email, city, latitude, longitude,
            is_available, last_donation_date, created_at, updated_at,
            (6371 * ACOS(
              COS(RADIANS(?)) * COS(RADIANS(latitude)) * COS(RADIANS(longitude) - RADIANS(?))
              + SIN(RADIANS(?)) * SIN(RADIANS(latitude))
            )) AS distance_km
     FROM donors
     WHERE ${conditions.join(' AND ')}
     HAVING distance_km <= ?
     ORDER BY distance_km ASC
     LIMIT 100`,
    params
  );
  return rows;
}