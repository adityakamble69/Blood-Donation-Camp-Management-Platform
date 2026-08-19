// Generic backend validation (rules.md: never trust frontend-only validation).
// Small hand-rolled validator — no extra dependency needed for a team this size.

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Keep phone permissive (leading '+', spaces, digits) — rules.md just says store as string.
const PHONE_RE = /^[+]?[\d\s-]{7,20}$/;
// Phase 6a: minimum, not a full complexity policy — good enough for a college
// project demo without being annoying to type during a live demo signup.
const MIN_PASSWORD_LENGTH = 6;

function isBlank(v) {
  return v === undefined || v === null || String(v).trim() === '';
}

/**
 * Validates the body of POST /api/donors.
 * Required: name, blood_group, phone, city
 * Optional: email, latitude, longitude, last_donation_date
 */
export function validateDonorRegistration(req, res, next) {
  const { name, blood_group, phone, city, email, latitude, longitude } = req.body || {};
  const errors = [];

  if (isBlank(name)) errors.push('name is required');
  else if (String(name).trim().length > 100) errors.push('name must be at most 100 characters');

  if (isBlank(blood_group)) errors.push('blood_group is required');
  else if (!BLOOD_GROUPS.includes(blood_group)) {
    errors.push(`blood_group must be one of: ${BLOOD_GROUPS.join(', ')}`);
  }

  if (isBlank(phone)) errors.push('phone is required');
  else if (!PHONE_RE.test(String(phone).trim())) errors.push('phone format looks invalid');

  if (isBlank(city)) errors.push('city is required');
  else if (String(city).trim().length > 100) errors.push('city must be at most 100 characters');

  if (!isBlank(email) && !EMAIL_RE.test(String(email).trim())) {
    errors.push('email format looks invalid');
  }

  // lat/lng: optional, but if either is present both must be, and range-checked
  // (database/schema.sql: lat -90..90, lng -180..180 — mirrored here per rules.md).
  const hasLat = latitude !== undefined && latitude !== null && latitude !== '';
  const hasLng = longitude !== undefined && longitude !== null && longitude !== '';
  if (hasLat || hasLng) {
    if (!hasLat || !hasLng) {
      errors.push('latitude and longitude must both be provided together');
    } else {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('latitude must be between -90 and 90');
      if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('longitude must be between -180 and 180');
    }
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of PATCH /api/donors/me (Phase 6c availability toggle).
 * Required: is_available (boolean, or 'true'/'false'/0/1 — kept permissive
 * since it comes from a UI toggle, not free-text input).
 */
export function validateAvailabilityUpdate(req, res, next) {
  const { is_available } = req.body || {};
  const errors = [];

  const validValues = [true, false, 'true', 'false', 0, 1, '0', '1'];
  if (is_available === undefined || is_available === null || !validValues.includes(is_available)) {
    errors.push('is_available is required and must be a boolean');
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of PATCH /api/admin/hospitals/:id/verify (Phase 6e).
 * Required: is_verified (boolean, or 'true'/'false'/0/1 — same permissive
 * pattern as validateAvailabilityUpdate, comes from a UI toggle).
 */
export function validateHospitalVerifyUpdate(req, res, next) {
  const { is_verified } = req.body || {};
  const errors = [];

  const validValues = [true, false, 'true', 'false', 0, 1, '0', '1'];
  if (is_verified === undefined || is_verified === null || !validValues.includes(is_verified)) {
    errors.push('is_verified is required and must be a boolean');
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the :id route param is a positive integer, used by any /:id route.
 */
export function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ success: false, data: null, message: 'id must be a positive integer' });
  }
  next();
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/;

/**
 * Validates the body of POST /api/camps.
 * Required: name, organizer_name, organizer_contact, city, camp_date
 * Optional: address, latitude, longitude, start_time, end_time, description
 */
export function validateCampCreation(req, res, next) {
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
  } = req.body || {};
  const errors = [];

  if (isBlank(name)) errors.push('name is required');
  else if (String(name).trim().length > 150) errors.push('name must be at most 150 characters');

  if (isBlank(organizer_name)) errors.push('organizer_name is required');
  else if (String(organizer_name).trim().length > 150) errors.push('organizer_name must be at most 150 characters');

  if (isBlank(organizer_contact)) errors.push('organizer_contact is required');
  else if (!PHONE_RE.test(String(organizer_contact).trim())) errors.push('organizer_contact format looks invalid');

  if (isBlank(city)) errors.push('city is required');
  else if (String(city).trim().length > 100) errors.push('city must be at most 100 characters');

  if (isBlank(camp_date)) errors.push('camp_date is required');
  else if (!DATE_RE.test(String(camp_date).trim())) errors.push('camp_date must be in YYYY-MM-DD format');

  if (!isBlank(start_time) && !TIME_RE.test(String(start_time).trim())) {
    errors.push('start_time must be in HH:MM format');
  }
  if (!isBlank(end_time) && !TIME_RE.test(String(end_time).trim())) {
    errors.push('end_time must be in HH:MM format');
  }
  if (!isBlank(address) && String(address).trim().length > 255) {
    errors.push('address must be at most 255 characters');
  }

  const hasLat = latitude !== undefined && latitude !== null && latitude !== '';
  const hasLng = longitude !== undefined && longitude !== null && longitude !== '';
  if (hasLat || hasLng) {
    if (!hasLat || !hasLng) {
      errors.push('latitude and longitude must both be provided together');
    } else {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('latitude must be between -90 and 90');
      if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('longitude must be between -180 and 180');
    }
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of POST /api/camps/:id/register.
 * Required: phone (identifies the donor — no login system yet, per Donor.findDonorByPhone).
 */
export function validateCampRegistration(req, res, next) {
  const { phone } = req.body || {};
  const errors = [];

  if (isBlank(phone)) errors.push('phone is required');
  else if (!PHONE_RE.test(String(phone).trim())) errors.push('phone format looks invalid');

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of POST /api/emergency-requests.
 * Required: patient_name, contact_phone, blood_group, city
 * Optional: units_needed, hospital_name, latitude, longitude, notes
 */
export function validateEmergencyRequest(req, res, next) {
  const {
    patient_name,
    contact_phone,
    blood_group,
    units_needed,
    hospital_name,
    city,
    latitude,
    longitude,
    notes,
  } = req.body || {};
  const errors = [];

  if (isBlank(patient_name)) errors.push('patient_name is required');
  else if (String(patient_name).trim().length > 100) errors.push('patient_name must be at most 100 characters');

  if (isBlank(contact_phone)) errors.push('contact_phone is required');
  else if (!PHONE_RE.test(String(contact_phone).trim())) errors.push('contact_phone format looks invalid');

  if (isBlank(blood_group)) errors.push('blood_group is required');
  else if (!BLOOD_GROUPS.includes(blood_group)) {
    errors.push(`blood_group must be one of: ${BLOOD_GROUPS.join(', ')}`);
  }

  if (isBlank(city)) errors.push('city is required');
  else if (String(city).trim().length > 100) errors.push('city must be at most 100 characters');

  if (!isBlank(units_needed)) {
    const units = Number(units_needed);
    if (!Number.isInteger(units) || units < 1 || units > 50) errors.push('units_needed must be a whole number between 1 and 50');
  }

  if (!isBlank(hospital_name) && String(hospital_name).trim().length > 150) {
    errors.push('hospital_name must be at most 150 characters');
  }

  if (!isBlank(notes) && String(notes).trim().length > 1000) {
    errors.push('notes must be at most 1000 characters');
  }

  const hasLat = latitude !== undefined && latitude !== null && latitude !== '';
  const hasLng = longitude !== undefined && longitude !== null && longitude !== '';
  if (hasLat || hasLng) {
    if (!hasLat || !hasLng) {
      errors.push('latitude and longitude must both be provided together');
    } else {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('latitude must be between -90 and 90');
      if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('longitude must be between -180 and 180');
    }
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}
 /*Required: latitude, longitude. Optional: blood_group, radius_km.*/
export function validateNearbyQuery(req, res, next) {
  const { latitude, longitude, blood_group, radius_km } = req.query || {};
  const errors = [];

  if (isBlank(latitude) || isBlank(longitude)) {
    errors.push('latitude and longitude are required');
  } else {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('latitude must be between -90 and 90');
    if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('longitude must be between -180 and 180');
  }

  if (!isBlank(blood_group) && !BLOOD_GROUPS.includes(blood_group)) {
    errors.push(`blood_group must be one of: ${BLOOD_GROUPS.join(', ')}`);
  }

  if (!isBlank(radius_km)) {
    const r = Number(radius_km);
    if (Number.isNaN(r) || r <= 0 || r > 500) errors.push('radius_km must be between 1 and 500');
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of POST /api/auth/donor/signup.
 * Same fields as donor registration, but email + password are now required
 * (Phase6 auth dashboards.md: email becomes required only for the signup
 * path — the old anonymous POST /api/donors registration is untouched and
 * still treats email as optional).
 */
export function validateDonorSignup(req, res, next) {
  const { name, email, password, blood_group, phone, city, latitude, longitude } = req.body || {};
  const errors = [];

  if (isBlank(name)) errors.push('name is required');
  else if (String(name).trim().length > 100) errors.push('name must be at most 100 characters');

  if (isBlank(email)) errors.push('email is required');
  else if (!EMAIL_RE.test(String(email).trim())) errors.push('email format looks invalid');

  if (isBlank(password)) errors.push('password is required');
  else if (String(password).length < MIN_PASSWORD_LENGTH) {
    errors.push(`password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  if (isBlank(blood_group)) errors.push('blood_group is required');
  else if (!BLOOD_GROUPS.includes(blood_group)) {
    errors.push(`blood_group must be one of: ${BLOOD_GROUPS.join(', ')}`);
  }

  if (isBlank(phone)) errors.push('phone is required');
  else if (!PHONE_RE.test(String(phone).trim())) errors.push('phone format looks invalid');

  if (isBlank(city)) errors.push('city is required');
  else if (String(city).trim().length > 100) errors.push('city must be at most 100 characters');

  const hasLat = latitude !== undefined && latitude !== null && latitude !== '';
  const hasLng = longitude !== undefined && longitude !== null && longitude !== '';
  if (hasLat || hasLng) {
    if (!hasLat || !hasLng) {
      errors.push('latitude and longitude must both be provided together');
    } else {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('latitude must be between -90 and 90');
      if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('longitude must be between -180 and 180');
    }
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of POST /api/auth/hospital/signup.
 * Required: name, contact_phone, city, email, password. Optional: address, lat/lng.
 */
export function validateHospitalSignup(req, res, next) {
  const { name, contact_phone, address, city, email, password, latitude, longitude } = req.body || {};
  const errors = [];

  if (isBlank(name)) errors.push('name is required');
  else if (String(name).trim().length > 150) errors.push('name must be at most 150 characters');

  if (isBlank(contact_phone)) errors.push('contact_phone is required');
  else if (!PHONE_RE.test(String(contact_phone).trim())) errors.push('contact_phone format looks invalid');

  if (isBlank(city)) errors.push('city is required');
  else if (String(city).trim().length > 100) errors.push('city must be at most 100 characters');

  if (!isBlank(address) && String(address).trim().length > 255) {
    errors.push('address must be at most 255 characters');
  }

  if (isBlank(email)) errors.push('email is required');
  else if (!EMAIL_RE.test(String(email).trim())) errors.push('email format looks invalid');

  if (isBlank(password)) errors.push('password is required');
  else if (String(password).length < MIN_PASSWORD_LENGTH) {
    errors.push(`password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const hasLat = latitude !== undefined && latitude !== null && latitude !== '';
  const hasLng = longitude !== undefined && longitude !== null && longitude !== '';
  if (hasLat || hasLng) {
    if (!hasLat || !hasLng) {
      errors.push('latitude and longitude must both be provided together');
    } else {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('latitude must be between -90 and 90');
      if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('longitude must be between -180 and 180');
    }
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of POST /api/auth/patient/signup (Phase 7A).
 * Required: name, contact_phone, city, email, password.
 * Optional: address, emergency_contact — no lat/lng, patients table doesn't
 * carry one (see database/schema.sql's Phase 7A comment).
 */
export function validatePatientSignup(req, res, next) {
  const { name, contact_phone, city, address, email, password, emergency_contact } = req.body || {};
  const errors = [];

  if (isBlank(name)) errors.push('name is required');
  else if (String(name).trim().length > 100) errors.push('name must be at most 100 characters');

  if (isBlank(contact_phone)) errors.push('contact_phone is required');
  else if (!PHONE_RE.test(String(contact_phone).trim())) errors.push('contact_phone format looks invalid');

  if (isBlank(city)) errors.push('city is required');
  else if (String(city).trim().length > 100) errors.push('city must be at most 100 characters');

  if (!isBlank(address) && String(address).trim().length > 255) {
    errors.push('address must be at most 255 characters');
  }

  if (!isBlank(emergency_contact) && String(emergency_contact).trim().length > 150) {
    errors.push('emergency_contact must be at most 150 characters');
  }

  if (isBlank(email)) errors.push('email is required');
  else if (!EMAIL_RE.test(String(email).trim())) errors.push('email format looks invalid');

  if (isBlank(password)) errors.push('password is required');
  else if (String(password).length < MIN_PASSWORD_LENGTH) {
    errors.push(`password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}

/**
 * Validates the body of POST /api/auth/signin.
 * Same endpoint for all roles (donor/hospital/admin) — role comes back from
 * whatever the DB says, frontend routes based on the response.
 */
export function validateSignin(req, res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (isBlank(email)) errors.push('email is required');
  if (isBlank(password)) errors.push('password is required');

  if (errors.length) {
    return res.status(400).json({ success: false, data: null, message: errors.join('; ') });
  }

  next();
}