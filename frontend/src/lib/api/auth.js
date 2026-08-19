import { apiRequest } from './api.js';

export function donorSignup(payload) {
  return apiRequest('/auth/donor/signup', { method: 'POST', body: payload });
}

export function hospitalSignup(payload) {
  return apiRequest('/auth/hospital/signup', { method: 'POST', body: payload });
}

// Phase 7A
export function patientSignup(payload) {
  return apiRequest('/auth/patient/signup', { method: 'POST', body: payload });
}

// Same endpoint for donor/hospital/admin — backend returns whatever role
// matches the email, we route based on the response.
export function signin(payload) {
  return apiRequest('/auth/signin', { method: 'POST', body: payload });
}

export function fetchMe(token) {
  return apiRequest('/auth/me', { token });
}