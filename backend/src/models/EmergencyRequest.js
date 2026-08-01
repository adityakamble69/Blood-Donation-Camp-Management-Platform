import pool from '../config/db.js';

/**
 * Insert a new emergency request row. Returns the inserted row's id.
 */
export async function createEmergencyRequest({
  patient_name,
  contact_phone,
  blood_group,
  units_needed = 1,
  hospital_name = null,
  city,
  latitude = null,
  longitude = null,
  notes = null,
  created_by_user_id = null, // Phase 6d: set when a logged-in hospital submits it, null for the public/anonymous path
}) {
  const [result] = await pool.query(
    `INSERT INTO emergency_requests
      (patient_name, contact_phone, blood_group, units_needed, hospital_name, city, latitude, longitude, notes, created_by_user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [patient_name, contact_phone, blood_group, units_needed, hospital_name, city, latitude, longitude, notes, created_by_user_id]
  );
  return result.insertId;
}

/**
 * Fetch a single emergency request by id. Returns undefined if not found.
 */
export async function findEmergencyRequestById(id) {
  const [rows] = await pool.query(
    `SELECT id, patient_name, contact_phone, blood_group, units_needed, hospital_name,
            city, latitude, longitude, status, notes, created_at, updated_at
     FROM emergency_requests
     WHERE id = ?`,
    [id]
  );
  return rows[0];
}

/**
 * Emergency requests submitted by a given logged-in hospital (matched via
 * created_by_user_id), each carrying a notified_count — same correlated-
 * subquery pattern as Camp.js's registered_count, small dataset so this is
 * simpler than a separate endpoint. Used by GET /api/hospitals/me/requests
 * (Phase 6d hospital dashboard).
 */
export async function findEmergencyRequestsByCreatedByUserId(userId) {
  const [rows] = await pool.query(
    `SELECT er.id, er.patient_name, er.contact_phone, er.blood_group, er.units_needed,
            er.hospital_name, er.city, er.latitude, er.longitude, er.status, er.notes,
            er.created_at, er.updated_at,
            (SELECT COUNT(*) FROM notifications_log nl
              WHERE nl.emergency_request_id = er.id AND nl.status = 'sent') AS notified_count
     FROM emergency_requests er
     WHERE er.created_by_user_id = ?
     ORDER BY er.created_at DESC`,
    [userId]
  );
  return rows;
}

/**
 * List emergency requests, most recent first. Optional status filter
 * (e.g. 'open') — used by any future "active requests" view.
 */
export async function findAllEmergencyRequests({ status } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT id, patient_name, contact_phone, blood_group, units_needed, hospital_name,
            city, latitude, longitude, status, notes, created_at, updated_at
     FROM emergency_requests
     ${where}
     ORDER BY created_at DESC
     LIMIT 100`,
    params
  );
  return rows;
}