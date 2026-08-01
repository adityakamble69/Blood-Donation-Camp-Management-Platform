import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// bcryptjs (not native `bcrypt`) — pure JS, no native binary to build, so it
// sidesteps the same class of Windows-build gotcha already logged in
// memory.md for lightningcss. Slightly slower than native bcrypt but the
// difference is irrelevant at this app's scale.
const SALT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Signs a JWT carrying { id, role, email }. Kept minimal on purpose — the
 * token is just an identity claim; middleware/auth.js re-fetches fresh data
 * from the DB wherever a request needs more than that (e.g. GET /api/auth/me).
 */
export function signToken({ id, role, email }) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set — check backend/.env');
  }
  return jwt.sign({ id, role, email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Verifies and decodes a JWT. Throws if invalid/expired — callers (see
 * middleware/auth.js) should catch and respond 401.
 */
export function verifyToken(token) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set — check backend/.env');
  }
  return jwt.verify(token, process.env.JWT_SECRET);
}