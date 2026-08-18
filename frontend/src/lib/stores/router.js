import { writable } from 'svelte/store';

// Minimal client-side router. No extra dependency — this app only has a
// handful of routes across all phases, so plain pushState + a store is
// enough and keeps `npm install` light. Revisit with a real router lib
// (e.g. svelte-spa-router) only if routing needs grow past this.

export const currentPath = writable(window.location.pathname);

window.addEventListener('popstate', () => {
  currentPath.set(window.location.pathname);
});

export function navigate(path) {
  if (window.location.pathname === path) return;
  window.history.pushState({}, '', path);
  currentPath.set(path);
  window.scrollTo(0, 0);
}
