import { apiRequest } from './api.js';

export function getStats() {
  return apiRequest('/stats');
}