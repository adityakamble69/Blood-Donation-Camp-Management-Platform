import { findHospitalByUserId, listVerifiedHospitals } from '../models/Hospital.js';
import { findEmergencyRequestsByCreatedByUserId } from '../models/EmergencyRequest.js';
import { findCampsByCreatedByUserId } from '../models/Camp.js';

// GET /api/hospitals?city=
// Public — no auth. Contact page directory (post-Phase-6 addition). Only
// verified hospitals, email/user_id never included (see
// listVerifiedHospitals in the model).
export async function listPublicHospitals(req, res, next) {
  try {
    const { city } = req.query;
    const hospitals = await listVerifiedHospitals({ city: city ? String(city).trim() : undefined });
    res.json({ success: true, data: hospitals, message: 'Hospitals fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/hospitals/me/requests
// requireAuth + requireRole('hospital'). Resolves the hospital profile via
// req.user.id (never trusts an id from the request), then returns the
// emergency requests + camps this hospital created (created_by_user_id) —
// per Phase6 auth doc section 3/4, this is the hospital dashboard's data.
export async function getMyRequests(req, res, next) {
  try {
    const hospital = await findHospitalByUserId(req.user.id);
    if (!hospital) {
      return res.status(404).json({ success: false, data: null, message: 'Hospital profile not found' });
    }

    const [emergencyRequests, camps] = await Promise.all([
      findEmergencyRequestsByCreatedByUserId(req.user.id),
      findCampsByCreatedByUserId(req.user.id),
    ]);

    res.json({
      success: true,
      data: { hospital, emergency_requests: emergencyRequests, camps },
      message: 'Hospital dashboard data fetched successfully',
    });
  } catch (err) {
    next(err);
  }
}