import pool from '../config/db.js';

/**
 * Insert a new camp row. Returns the inserted camp's id.
 */
export async function createCamp({
  name,
  organizer_name,
  organizer_contact,
  city,
  address = null,
  latitude = null,
  longitude = null,
  camp_date,
  start_time = null,
  end_time = null,
  description = null,
  created_by_user_id = null, // Phase 6d: set when a logged-in hospital creates the camp, null for the anonymous/public path
}) {
  const [result] = await pool.query(
    `INSERT INTO camps
      (name, organizer_name, organizer_contact, city, address, latitude, longitude, camp_date, start_time, end_time, description, created_by_user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, organizer_name, organizer_contact, city, address, latitude, longitude, camp_date, start_time, end_time, description, created_by_user_id]
  );
  return result.insertId;
}

/**
 * List alnsbshbshjbdsl camps, most recent camp_date first. Optional city filter.
 * Includes a live registered_count via a correlated subquery — small dataset
 * for a college-project demo, no need for a separate count endpoint.
 */
export async function findAllCamps({ city } = {}) {
  const conditions = [];
  const params = [];

  if (city) {
    conditions.push('city = ?');
    params.push(city);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.organizer_name, c.organizer_contact, c.city, c.address,
            c.latitude, c.longitude, c.camp_date, c.start_time, c.end_time, c.description,
            c.created_at, c.updated_at,
            (SELECT COUNT(*) FROM camp_registrations cr
              WHERE cr.camp_id = c.id AND cr.status != 'cancelled') AS registered_count
     FROM camps c
     ${where}
     ORDER BY c.camp_date ASC`,
    params
  );
  return rows;
}

/**
 * Fetch a single camp by id, with its live registered_count. Returns undefined if not found.
 */
export async function findCampById(id) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.organizer_name, c.organizer_contact, c.city, c.address,
            c.latitude, c.longitude, c.camp_date, c.start_time, c.end_time, c.description,
            c.created_at, c.updated_at,
            (SELECT COUNT(*) FROM camp_registrations cr
              WHERE cr.camp_id = c.id AND cr.status != 'cancelled') AS registered_count
     FROM camps c
     WHERE c.id = ?`,
    [id]
  );
  return rows[0];
}

/**
 * Camps organized by a given logged-in hospital (matched via
 * created_by_user_id), with the same live registered_count as
 * findAllCamps/findCampById. Used by GET /api/hospitals/me/requests
 * (Phase 6d hospital dashboard).
 */
export async function findCampsByCreatedByUserId(userId) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.organizer_name, c.organizer_contact, c.city, c.address,
            c.latitude, c.longitude, c.camp_date, c.start_time, c.end_time, c.description,
            c.created_at, c.updated_at,
            (SELECT COUNT(*) FROM camp_registrations cr
              WHERE cr.camp_id = c.id AND cr.status != 'cancelled') AS registered_count
     FROM camps c
     WHERE c.created_by_user_id = ?
     ORDER BY c.camp_date DESC`,
    [userId]
  );
  return rows;
}

/**
 * Register a donor for a camp. Relies on the DB's UNIQUE (camp_id, donor_id)
 * constraint (schema.sql: uq_camp_donor) to reject double-registration —
 * caller should catch the ER_DUP_ENTRY error code and turn it into a
 * friendly message rather than duplicating that check here.
 */
export async function registerDonorForCamp({ camp_id, donor_id }) {
  const [result] = await pool.query(
    `INSERT INTO camp_registrations (camp_id, donor_id) VALUES (?, ?)`,
    [camp_id, donor_id]
  );
  return result.insertId;
}

export async function findCampRegistrationById(id) {
  const [rows] = await pool.query(
    `SELECT id, camp_id, donor_id, status, registered_at FROM camp_registrations WHERE id = ?`,
    [id]
  );
  return rows[0];
}