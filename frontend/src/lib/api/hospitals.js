import { apiRequest } from './api.js';

// Public — Contact page directory (post-Phase-6 addition). No token needed.
export function getPublicHospitals(city) {
  const qs = city ? `?city=${encodeURIComponent(city)}` : '';
  return apiRequest(`/hospitals${qs}`);
}

// Phase 6d: signed-in hospital's own emergency requests + camps.
// Backend: GET /api/hospitals/me/requests (requireAuth + requireRole('hospital')).
export function getMyRequests(token) {
  return apiRequest('/hospitals/me/requests', { token });
}