<script>
  import { onMount } from 'svelte';
  import { getCamps } from '../../lib/api/camps.js';
  import { navigate } from '../../lib/stores/router.js';

  let camps = [];
  let loading = true;
  let errorMessage = '';

  onMount(async () => {
    try {
      camps = await getCamps();
    } catch (err) {
      errorMessage = err.message;
    } finally {
      loading = false;
    }
  });

  function formatDate(dateStr) {
    // camp_date comes back as YYYY-MM-DD (plain calendar date, no timezone math needed)
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white px-5 sm:px-8 md:px-12 py-32">
  <div class="max-w-5xl mx-auto">
    <span
      class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
    >
      Camp network
    </span>
    <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Upcoming blood donation camps.</h1>
    <p class="text-white/65 mb-10">Find a camp near you and join as a donor.</p>

    {#if loading}
      <p class="text-white/50">Loading camps…</p>
    {:else if errorMessage}
      <p class="text-sm px-4 py-3 rounded-lg inline-block" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
        {errorMessage}
      </p>
    {:else if camps.length === 0}
      <p class="text-white/50">No camps scheduled right now. Check back soon.</p>
    {:else}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {#each camps as camp}
          <button
            on:click={() => navigate(`/camps/${camp.id}`)}
            class="text-left rounded-[14px] p-5 flex flex-col gap-2 border border-white/15 bg-white/5 hover:bg-white/[.08] transition-colors"
          >
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-[var(--color-vital)]">
              {formatDate(camp.camp_date)}
            </span>
            <span class="text-xl font-medium">{camp.name}</span>
            <span class="text-white/65 text-sm">{camp.city}{camp.address ? ` · ${camp.address}` : ''}</span>
            <span class="text-white/50 text-sm">Organized by {camp.organizer_name}</span>
            <span class="text-sm mt-1">
              <span class="font-mono text-[var(--color-vital)]">{camp.registered_count}</span>
              <span class="text-white/50"> donor{camp.registered_count === 1 ? '' : 's'} registered</span>
            </span>
          </button>
        {/each}
      </div>
    {/if}
  </div>
</main>