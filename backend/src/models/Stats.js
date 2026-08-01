import pool from '../config/db.js';

/**
 * Platform-wide counts shown on the landing page's live stats section.
 * Simple COUNT(*) queries — dataset is small (college-project scale), no
 * need for a cached/materialized stats table.
 */
export async function getPlatformStats() {
  const [[donorRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM donors`
  );
  const [[campRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM camps`
  );
  const [[fulfilledRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM emergency_requests WHERE status = 'fulfilled'`
  );
  const [[emergencyRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM emergency_requests`
  );

  return {
    total_donors: donorRow.total,
    total_camps: campRow.total,
    fulfilled_requests: fulfilledRow.total,
    total_emergency_requests: emergencyRow.total,
  };
}