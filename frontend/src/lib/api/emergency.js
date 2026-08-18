import { apiRequest } from './api.js';

// Phase 6d: optional `token` — if a signed-in hospital submits this, the
// backend's optionalAuth attributes the request to them (created_by_user_id)
// so it shows up on their dashboard. Anonymous submissions (no token) are
// unaffected — this is the same public endpoint as Phase 4.
export function createEmergencyRequest(payload, token) {
  return apiRequest('/emergency-requests', { method: 'POST', body: payload, token });
}

export function getEmergencyRequestById(id) {
  return apiRequest(`/emergency-requests/${id}`);
}

// Landing page hero widget (post-Phase-4 addition) — open requests only,
// so we can find the nearest one to the visitor's browser location.
export function getOpenEmergencyRequests() {
  return apiRequest('/emergency-requests?status=open');
}