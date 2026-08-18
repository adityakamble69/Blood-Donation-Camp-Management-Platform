import { apiRequest } from './api.js';

// Phase 6e: Admin Dashboard — platform stats, donor list + toggle,
// hospital list + verify toggle. All requireAuth + requireRole('admin')
// on the backend, so every call here needs the admin's token.

export function getAdminStats(token) {
  return apiRequest('/admin/stats', { token });
}

export function getDonors(token) {
  return apiRequest('/admin/donors', { token });
}

export function setDonorAvailability(donorId, isAvailable, token) {
  return apiRequest(`/admin/donors/${donorId}`, {
    method: 'PATCH',
    body: { is_available: isAvailable },
    token,
  });
}

export function getHospitals(token) {
  return apiRequest('/admin/hospitals', { token });
}

export function setHospitalVerified(hospitalId, isVerified, token) {
  return apiRequest(`/admin/hospitals/${hospitalId}/verify`, {
    method: 'PATCH',
    body: { is_verified: isVerified },
    token,
  });
}