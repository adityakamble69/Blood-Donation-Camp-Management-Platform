import pool from '../config/db.js';

/**
 * Insert a new hospital profile row, linked to a users row by user_id.
 * Accepts an optional `connection` for use inside a transaction (hospital
 * signup creates users + hospitals together — see authController.js).
 * is_verified defaults to FALSE — an admin flips it later from the Admin
 * Dashboard (Phase 6e), no automated verification workflow for v1.
 */
export async function createHospital(
  { user_id, name, contact_phone, address = null, city, latitude = null, longitude = null },
  connection = pool
) {
  const [result] = await connection.query(
    `INSERT INTO hospitals (user_id, name, contact_phone, address, city, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user_id, name, contact_phone, address, city, latitude, longitude]
  );
  return result.insertId;
}

/**
 * Fetch a hospital profile by its owning user_id — used by GET /api/auth/me
 * and the (Phase 6d) hospital dashboard to resolve "my profile".
 */
export async function findHospitalByUserId(user_id) {
  const [rows] = await pool.query(
    `SELECT id, user_id, name, contact_phone, address, city, latitude, longitude,
            is_verified, created_at, updated_at
     FROM hospitals WHERE user_id = ?`,
    [user_id]
  );
  return rows[0];
}

/**
 * Fetch a hospital profile by its own id.
 */
export async function findHospitalById(id) {
  const [rows] = await pool.query(
    `SELECT id, user_id, name, contact_phone, address, city, latitude, longitude,
            is_verified, created_at, updated_at
     FROM hospitals WHERE id = ?`,
    [id]
  );
  return rows[0];
}

/**
 * List all hospitals with their account email — Admin Dashboard (Phase 6e).
 */
export async function listHospitals() {
  const [rows] = await pool.query(
    `SELECT h.id, h.user_id, h.name, h.contact_phone, h.address, h.city,
            h.is_verified, h.created_at, u.email
     FROM hospitals h
     JOIN users u ON u.id = h.user_id
     ORDER BY h.created_at DESC`
  );
  return rows;
}

/**
 * Flip a hospital's is_verified flag — Admin Dashboard (Phase 6e).
 */
export async function setHospitalVerified(id, is_verified) {
  const [result] = await pool.query(`UPDATE hospitals SET is_verified = ? WHERE id = ?`, [
    is_verified ? 1 : 0,
    id,
  ]);
  return result.affectedRows > 0;
}

/**
 * Public hospital directory — Contact page (post-Phase-6 addition). Only
 * verified hospitals (an admin has confirmed they're real), and never
 * exposes email/user_id like the admin-only listHospitals() above — this
 * is public-facing, no auth required to call it.
 */
export async function listVerifiedHospitals({ city } = {}) {
  const params = [];
  let query = `SELECT id, name, contact_phone, address, city, latitude, longitude
               FROM hospitals WHERE is_verified = 1`;
  if (city) {
    query += ` AND city LIKE ?`;
    params.push(`%${city}%`);
  }
  query += ` ORDER BY name ASC`;
  const [rows] = await pool.query(query, params);
  return rows;
}