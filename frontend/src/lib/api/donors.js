import { apiRequest } from './api.js';

export function registerDonor(payload) {
  return apiRequest('/donors', { method: 'POST', body: payload });
}

// Phase 6c-2: signed-in donor's own profile + donation history.
// Backend: GET /api/donors/me (requireAuth + requireRole('donor')).
export function getMyProfile(token) {
  return apiRequest('/donors/me', { token });
}

// Phase 6c-2: availability toggle. Backend: PATCH /api/donors/me,
// body { is_available }.
export function updateAvailability(isAvailable, token) {
  return apiRequest('/donors/me', {
    method: 'PATCH',
    body: { is_available: isAvailable },
    token,
  });
}

export function getDonorById(id) {
  return apiRequest(`/donors/${id}`);
}

// filters: { blood_group?, city? }
export function searchDonors(filters = {}) {
  const params = new URLSearchParams();
  if (filters.blood_group) params.set('blood_group', filters.blood_group);
  if (filters.city) params.set('city', filters.city);
  const qs = params.toString();
  return apiRequest(`/donors${qs ? `?${qs}` : ''}`);
}

// opts: { latitude, longitude, blood_group?, radius_km? }
export function getNearbyDonors(opts) {
  const params = new URLSearchParams();
  params.set('latitude', opts.latitude);
  params.set('longitude', opts.longitude);
  if (opts.blood_group) params.set('blood_group', opts.blood_group);
  if (opts.radius_km) params.set('radius_km', opts.radius_km);
  return apiRequest(`/donors/nearby?${params.toString()}`);
}