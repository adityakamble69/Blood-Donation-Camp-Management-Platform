// backend/scripts/seedAdmin.js
//
// Phase 6e: creates the ONE admin account, directly in the DB — per
// Phase6 auth doc section 1, there is no public admin-signup route by
// design ("Nobody, via the UI"). Run this once per environment.
//
// Usage:
//   cd backend
//   node scripts/seedAdmin.js admin@lifeline.com "SomeStrongPassword123"
//
// If no args are given, falls back to ADMIN_EMAIL / ADMIN_PASSWORD env vars,
// then to a dev-only default (change it immediately if you use the default).
//
// Safe to re-run: if a user with that email already exists, it exits
// without creating a duplicate (doesn't touch role/password of an existing
// account — delete the row yourself first if you really want to reset it).

import 'dotenv/config';
import pool from '../src/config/db.js';
import { createUser, findUserByEmail } from '../src/models/User.js';
import { hashPassword } from '../src/services/authService.js';

async function main() {
  const email = (process.argv[2] || process.env.ADMIN_EMAIL || 'admin@lifeline.com').trim().toLowerCase();
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || 'ChangeMe123';

  if (password.length < 6) {
    console.error('Password must be at least 6 characters (matches the app-wide MIN_PASSWORD_LENGTH).');
    process.exit(1);
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    console.log(`A user with email "${email}" already exists (role: ${existing.role}). Nothing to do.`);
    process.exit(0);
  }

  const password_hash = await hashPassword(password);
  const id = await createUser({ email, password_hash, role: 'admin' });

  console.log(`Admin account created: id=${id}, email=${email}`);
  console.log('Sign in at /login/admin with this email + the password you passed in.');
  if (!process.argv[3] && !process.env.ADMIN_PASSWORD) {
    console.log('⚠️  You used the default password — change it or delete/recreate this row before a real demo.');
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to seed admin account:', err.message);
  process.exit(1);
});