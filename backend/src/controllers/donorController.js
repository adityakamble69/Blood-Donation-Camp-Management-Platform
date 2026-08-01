import {
  createDonor,
  findDonorById,
  findDonorByUserId,
  findDonors,
  findNearbyDonors,
  findDonationHistoryByDonorId,
  updateDonorAvailability,
} from '../models/Donor.js';

// POST /api/donors
export async function registerDonor(req, res, next) {
  try {
    const { name, blood_group, phone, email, city, latitude, longitude } = req.body;

    const id = await createDonor({
      name: String(name).trim(),
      blood_group,
      phone: String(phone).trim(),
      email: email ? String(email).trim() : null,
      city: String(city).trim(),
      latitude: latitude === undefined || latitude === '' ? null : Number(latitude),
      longitude: longitude === undefined || longitude === '' ? null : Number(longitude),
    });

    const donor = await findDonorById(id);
    res.status(201).json({ success: true, data: donor, message: 'Donor registered successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/donors/nearby?latitude=&longitude=&blood_group=&radius_km=
// NOTE: registered before GET /:id in donorRoutes.js so "nearby" isn't
// swallowed by the :id param route.
export async function nearbyDonors(req, res, next) {
  try {
    const { latitude, longitude, blood_group, radius_km } = req.query;
    const donors = await findNearbyDonors({
      latitude: Number(latitude),
      longitude: Number(longitude),
      blood_group: blood_group || undefined,
      radius_km: radius_km ? Number(radius_km) : undefined,
    });
    res.json({ success: true, data: donors, message: 'Nearby donors fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/donors?blood_group=&city=
export async function searchDonors(req, res, next) {
  try {
    const { blood_group, city } = req.query;
    const donors = await findDonors({
      blood_group: blood_group || undefined,
      city: city ? String(city).trim() : undefined,
    });
    res.json({ success: true, data: donors, message: 'Donors fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/donors/me
// requireAuth + requireRole('donor'). Resolves the donor row linked to the
// signed-in user, plus their donation history (camp_registrations joined
// with camps). 404 is a genuine edge case here (a donor user_id with no
// donors row shouldn't normally happen — schema keeps them in sync via the
// signup transaction — but guard it anyway rather than crashing).
export async function getMyProfile(req, res, next) {
  try {
    const donor = await findDonorByUserId(req.user.id);
    if (!donor) {
      return res.status(404).json({ success: false, data: null, message: 'Donor profile not found for this account' });
    }
    const donation_history = await findDonationHistoryByDonorId(donor.id);
    res.json({ success: true, data: { ...donor, donation_history }, message: 'Profile fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/donors/me
// requireAuth + requireRole('donor'). Body: { is_available: boolean }.
// Availability toggle on the dashboard — scoped to the signed-in donor's own
// row only (resolves donor_id server-side from req.user.id, never trusts an
// id from the request body/params).
export async function updateMyAvailability(req, res, next) {
  try {
    const donor = await findDonorByUserId(req.user.id);
    if (!donor) {
      return res.status(404).json({ success: false, data: null, message: 'Donor profile not found for this account' });
    }
    const updated = await updateDonorAvailability(donor.id, Boolean(req.body.is_available));
    res.json({ success: true, data: updated, message: 'Availability updated successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/donors/:id
export async function getDonor(req, res, next) {
  try {
    const donor = await findDonorById(Number(req.params.id));
    if (!donor) {
      return res.status(404).json({ success: false, data: null, message: 'Donor not found' });
    }
    res.json({ success: true, data: donor, message: 'Donor fetched successfully' });
  } catch (err) {
    next(err);
  }
}