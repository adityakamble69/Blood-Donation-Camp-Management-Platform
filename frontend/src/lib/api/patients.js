import { apiRequest } from './api.js';

// Phase 7A: signed-in patient's own profile + emergency requests they've
// submitted. Backend: GET /api/patients/me (requireAuth + requireRole('patient')).
export function getMyProfile(token) {
  return apiRequest('/patients/me', { token });
}
