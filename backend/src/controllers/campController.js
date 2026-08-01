import { createCamp, findAllCamps, findCampById, registerDonorForCamp, findCampRegistrationById } from '../models/Camp.js';
import { findDonorByPhone } from '../models/Donor.js';

// POST /api/camps
export async function createCampHandler(req, res, next) {
  try {
    const {
      name,
      organizer_name,
      organizer_contact,
      city,
      address,
      latitude,
      longitude,
      camp_date,
      start_time,
      end_time,
      description,
    } = req.body;

    const id = await createCamp({
      name: String(name).trim(),
      organizer_name: String(organizer_name).trim(),
      organizer_contact: String(organizer_contact).trim(),
      city: String(city).trim(),
      address: address ? String(address).trim() : null,
      latitude: latitude === undefined || latitude === '' ? null : Number(latitude),
      longitude: longitude === undefined || longitude === '' ? null : Number(longitude),
      camp_date: String(camp_date).trim(),
      start_time: start_time ? String(start_time).trim() : null,
      end_time: end_time ? String(end_time).trim() : null,
      description: description ? String(description).trim() : null,
      // Phase 6d: optionalAuth attaches req.user only when a valid hospital
      // token was sent — anonymous camp creation (Phase 2) is untouched.
      created_by_user_id: req.user?.id ?? null,
    });

    const camp = await findCampById(id);
    res.status(201).json({ success: true, data: camp, message: 'Camp created successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/camps?city=
export async function listCamps(req, res, next) {
  try {
    const { city } = req.query;
    const camps = await findAllCamps({ city: city ? String(city).trim() : undefined });
    res.json({ success: true, data: camps, message: 'Camps fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// GET /api/camps/:id
export async function getCamp(req, res, next) {
  try {
    const camp = await findCampById(Number(req.params.id));
    if (!camp) {
      return res.status(404).json({ success: false, data: null, message: 'Camp not found' });
    }
    res.json({ success: true, data: camp, message: 'Camp fetched successfully' });
  } catch (err) {
    next(err);
  }
}

// POST /api/camps/:id/register
// Body: { phone } — identifies the donor by their registered phone (no login system yet).
export async function registerForCamp(req, res, next) {
  try {
    const campId = Number(req.params.id);
    const { phone } = req.body;

    const camp = await findCampById(campId);
    if (!camp) {
      return res.status(404).json({ success: false, data: null, message: 'Camp not found' });
    }

    const donor = await findDonorByPhone(String(phone).trim());
    if (!donor) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'No donor found with this phone number. Please register as a donor first.',
      });
    }

    let registrationId;
    try {
      registrationId = await registerDonorForCamp({ camp_id: campId, donor_id: donor.id });
    } catch (err) {
      // schema.sql: uq_camp_donor UNIQUE (camp_id, donor_id)
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          data: null,
          message: 'You are already registered for this camp.',
        });
      }
      throw err;
    }

    const registration = await findCampRegistrationById(registrationId);
    res.status(201).json({
      success: true,
      data: { ...registration, donor_name: donor.name, camp_name: camp.name },
      message: 'Registered for camp successfully',
    });
  } catch (err) {
    next(err);
  }
}