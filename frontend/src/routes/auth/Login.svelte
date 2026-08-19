<script>
  import { navigate } from '../../lib/stores/router.js';

  const ROLES = [
    {
      key: 'donor',
      label: 'Donor',
      blurb: 'Track your donation history, toggle availability, and see camps you\u2019ve joined.',
      showSignup: true,
    },
    {
      key: 'patient',
      label: 'Patient',
      blurb: 'Create an emergency blood request, find nearby donors, and track it through to completion.',
      showSignup: true,
    },
    {
      key: 'hospital',
      label: 'Hospital',
      blurb: 'Post emergency requests, organize camps, and see who\u2019s been notified.',
      showSignup: true,
    },
    {
      key: 'admin',
      label: 'Admin',
      blurb: 'Platform stats, donor management, and hospital verification.',
      showSignup: false, // no public admin signup — accounts are seeded directly in the DB
    },
  ];

  function go(path) {
    return (e) => {
      e.preventDefault();
      navigate(path);
    };
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white px-5 py-32">
  <div class="mx-auto max-w-5xl">
    <span
      class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
    >
      Sign in
    </span>
    <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Who's signing in?</h1>
    <p class="text-white/65 mb-12">Pick your role to sign in or create an account.</p>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {#each ROLES as r}
        <div
          class="rounded-2xl border-l-2 border-[var(--color-vital)] bg-white/5 border border-white/10 backdrop-blur-sm p-6 flex flex-col"
        >
          <h2 class="text-xl font-medium mb-2">{r.label}</h2>
          <p class="text-white/60 text-sm mb-6 flex-1">{r.blurb}</p>
          <div class="flex flex-col gap-3">
            <button
              on:click={go(`/login/${r.key}?mode=signin`)}
              class="bg-white text-[#0a0605] rounded-full px-5 py-2.5 font-medium hover:bg-white/85 transition-colors text-sm"
            >
              Sign in
            </button>
            {#if r.showSignup}
              <button
                on:click={go(`/login/${r.key}?mode=signup`)}
                class="rounded-full px-5 py-2.5 font-medium border transition-colors text-sm"
                style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
              >
                Sign up
              </button>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </div>
</main>