<script>
  // Phase 6b: small wrapper that guards a dashboard route. Redirects to
  // /login if nobody's signed in, or to the correct dashboard if signed in
  // as the wrong role — per Phase6 auth doc section 4 ("Route guards").
  import { authStore } from '../stores/authStore.js';
  import { navigate } from '../stores/router.js';

  export let role; // 'donor' | 'patient' | 'hospital' | 'admin' — the role this route requires

  const DASHBOARD_BY_ROLE = {
    donor: '/donor/dashboard',
    patient: '/patient/dashboard',
    hospital: '/hospital/dashboard',
    admin: '/admin/dashboard',
  };

  $: user = $authStore.user;
  $: allowed = !!user && user.role === role;

  // Reactive redirect: fires on mount and again if authStore changes
  // (e.g. logout while a dashboard tab is open).
  $: if (!user) {
    navigate('/login');
  } else if (user.role !== role) {
    navigate(DASHBOARD_BY_ROLE[user.role] || '/login');
  }
</script>

{#if allowed}
  <slot />
{/if}