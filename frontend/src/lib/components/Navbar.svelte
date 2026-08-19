<script>
  import { navigate } from '../stores/router.js';
  import { authStore } from '../stores/authStore.js';

  const DASHBOARD_BY_ROLE = {
    donor: '/donor/dashboard',
    patient: '/patient/dashboard',
    hospital: '/hospital/dashboard',
    admin: '/admin/dashboard',
  };

  let mobileOpen = false;

  function go(path) {
    return (e) => {
      e.preventDefault();
      mobileOpen = false;
      navigate(path);
    };
  }

  function logout() {
    mobileOpen = false;
    authStore.logout();
    navigate('/');
  }

  function toggleMobile() {
    mobileOpen = !mobileOpen;
  }
</script>

<nav class="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#0a0605]/25 backdrop-blur-md">
  <div class="mx-auto px-5 sm:px-8 md:px-12">
    <div class="flex items-center justify-between h-16 sm:h-20">
      <a href="/" on:click={go('/')} class="flex items-center gap-2 text-xl sm:text-2xl font-medium tracking-tight">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-vital)" stroke-width="1.8">
          <path d="M12 2C12 2 5 11 5 15.5C5 19.09 8.13 22 12 22C15.87 22 19 19.09 19 15.5C19 11 12 2 12 2Z" />
        </svg>
        lifeline
      </a>

      <div class="hidden md:flex gap-8 text-white/85 text-base">
        <a href="/donors/register" on:click={go('/donors/register')} class="hover:text-white transition-colors">Donors</a>
        <a href="/camps" on:click={go('/camps')} class="hover:text-white transition-colors">Camps</a>
        <a href="/emergency" on:click={go('/emergency')} class="hover:text-white transition-colors">Emergency</a>
        <a href="/contact" on:click={go('/contact')} class="hover:text-white transition-colors">Contact</a>
      </div>

      <div class="hidden md:flex items-center gap-3">
        {#if $authStore.user}
          <a href={DASHBOARD_BY_ROLE[$authStore.user.role]} on:click={go(DASHBOARD_BY_ROLE[$authStore.user.role])} class="text-sm text-white/85 hover:text-white transition-colors">
            Dashboard
          </a>
          <button
            on:click={logout}
            class="border border-white/20 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg text-sm hover:bg-white/[.18] transition-colors"
          >
            Sign out
          </button>
        {:else}
          <a href="/login" on:click={go('/login')} class="text-sm text-white/85 hover:text-white transition-colors">
            Login
          </a>
          <a href="/donors/register" on:click={go('/donors/register')} class="border border-white/20 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg text-sm hover:bg-white/[.18] transition-colors">
            Register as donor
          </a>
        {/if}
      </div>

      <!-- Mobile hamburger toggle — only visible below md -->
      <button
        type="button"
        on:click={toggleMobile}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
        class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-white/5"
      >
        {#if mobileOpen}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        {:else}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        {/if}
      </button>
    </div>
  </div>

  <!-- Mobile menu panel -->
  {#if mobileOpen}
    <div class="md:hidden border-t border-white/10 bg-[#0a0605]/95 backdrop-blur-md px-5 py-6 flex flex-col gap-1">
      <a href="/donors/register" on:click={go('/donors/register')} class="px-3 py-3 rounded-lg text-white/85 hover:bg-white/5 hover:text-white transition-colors">
        Donors
      </a>
      <a href="/camps" on:click={go('/camps')} class="px-3 py-3 rounded-lg text-white/85 hover:bg-white/5 hover:text-white transition-colors">
        Camps
      </a>
      <a href="/emergency" on:click={go('/emergency')} class="px-3 py-3 rounded-lg text-white/85 hover:bg-white/5 hover:text-white transition-colors">
        Emergency
      </a>
      <a href="/contact" on:click={go('/contact')} class="px-3 py-3 rounded-lg text-white/85 hover:bg-white/5 hover:text-white transition-colors">
        Contact
      </a>

      <div class="border-t border-white/10 mt-2 pt-4 flex flex-col gap-3">
        {#if $authStore.user}
          <a href={DASHBOARD_BY_ROLE[$authStore.user.role]} on:click={go(DASHBOARD_BY_ROLE[$authStore.user.role])} class="px-3 py-3 rounded-lg text-white/85 hover:bg-white/5 hover:text-white transition-colors">
            Dashboard
          </a>
          <button
            on:click={logout}
            class="border border-white/20 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-lg text-sm text-center hover:bg-white/[.18] transition-colors"
          >
            Sign out
          </button>
        {:else}
          <a href="/login" on:click={go('/login')} class="px-3 py-3 rounded-lg text-white/85 hover:bg-white/5 hover:text-white transition-colors">
            Login
          </a>
          <a href="/donors/register" on:click={go('/donors/register')} class="border border-white/20 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-lg text-sm text-center hover:bg-white/[.18] transition-colors">
            Register as donor
          </a>
        {/if}
      </div>
    </div>
  {/if}
</nav>