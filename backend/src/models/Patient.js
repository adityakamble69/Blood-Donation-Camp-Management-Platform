import pool from '../config/db.js';

/**
 * Insert a new patient profile row, linked to a users row by user_id.
 * Accepts an optional `connection` for use inside a transaction (patient
 * signup creates users + patients together — see authController.js), same
 * pattern as Hospital.js's createHospital.
 */
export async function createPatient(
  { user_id, name, contact_phone, city, address = null, emergency_contact = null },
  connection = pool
) {
  const [result] = await connection.query(
    `INSERT INTO patients (user_id, name, contact_phone, city, address, emergency_contact)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [user_id, name, contact_phone, city, address, emergency_contact]
  );
  return result.insertId;
}

/**
 * Fetch a patient profile by its owning user_id — used by GET /api/auth/me
 * and GET /api/patients/me (Phase 7A) to resolve "my profile".
 */
export async function findPatientByUserId(user_id) {
  const [rows] = await pool.query(
    `SELECT id, user_id, name, contact_phone, city, address, emergency_contact,
            created_at, updated_at
     FROM patients WHERE user_id = ?`,
    [user_id]
  );
  return rows[0];
}

/**
 * Fetch a patient profile by its own id.
 */
export async function findPatientById(id) {
  const [rows] = await pool.query(
    `SELECT id, user_id, name, contact_phone, city, address, emergency_contact,
            created_at, updated_at
     FROM patients WHERE id = ?`,
    [id]
  );
  return rows[0];
}
