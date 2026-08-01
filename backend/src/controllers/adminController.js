import { listAllDonors, updateDonorAvailability, findDonorById } from '../models/Donor.js';
import { listHospitals, setHospitalVerified, findHospitalById } from '../models/Hospital.js';
import { getPlatformStats } from '../models/Stats.js';

// GET /api/admin/stats
// Same numbers as the public landing-page GET /api/stats — re-exposed under
// /api/admin so the Admin Dashboard has one consistent set of endpoints
// under requireRole('admin'), without the frontend needing to know some of
// its dashboard data comes from a public route.
export async function getAdminStats(req, res, next) {
  try {
    const stats = await getPlatformStats();
    res.json({ success: true, data: stats, message: 'Platform stats fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/donors
export async function listDonorsHandler(req, res, next) {
  try {
    const donors = await listAllDonors();
    res.json({ success: true, data: donors, message: 'Donors fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/admin/donors/:id
// Body: { is_available }. Admin-level activate/deactivate — reuses the same
// model function as the donor's own Phase 6c toggle, just callable on any
// donor id instead of only the signed-in donor's own row.
export async function updateDonorHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await findDonorById(id);
    if (!existing) {
      return res.status(404).json({ success: false, data: null, message: 'Donor not found' });
    }

    const { is_available } = req.body;
    const normalized = is_available === true || is_available === 'true' || is_available === 1 || is_available === '1';
    const donor = await updateDonorAvailability(id, normalized);

    res.json({ success: true, data: donor, message: 'Donor updated successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/hospitals
export async function listHospitalsHandler(req, res, next) {
  try {
    const hospitals = await listHospitals();
    res.json({ success: true, data: hospitals, message: 'Hospitals fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/admin/hospitals/:id/verify
// Body: { is_verified }. No automated verification workflow for v1 (per
// Phase6 auth doc) — this is the manual admin toggle.
export async function verifyHospitalHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await findHospitalById(id);
    if (!existing) {
      return res.status(404).json({ success: false, data: null, message: 'Hospital not found' });
    }

    const { is_verified } = req.body;
    const normalized = is_verified === true || is_verified === 'true' || is_verified === 1 || is_verified === '1';
    const updated = await setHospitalVerified(id, normalized);
    if (!updated) {
      return res.status(404).json({ success: false, data: null, message: 'Hospital not found' });
    }

    const hospital = await findHospitalById(id);
    res.json({ success: true, data: hospital, message: 'Hospital updated successfully' });
  } catch (err) {
    next(err);
  }
}