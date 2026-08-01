import { createEmergencyRequest, findEmergencyRequestById, findAllEmergencyRequests } from '../models/EmergencyRequest.js';
import { findNotificationsByRequestId } from '../models/NotificationLog.js';
import { matchAndNotifyDonors } from '../services/notifyService.js';

// POST /api/emergency-requests
export async function createEmergencyRequestHandler(req, res, next) {
  try {
    const { patient_name, contact_phone, blood_group, units_needed, hospital_name, city, latitude, longitude, notes } = req.body;

    const id = await createEmergencyRequest({
      patient_name: String(patient_name).trim(),
      contact_phone: String(contact_phone).trim(),
      blood_group,
      units_needed: units_needed === undefined || units_needed === '' ? 1 : Number(units_needed),
      hospital_name: hospital_name ? String(hospital_name).trim() : null,
      city: String(city).trim(),
      latitude: latitude === undefined || latitude === '' ? null : Number(latitude),
      longitude: longitude === undefined || longitude === '' ? null : Number(longitude),
      notes: notes ? String(notes).trim() : null,
      // Phase 6d: optionalAuth attaches req.user only when a valid hospital
      // token was sent — the public/anonymous emergency form (Phase 4) is untouched.
      created_by_user_id: req.user?.id ?? null,
    });

    const emergencyRequest = await findEmergencyRequestById(id);

    // Awaited so the response can tell the submitter how many donors were
    // reached — matching is a fast local query and MAX_NOTIFY in
    // notifyService.js caps the work, so this stays quick.
    const { matchedCount, notifiedCount } = await matchAndNotifyDonors(emergencyRequest);

    res.status(201).json({
      success: true,
      data: { ...emergencyRequest, matched_count: matchedCount, notified_count: notifiedCount },
      message:
        notifiedCount > 0
          ? `Emergency request created. ${notifiedCount} matching donor(s) notified.`
          : 'Emergency request created. No matching donors found nearby yet — we\u2019ll keep it open.',
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/emergency-requests
export async function listEmergencyRequestsHandler(req, res, next) {
  try {
    const { status } = req.query;
    const requests = await findAllEmergencyRequests({ status: status || undefined });
    res.json({ success: true, data: requests, message: 'Emergency requests fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/emergency-requests/:id
export async function getEmergencyRequestHandler(req, res, next) {
  try {
    const emergencyRequest = await findEmergencyRequestById(Number(req.params.id));
    if (!emergencyRequest) {
      return res.status(404).json({ success: false, data: null, message: 'Emergency request not found' });
    }
    res.json({ success: true, data: emergencyRequest, message: 'Emergency request fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/emergency-requests/:id/notifications
// Lets Mrunali (testing) verify who actually got notified for a request.
export async function listNotificationsHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const emergencyRequest = await findEmergencyRequestById(id);
    if (!emergencyRequest) {
      return res.status(404).json({ success: false, data: null, message: 'Emergency request not found' });
    }
    const notifications = await findNotificationsByRequestId(id);
    res.json({ success: true, data: notifications, message: 'Notifications fetched successfully' });
  } catch (err) {
    next(err);
  }
}