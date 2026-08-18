import { writable } from 'svelte/store';

// Phase 6b: session mechanism per Phase6 auth doc — JWT kept in localStorage,
// sent as `Authorization: Bearer <token>` (see lib/api/api.js). Simpler than
// a cookie/CORS dance for this app's scale; tradeoff (XSS could read
// localStorage) is called out in the doc as acceptable for a college project.
const STORAGE_KEY = 'lifeline_auth';

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token && parsed?.user ? parsed : null;
  } catch {
    // Corrupted/blocked storage shouldn't crash the app — just start logged out.
    return null;
  }
}

function persist(value) {
  try {
    if (value.token && value.user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage write failures (e.g. private browsing quota) — the
    // session just won't survive a refresh, which is a safe fallback.
  }
}

function createAuthStore() {
  const stored = readStored();
  let current = { token: stored?.token ?? null, user: stored?.user ?? null };
  const { subscribe, set } = writable(current);

  function update(value) {
    current = value;
    persist(value);
    set(value);
  }

  return {
    subscribe,
    /** Call after a successful signup/signin response. */
    login(token, user) {
      update({ token, user });
    },
    /** Update just the `user` object (e.g. after GET /api/auth/me refresh) — keeps the current token. */
    setUser(user) {
      update({ token: current.token, user });
    },
    logout() {
      update({ token: null, user: null });
    },
  };
}

export const authStore = createAuthStore();