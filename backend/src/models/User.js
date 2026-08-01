import pool from '../config/db.js';

/**
 * Insert a new user row. Accepts an optional `connection` (a transaction
 * connection from pool.getConnection()) so donor/hospital signup can create
 * the users row + the profile row atomically — see authController.js.
 * Returns the inserted user's id.
 */
export async function createUser({ email, password_hash, role }, connection = pool) {
  const [result] = await connection.query(
    `INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)`,
    [email, password_hash, role]
  );
  return result.insertId;
}

/**
 * Fetch a user by email, including password_hash — used only by the signin
 * flow to verify a password. Callers must strip password_hash before sending
 * the user object back in any API response.
 */
export async function findUserByEmail(email) {
  const [rows] = await pool.query(
    `SELECT id, email, password_hash, role, created_at, updated_at FROM users WHERE email = ?`,
    [email]
  );
  return rows[0];
}

/**
 * Fetch a user by id, without password_hash — safe to return directly in API
 * responses (GET /api/auth/me, etc.).
 */
export async function findUserById(id) {
  const [rows] = await pool.query(
    `SELECT id, email, role, created_at, updated_at FROM users WHERE id = ?`,
    [id]
  );
  return rows[0];
}