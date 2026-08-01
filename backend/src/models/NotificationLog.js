import pool from '../config/db.js';

/**
 * Records one notification attempt (success or failure) for a donor against
 * an emergency request. See schema.sql's notifications_log comment for why
 * this exists — mainly so Mrunali can verify during testing that only
 * matching-blood-group donors got notified, and that nothing silently failed.
 */
export async function logNotification({ emergency_request_id, donor_id, channel, status = 'sent', error_message = null }) {
  const [result] = await pool.query(
    `INSERT INTO notifications_log (emergency_request_id, donor_id, channel, status, error_message)
     VALUES (?, ?, ?, ?, ?)`,
    [emergency_request_id, donor_id, channel, status, error_message]
  );
  return result.insertId;
}

/**
 * All notification log rows for a given emergency request, most recent first.
 */
export async function findNotificationsByRequestId(emergency_request_id) {
  const [rows] = await pool.query(
    `SELECT id, emergency_request_id, donor_id, channel, status, error_message, sent_at
     FROM notifications_log
     WHERE emergency_request_id = ?
     ORDER BY sent_at DESC`,
    [emergency_request_id]
  );
  return rows;
}