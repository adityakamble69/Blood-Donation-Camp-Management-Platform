// Single source of truth for the backend URL (rules.md: don't hardcode API
// URLs in the frontend — use one BASE_URL config/env variable).
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Wraps fetch with JSON handling and the backend's { success, data, message }
 * response shape. Always throws a plain Error with a user-facing message on
 * failure, so callers can just try/catch and show err.message.
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  // Phase 6a: pass `token` to attach `Authorization: Bearer <token>` for
  // protected endpoints (GET /api/auth/me, dashboard reads, etc.).
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: Object.keys(headers).length ? headers : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error('Server sent back something unexpected. Please try again.');
  }

  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Something went wrong. Please try again.');
  }

  return json.data;
}