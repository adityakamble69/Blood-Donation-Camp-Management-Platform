import { findPatientByUserId } from '../models/Patient.js';
import { findEmergencyRequestsByCreatedByUserId } from '../models/EmergencyRequest.js';

// GET /api/patients/me
// requireAuth + requireRole('patient'). Resolves the patient profile via
// req.user.id (never trusts an id from the request), then returns the
// emergency requests this patient has submitted while signed in
// (created_by_user_id) — same generic column + query already used for the
// Phase 6d hospital dashboard, reused as-is per Phase 7A's architecture.md
// note ("Link patient accounts to emergency requests"). Requests submitted
// anonymously before this account existed won't show up here — expected,
// there's nothing linking them.
export async function getMyProfile(req, res, next) {
  try {
    const patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      return res.status(404).json({ success: false, data: null, message: 'Patient profile not found' });
    }

    const emergencyRequests = await findEmergencyRequestsByCreatedByUserId(req.user.id);

    res.json({
      success: true,
      data: { patient, emergency_requests: emergencyRequests },
      message: 'Patient profile fetched successfully',
    });
  } catch (err) {
    next(err);
  }
}
