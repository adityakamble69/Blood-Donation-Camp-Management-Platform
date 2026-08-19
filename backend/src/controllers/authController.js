import pool from '../config/db.js';
import { createUser, findUserByEmail, findUserById } from '../models/User.js';
import { createDonor, findDonorByUserId } from '../models/Donor.js';
import { createHospital, findHospitalByUserId } from '../models/Hospital.js';
import { createPatient, findPatientByUserId } from '../models/Patient.js';
import { hashPassword, verifyPassword, signToken } from '../services/authService.js';

// POST /api/auth/donor/signup
// Creates a `users` row (role='donor') + a `donors` row in one transaction,
// so a donor never ends up with one but not the other if something fails
// mid-way. Returns a token (frontend logs the donor straight in on signup).
export async function donorSignup(req, res, next) {
  const { name, email, password, blood_group, phone, city, latitude, longitude } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const connection = await pool.getConnection();
  try {
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ success: false, data: null, message: 'An account with this email already exists' });
    }

    const password_hash = await hashPassword(password);

    await connection.beginTransaction();
    const userId = await createUser({ email: normalizedEmail, password_hash, role: 'donor' }, connection);
    const donorId = await createDonor(
      {
        name: String(name).trim(),
        blood_group,
        phone: String(phone).trim(),
        email: normalizedEmail,
        city: String(city).trim(),
        latitude: latitude === undefined || latitude === '' ? null : Number(latitude),
        longitude: longitude === undefined || longitude === '' ? null : Number(longitude),
        user_id: userId,
      },
      connection
    );
    await connection.commit();

    const token = signToken({ id: userId, role: 'donor', email: normalizedEmail });
    const user = await findUserById(userId);
    res.status(201).json({
      success: true,
      data: { token, user, donor_id: donorId },
      message: 'Donor account created successfully',
    });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

// POST /api/auth/hospital/signup
// Same one-transaction pattern as donorSignup. is_verified defaults false —
// an admin verifies later from the Admin Dashboard (Phase 6e).
export async function hospitalSignup(req, res, next) {
  const { name, contact_phone, address, city, email, password, latitude, longitude } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const connection = await pool.getConnection();
  try {
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ success: false, data: null, message: 'An account with this email already exists' });
    }

    const password_hash = await hashPassword(password);

    await connection.beginTransaction();
    const userId = await createUser({ email: normalizedEmail, password_hash, role: 'hospital' }, connection);
    const hospitalId = await createHospital(
      {
        user_id: userId,
        name: String(name).trim(),
        contact_phone: String(contact_phone).trim(),
        address: address ? String(address).trim() : null,
        city: String(city).trim(),
        latitude: latitude === undefined || latitude === '' ? null : Number(latitude),
        longitude: longitude === undefined || longitude === '' ? null : Number(longitude),
      },
      connection
    );
    await connection.commit();

    const token = signToken({ id: userId, role: 'hospital', email: normalizedEmail });
    const user = await findUserById(userId);
    res.status(201).json({
      success: true,
      data: { token, user, hospital_id: hospitalId },
      message: 'Hospital account created successfully',
    });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

// POST /api/auth/patient/signup
// Phase 7A. Same one-transaction pattern as donorSignup/hospitalSignup —
// creates a `users` row (role='patient') + a `patients` row together, so a
// patient never ends up with one but not the other if something fails
// mid-way. Public/anonymous emergency-request submission (Phase 4) is
// completely untouched — this only adds an optional signed-in path on top.
export async function patientSignup(req, res, next) {
  const { name, email, password, contact_phone, city, address, emergency_contact } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const connection = await pool.getConnection();
  try {
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ success: false, data: null, message: 'An account with this email already exists' });
    }

    const password_hash = await hashPassword(password);

    await connection.beginTransaction();
    const userId = await createUser({ email: normalizedEmail, password_hash, role: 'patient' }, connection);
    const patientId = await createPatient(
      {
        user_id: userId,
        name: String(name).trim(),
        contact_phone: String(contact_phone).trim(),
        city: String(city).trim(),
        address: address ? String(address).trim() : null,
        emergency_contact: emergency_contact ? String(emergency_contact).trim() : null,
      },
      connection
    );
    await connection.commit();

    const token = signToken({ id: userId, role: 'patient', email: normalizedEmail });
    const user = await findUserById(userId);
    res.status(201).json({
      success: true,
      data: { token, user, patient_id: patientId },
      message: 'Patient account created successfully',
    });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

// POST /api/auth/signin
// One endpoint for all roles — looks up by email, checks the password, and
// returns whatever role the DB has. Frontend routes to the matching
// dashboard based on `user.role` in the response (Phase6 auth doc, section 3).
export async function signin(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await findUserByEmail(normalizedEmail);
    // Same generic message whether the email doesn't exist or the password
    // is wrong — don't leak which one it was.
    if (!user) {
      return res.status(401).json({ success: false, data: null, message: 'Invalid email or password' });
    }

    const passwordOk = await verifyPassword(password, user.password_hash);
    if (!passwordOk) {
      return res.status(401).json({ success: false, data: null, message: 'Invalid email or password' });
    }

    const token = signToken({ id: user.id, role: user.role, email: user.email });
    delete user.password_hash;

    res.json({ success: true, data: { token, user }, message: 'Signed in successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
// requireAuth-protected. Returns the current user plus their role-specific
// profile (donor / hospital row), or profile: null for admin (no profile
// table for admin yet).
export async function me(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, data: null, message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'donor') profile = (await findDonorByUserId(user.id)) || null;
    else if (user.role === 'hospital') profile = (await findHospitalByUserId(user.id)) || null;
    else if (user.role === 'patient') profile = (await findPatientByUserId(user.id)) || null;

    res.json({ success: true, data: { user, profile }, message: 'Current user fetched successfully' });
  } catch (err) {
    next(err);
  }
}