import { apiRequest } from './api.js';

export function getCamps() {
  return apiRequest('/camps');
}

export function getCampById(id) {
  return apiRequest(`/camps/${id}`);
}

// phone identifies the donor — no login system yet (backend looks them up by
// the phone number they registered with).
export function registerForCamp(campId, phone) {
  return apiRequest(`/camps/${campId}/register`, { method: 'POST', body: { phone } });
}

// Camp-creation UI (post-6e gap fix). optionalAuth on the backend attaches
// created_by_user_id when a hospital token is sent — same public endpoint
// as Phase 2, just attributed when signed in.
export function createCamp(payload, token) {
  return apiRequest('/camps', { method: 'POST', body: payload, token });
}