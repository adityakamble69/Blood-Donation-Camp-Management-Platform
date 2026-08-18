<script>
  import { onMount } from 'svelte';
  import RouteGuard from '../../lib/components/RouteGuard.svelte';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';
  import { getMyRequests } from '../../lib/api/hospitals.js';

  // Phase 6d: real hospital dashboard. Backend contract:
  //   GET /api/hospitals/me/requests -> { hospital, emergency_requests: [...notified_count], camps: [...registered_count] }
  // Loading/error pattern mirrors DonorDashboard.svelte (Phase 6c-2) — this
  // page's whole point is the hospital's own data, so we show a retry state
  // on failure rather than silently hiding the page.
  //
  // Post-6e: camp-creation gap closed — "Create a camp" now routes to
  // /hospital/camps/new (CreateCamp.svelte) instead of pointing at Postman.
  //
  // Responsiveness fix: header action buttons now stack full-width on
  // mobile (flex-col) instead of relying on flex-wrap, which was letting
  // "Sign out" get clipped off-screen on narrow viewports.

  let loading = true;
  let loadError = '';
  let hospital = null;
  let emergencyRequests = [];
  let camps = [];

  function logout() {
    authStore.logout();
    navigate('/');
  }

  async function loadDashboard() {
    loading = true;
    loadError = '';
    try {
      const data = await getMyRequests($authStore.token);
      hospital = data.hospital;
      emergencyRequests = data.emergency_requests ?? [];
      camps = data.camps ?? [];
    } catch (err) {
      loadError = err.message;
    } finally {
      loading = false;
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

  const STATUS_STYLE = {
    open: 'background: var(--color-vital-dim); color: var(--color-vital);',
    fulfilled: 'background: rgba(45,106,79,0.15); color: #7fd9ac;',
    cancelled: 'background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4);',
  };
  const STATUS_LABEL = { open: 'Open', fulfilled: 'Fulfilled', cancelled: 'Cancelled' };

  onMount(loadDashboard);
</script>

<RouteGuard role="hospital">
  <main class="min-h-screen bg-[#0a0605] text-white px-5 py-32">
    <div class="mx-auto max-w-4xl">
      <div class="flex items-start justify-between gap-6 mb-10 flex-wrap">
        <div>
          <span
            class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
          >
            Hospital dashboard
          </span>
          <h1 class="text-3xl sm:text-5xl font-medium tracking-tight">
            {#if hospital}
              Welcome back, {hospital.name}.
            {:else}
              Welcome back.
            {/if}
          </h1>
          {#if hospital && !hospital.is_verified}
            <p class="text-sm text-white/50 mt-3">
              Your account isn't verified yet — an admin reviews new hospital accounts.
              You can still submit requests and create camps in the meantime.
            </p>
          {/if}
        </div>
        <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
          <button
            on:click={() => navigate('/emergency')}
            class="w-full sm:w-auto bg-white text-[#0a0605] rounded-full px-5 py-2.5 font-medium hover:bg-white/85 transition-colors text-sm"
          >
            Submit an emergency request
          </button>
          <button
            on:click={() => navigate('/hospital/camps/new')}
            class="w-full sm:w-auto rounded-full px-5 py-2.5 font-medium border transition-colors text-sm"
            style="background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.15);"
          >
            Create a camp
          </button>
          <button
            on:click={logout}
            class="w-full sm:w-auto rounded-full px-5 py-2.5 font-medium border transition-colors text-sm"
            style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
          >
            Sign out
          </button>
        </div>
      </div>

      {#if loading}
        <div class="flex items-center gap-3 text-white/60 py-16">
          <span
            class="w-4 h-4 rounded-full border-2 border-white/25 border-t-white/70 animate-spin"
          ></span>
          Loading your dashboard…
        </div>
      {:else if loadError}
        <div
          class="rounded-2xl px-6 py-8 text-center"
          style="background: rgba(232,56,79,0.06); border: 1px solid var(--color-vital-border);"
        >
          <p class="text-white/80 mb-4">Couldn't load your dashboard — {loadError}</p>
          <button
            on:click={loadDashboard}
            class="bg-white text-[#0a0605] rounded-full px-5 py-2.5 font-medium hover:bg-white/85 transition-colors text-sm"
          >
            Try again
          </button>
        </div>
      {:else}
        <!-- Summary strip -->
        <div class="grid sm:grid-cols-3 gap-5 mb-10">
          <div
            class="rounded-2xl p-6"
            style="background: rgba(232,56,79,0.08); border: 1px solid var(--color-vital-border);"
          >
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Requests made</span>
            <p class="text-4xl font-medium tracking-tight mt-3">{emergencyRequests.length}</p>
          </div>
          <div
            class="rounded-2xl p-6"
            style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
          >
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Donors notified (total)</span>
            <p class="text-4xl font-medium tracking-tight mt-3">
              {emergencyRequests.reduce((sum, r) => sum + (r.notified_count ?? 0), 0)}
            </p>
          </div>
          <div
            class="rounded-2xl p-6"
            style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
          >
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Camps organized</span>
            <p class="text-4xl font-medium tracking-tight mt-3">{camps.length}</p>
          </div>
        </div>

        <!-- Emergency requests -->
        <div class="mb-10">
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block"
            >Your emergency requests</span
          >
          {#if emergencyRequests.length === 0}
            <div
              class="rounded-2xl p-8 text-center text-white/50"
              style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
            >
              No requests submitted yet.
              <button
                on:click={() => navigate('/emergency')}
                class="text-[var(--color-vital)] hover:underline"
              >
                Submit your first emergency request
              </button>
              — it'll show up here once you do.
            </div>
          {:else}
            <ul class="flex flex-col gap-3">
              {#each emergencyRequests as req (req.id)}
                <li
                  class="rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                  style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
                >
                  <div>
                    <p class="font-medium text-white/90">
                      <span class="font-mono text-[var(--color-vital)]">{req.blood_group}</span>
                      · {req.patient_name}
                    </p>
                    <p class="text-sm text-white/50">
                      {formatDate(req.created_at)} · {req.city} · {req.units_needed} unit{req.units_needed === 1 ? '' : 's'} needed
                      · {req.notified_count} donor{req.notified_count === 1 ? '' : 's'} notified
                    </p>
                  </div>
                  <span
                    class="font-mono text-xs uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shrink-0"
                    style={STATUS_STYLE[req.status] ?? STATUS_STYLE.open}
                  >
                    {STATUS_LABEL[req.status] ?? req.status}
                  </span>
                </li>
              {/each}
            </ul>
          {/if}
        </div>

        <!-- Camps organized -->
        <div>
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block"
            >Camps you've organized</span
          >
          {#if camps.length === 0}
            <div
              class="rounded-2xl p-8 text-center text-white/50"
              style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
            >
              No camps organized under your account yet.
              <button
                on:click={() => navigate('/hospital/camps/new')}
                class="text-[var(--color-vital)] hover:underline"
              >
                Create your first camp
              </button>
              or
              <a href="/camps" on:click|preventDefault={() => navigate('/camps')} class="text-[var(--color-vital)] hover:underline"
                >browse existing camps</a
              >.
            </div>
          {:else}
            <ul class="flex flex-col gap-3">
              {#each camps as camp (camp.id)}
                <li>
                <button
                  type="button"
                  class="w-full text-left rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap hover:border-white/20 transition-colors"
                  style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
                  on:click={() => navigate(`/camps/${camp.id}`)}
                >
                  <div>
                    <p class="font-medium text-white/90">{camp.name}</p>
                    <p class="text-sm text-white/50">
                      {formatDate(camp.camp_date)} · {camp.city}
                    </p>
                  </div>
                  <span
                    class="font-mono text-xs uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shrink-0"
                    style="background: rgba(45,106,79,0.15); color: #7fd9ac;"
                  >
                    {camp.registered_count} registered
                  </span>
                </button>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      {/if}
    </div>
  </main>
</RouteGuard>