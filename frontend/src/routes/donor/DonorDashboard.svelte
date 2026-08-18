<script>
  import { onMount } from 'svelte';
  import RouteGuard from '../../lib/components/RouteGuard.svelte';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';
  import { getMyProfile, updateAvailability } from '../../lib/api/donors.js';

  // Phase 6c-2: real donor dashboard. Backend contract (Phase 6c-1):
  //   GET /api/donors/me    -> { donor: {...}, donation_history: [...] }
  //   PATCH /api/donors/me  -> { is_available }
  // Loading/error pattern mirrors Landing.svelte's stats section: fail
  // quietly where we can, but this page's *entire point* is the donor's own
  // data, so unlike the stats section we do show a retry state on failure
  // rather than silently hiding the page.

  let loading = true;
  let loadError = '';
  let donor = null;
  let history = [];

  // Optimistic toggle state
  let toggling = false;
  let toggleError = '';

  function logout() {
    authStore.logout();
    navigate('/');
  }

  async function loadProfile() {
    loading = true;
    loadError = '';
    try {
      const data = await getMyProfile($authStore.token);
      donor = data.donor ?? data; // tolerate either { donor, donation_history } or a flat donor object
      history = data.donation_history ?? [];
    } catch (err) {
      loadError = err.message;
    } finally {
      loading = false;
    }
  }

  async function toggleAvailability() {
    if (!donor || toggling) return;
    const next = !donor.is_available;
    const previous = donor.is_available;

    // optimistic UI
    donor = { ...donor, is_available: next };
    toggling = true;
    toggleError = '';
    try {
      const updated = await updateAvailability(next, $authStore.token);
      donor = { ...donor, ...updated };
    } catch (err) {
      // revert on failure
      donor = { ...donor, is_available: previous };
      toggleError = err.message;
    } finally {
      toggling = false;
    }
  }

  function formatDate(value) {
    if (!value) return '—';
    try {
      return new Date(value).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return value;
    }
  }

  const STATUS_LABEL = {
    registered: 'Registered',
    attended: 'Attended',
    cancelled: 'Cancelled',
  };

  onMount(loadProfile);
</script>

<RouteGuard role="donor">
  <main class="min-h-screen bg-[#0a0605] text-white px-5 py-32">
    <div class="mx-auto max-w-3xl">
      <div class="flex items-start justify-between gap-6 mb-10 flex-wrap">
        <div>
          <span
            class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
          >
            Donor dashboard
          </span>
          <h1 class="text-3xl sm:text-5xl font-medium tracking-tight">
            {#if donor}
              Welcome back, {donor.name?.split(' ')[0] ?? 'donor'}.
            {:else}
              Welcome back.
            {/if}
          </h1>
        </div>
        <button
          on:click={logout}
          class="shrink-0 rounded-full px-5 py-2.5 font-medium border transition-colors text-sm"
          style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
        >
          Sign out
        </button>
      </div>

      {#if loading}
        <div class="flex items-center gap-3 text-white/60 py-16">
          <span
            class="w-4 h-4 rounded-full border-2 border-white/25 border-t-white/70 animate-spin"
          ></span>
          Loading your profile…
        </div>
      {:else if loadError}
        <div
          class="rounded-2xl px-6 py-8 text-center"
          style="background: rgba(232,56,79,0.06); border: 1px solid var(--color-vital-border);"
        >
          <p class="text-white/80 mb-4">Couldn't load your dashboard — {loadError}</p>
          <button
            on:click={loadProfile}
            class="bg-white text-[#0a0605] rounded-full px-5 py-2.5 font-medium hover:bg-white/85 transition-colors text-sm"
          >
            Try again
          </button>
        </div>
      {:else if donor}
        <div class="grid sm:grid-cols-2 gap-5 mb-8">
          <!-- Blood type card -->
          <div
            class="rounded-2xl p-6 flex flex-col justify-between"
            style="background: rgba(232,56,79,0.08); border: 1px solid var(--color-vital-border);"
          >
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60"
              >Blood group</span
            >
            <span class="text-6xl font-medium tracking-tight text-[var(--color-vital)] mt-4"
              >{donor.blood_group}</span
            >
          </div>

          <!-- Availability toggle -->
          <div
            class="rounded-2xl p-6 flex flex-col justify-between gap-4"
            style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
          >
            <div>
              <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60"
                >Availability</span
              >
              <p class="text-lg font-medium mt-2">
                {donor.is_available ? "You're marked available" : "You're marked unavailable"}
              </p>
              <p class="text-sm text-white/50 mt-1">
                {donor.is_available
                  ? 'Hospitals and camp organizers can see you as a match.'
                  : "You won't show up in donor searches or emergency matches."}
              </p>
            </div>
            <button
              on:click={toggleAvailability}
              disabled={toggling}
              class="self-start rounded-full px-5 py-2.5 font-medium transition-colors text-sm disabled:opacity-60"
              style={donor.is_available
                ? 'background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4); color: #7fd9ac;'
                : 'background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15);'}
            >
              {#if toggling}
                Updating…
              {:else if donor.is_available}
                Mark as unavailable
              {:else}
                Mark as available
              {/if}
            </button>
            {#if toggleError}
              <p class="text-sm" style="color: var(--color-vital);">{toggleError}</p>
            {/if}
          </div>
        </div>

        <!-- Profile summary -->
        <div
          class="rounded-2xl p-6 mb-8"
          style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
        >
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block"
            >Profile</span
          >
          <dl class="grid sm:grid-cols-3 gap-5">
            <div>
              <dt class="text-xs text-white/45 mb-1">Name</dt>
              <dd class="text-white/90">{donor.name}</dd>
            </div>
            <div>
              <dt class="text-xs text-white/45 mb-1">City</dt>
              <dd class="text-white/90">{donor.city}</dd>
            </div>
            <div>
              <dt class="text-xs text-white/45 mb-1">Phone</dt>
              <dd class="text-white/90">{donor.phone}</dd>
            </div>
          </dl>
        </div>

        <!-- Donation history -->
        <div>
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block"
            >Donation history</span
          >
          {#if history.length === 0}
            <div
              class="rounded-2xl p-8 text-center text-white/50"
              style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
            >
              No camps joined yet.
              <a href="/camps" on:click|preventDefault={() => navigate('/camps')} class="text-[var(--color-vital)] hover:underline"
                >Browse camps</a
              > to get started.
            </div>
          {:else}
            <ul class="flex flex-col gap-3">
              {#each history as entry (entry.registration_id ?? `${entry.camp_id}-${entry.registered_at}`)}
                <li
                    class="rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                    style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
                  >
                  <div>
                    <p class="font-medium text-white/90">{entry.camp_name ?? entry.name}</p>
                    <p class="text-sm text-white/50">
                      {formatDate(entry.camp_date)} · {entry.camp_city}
                    </p>
                  </div>
                  <span
                    class="font-mono text-xs uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shrink-0"
                    style={entry.status === 'attended'
                      ? 'background: rgba(45,106,79,0.15); color: #7fd9ac;'
                      : entry.status === 'cancelled'
                        ? 'background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4);'
                        : 'background: var(--color-vital-dim); color: var(--color-vital);'}
                  >
                    {STATUS_LABEL[entry.status] ?? entry.status}
                  </span>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      {/if}
    </div>
  </main>
</RouteGuard>