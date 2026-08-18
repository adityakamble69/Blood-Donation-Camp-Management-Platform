<script>
  import { onMount } from 'svelte';
  import { getCampById, registerForCamp } from '../../lib/api/camps.js';
  import { navigate } from '../../lib/stores/router.js';

  export let campId;

  let camp = null;
  let loading = true;
  let loadError = '';

  let phone = '';
  let submitting = false;
  let errorMessage = '';
  let successMessage = '';

  onMount(async () => {
    try {
      camp = await getCampById(campId);
    } catch (err) {
      loadError = err.message;
    } finally {
      loading = false;
    }
  });

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function formatTime(t) {
    if (!t) return '';
    const [h, m] = t.split(':');
    const hour = Number(h);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour}:${m} ${suffix}`;
  }

  async function handleJoin() {
    errorMessage = '';
    successMessage = '';
    if (!phone.trim()) {
      errorMessage = 'Please enter the phone number you registered as a donor with.';
      return;
    }

    submitting = true;
    try {
      const registration = await registerForCamp(campId, phone.trim());
      successMessage = `You're registered, ${registration.donor_name}! See you at the camp.`;
      camp = { ...camp, registered_count: camp.registered_count + 1 };
      phone = '';
    } catch (err) {
      errorMessage = err.message;
    } finally {
      submitting = false;
    }
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white px-5 sm:px-8 md:px-12 py-32">
  <div class="max-w-lg mx-auto">
    <button
      on:click={() => navigate('/camps')}
      class="text-sm text-white/50 hover:text-white transition-colors mb-8 inline-flex items-center gap-1"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6" /></svg>
      Back to camps
    </button>

    {#if loading}
      <p class="text-white/50">Loading camp…</p>
    {:else if loadError}
      <p class="text-sm px-4 py-3 rounded-lg inline-block" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
        {loadError}
      </p>
    {:else if camp}
      <span
        class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
      >
        {formatDate(camp.camp_date)}
      </span>
      <h1 class="text-3xl sm:text-4xl font-medium tracking-tight mb-3">{camp.name}</h1>
      <p class="text-white/65 mb-1">{camp.city}{camp.address ? ` · ${camp.address}` : ''}</p>
      {#if camp.start_time}
        <p class="text-white/65 mb-1">
          {formatTime(camp.start_time)}{camp.end_time ? ` – ${formatTime(camp.end_time)}` : ''}
        </p>
      {/if}
      <p class="text-white/50 text-sm mb-6">Organized by {camp.organizer_name} · {camp.organizer_contact}</p>
      {#if camp.description}
        <p class="text-white/65 mb-6 leading-relaxed">{camp.description}</p>
      {/if}
      <p class="text-sm mb-8">
        <span class="font-mono text-[var(--color-vital)]">{camp.registered_count}</span>
        <span class="text-white/50"> donor{camp.registered_count === 1 ? '' : 's'} registered so far</span>
      </p>

      {#if successMessage}
        <div
          class="rounded-lg px-4 py-3 mb-4"
          style="background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4); color: #b7e4c7;"
        >
          {successMessage}
        </div>
      {:else}
        <form on:submit|preventDefault={handleJoin} class="flex flex-col gap-4">
          <div>
            <label for="phone" class="block text-sm text-white/65 mb-2">
              Your registered donor phone number
            </label>
            <input
              id="phone"
              type="tel"
              bind:value={phone}
              placeholder="+91 98765 43210"
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
            />
            <p class="text-white/40 text-xs mt-2">
              Not registered yet?
              <button type="button" on:click={() => navigate('/donors/register')} class="text-[var(--color-vital)] hover:text-white transition-colors underline">
                Register as a donor
              </button>
              first.
            </p>
          </div>

          {#if errorMessage}
            <p class="text-sm px-4 py-3 rounded-lg" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
              {errorMessage}
            </p>
          {/if}

          <button
            type="submit"
            disabled={submitting}
            class="bg-white text-[#0a0605] rounded-full px-6 py-3.5 font-medium hover:bg-white/85 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Joining…' : 'Join this camp'}
          </button>
        </form>
      {/if}
    {/if}
  </div>
</main>