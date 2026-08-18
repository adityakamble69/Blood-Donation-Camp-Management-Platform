<script>
  import { searchDonors, getNearbyDonors } from '../../../lib/api/donors.js';
  import { navigate } from '../../../lib/stores/router.js';

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  let bloodGroup = '';
  let city = '';
  let donors = [];
  let loading = false;
  let errorMessage = '';
  let hasSearched = false;

  // "nearby mode" — set once the user taps "Search near me"; results come
  // back with a distance_km field and get sorted by it automatically.
  let nearbyMode = false;
  let locating = false;

  async function runSearch() {
    errorMessage = '';
    loading = true;
    nearbyMode = false;
    hasSearched = true;
    try {
      donors = await searchDonors({ blood_group: bloodGroup || undefined, city: city.trim() || undefined });
    } catch (err) {
      errorMessage = err.message;
    } finally {
      loading = false;
    }
  }

  function searchNearMe() {
    if (!navigator.geolocation) {
      errorMessage = 'Geolocation is not supported on this device.';
      return;
    }
    errorMessage = '';
    locating = true;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        locating = false;
        loading = true;
        nearbyMode = true;
        hasSearched = true;
        try {
          donors = await getNearbyDonors({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            blood_group: bloodGroup || undefined,
          });
        } catch (err) {
          errorMessage = err.message;
        } finally {
          loading = false;
        }
      },
      () => {
        locating = false;
        errorMessage = "Couldn't get your location. Try searching by city instead.";
      }
    );
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white px-5 sm:px-8 md:px-12 py-32">
  <div class="max-w-3xl mx-auto">
    <span
      class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
    >
      Donor matching
    </span>
    <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Find a donor.</h1>
    <p class="text-white/65 mb-8">Filter by blood group and city, or search near your current location.</p>

    <form on:submit|preventDefault={runSearch} class="flex flex-col sm:flex-row gap-4 mb-4">
      <select
        bind:value={bloodGroup}
        class="bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors font-mono sm:w-40"
      >
        <option value="" class="bg-[#0a0605]">Any blood group</option>
        {#each BLOOD_GROUPS as bg}
          <option value={bg} class="bg-[#0a0605]">{bg}</option>
        {/each}
      </select>
      <input
        type="text"
        bind:value={city}
        placeholder="City (e.g. Nashik)"
        class="flex-1 bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
      />
      <button
        type="submit"
        disabled={loading}
        class="bg-white text-[#0a0605] rounded-full px-6 py-3 font-medium hover:bg-white/85 transition-colors disabled:opacity-50 whitespace-nowrap"
      >
        Search
      </button>
    </form>

    <button
      on:click={searchNearMe}
      disabled={locating || loading}
      class="text-sm text-[var(--color-vital)] hover:text-white transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 mb-10"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
      {locating ? 'Locating…' : 'Search near me (sorted by distance)'}
    </button>

    {#if errorMessage}
      <p class="text-sm px-4 py-3 rounded-lg inline-block mb-6" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
        {errorMessage}
      </p>
    {/if}

    {#if loading}
      <p class="text-white/50">Searching…</p>
    {:else if hasSearched && donors.length === 0 && !errorMessage}
      <p class="text-white/50">No matching donors found. Try widening your filters.</p>
    {:else if donors.length > 0}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {#each donors as donor}
          <div class="rounded-[14px] p-5 flex flex-col gap-2 border border-white/15 bg-white/5">
            <div class="flex items-center justify-between">
              <span class="text-lg font-medium">{donor.name}</span>
              <span class="font-mono text-sm px-2 py-1 rounded border border-[var(--color-vital-border)] bg-[var(--color-vital-dim)] text-[var(--color-vital)]">
                {donor.blood_group}
              </span>
            </div>
            <span class="text-white/65 text-sm">{donor.city}</span>
            {#if nearbyMode && donor.distance_km !== undefined}
              <span class="text-white/50 text-sm">{Number(donor.distance_km).toFixed(1)} km away</span>
            {/if}
            <span class="text-white/50 text-sm font-mono">{donor.phone}</span>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</main>