<script>
  import { onMount } from 'svelte';
  import { getPublicHospitals } from '../lib/api/hospitals.js';

  let hospitals = [];
  let loading = true;
  let errorMessage = '';
  let city = '';

  async function loadHospitals() {
    loading = true;
    errorMessage = '';
    try {
      hospitals = await getPublicHospitals(city.trim() || undefined);
    } catch (err) {
      errorMessage = err.message;
    } finally {
      loading = false;
    }
  }

  onMount(loadHospitals);
</script>

<main class="min-h-screen bg-[#0a0605] text-white px-5 sm:px-8 md:px-12 py-32">
  <div class="max-w-5xl mx-auto">
    <span
      class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
    >
      Contact
    </span>
    <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Verified hospitals & NGOs.</h1>
    <p class="text-white/65 mb-8">Reach out directly to a partner hospital near you.</p>

    <form on:submit|preventDefault={loadHospitals} class="flex flex-col sm:flex-row gap-4 mb-10">
      <input
        type="text"
        bind:value={city}
        placeholder="Filter by city (e.g. Nashik)"
        class="flex-1 bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
      />
      <button
        type="submit"
        disabled={loading}
        class="bg-white text-[#0a0605] rounded-full px-6 py-3 font-medium hover:bg-white/85 transition-colors disabled:opacity-50 whitespace-nowrap"
      >
        Filter
      </button>
    </form>

    {#if loading}
      <p class="text-white/50">Loading hospitals…</p>
    {:else if errorMessage}
      <p class="text-sm px-4 py-3 rounded-lg inline-block" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
        {errorMessage}
      </p>
    {:else if hospitals.length === 0}
      <p class="text-white/50">No verified hospitals found{city ? ` in "${city}"` : ''} yet.</p>
    {:else}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {#each hospitals as hospital (hospital.id)}
          <div class="rounded-[14px] p-5 flex flex-col gap-2 border border-white/15 bg-white/5">
            <div class="flex items-center justify-between gap-3">
              <span class="text-lg font-medium">{hospital.name}</span>
              <span
                class="font-mono text-xs uppercase tracking-[0.1em] px-2.5 py-1 rounded-full shrink-0"
                style="background: rgba(45,106,79,0.15); color: #7fd9ac;"
              >
                Verified
              </span>
            </div>
            <span class="text-white/65 text-sm">{hospital.city}{hospital.address ? ` · ${hospital.address}` : ''}</span>
            <a href={`tel:${hospital.contact_phone}`} class="text-white/85 text-sm font-mono hover:text-[var(--color-vital)] transition-colors inline-flex items-center gap-1.5 mt-1">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              {hospital.contact_phone}
            </a>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</main>