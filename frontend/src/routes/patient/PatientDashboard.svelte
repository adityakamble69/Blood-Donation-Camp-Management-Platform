<script>
  import { onMount } from 'svelte';
  import RouteGuard from '../../lib/components/RouteGuard.svelte';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';
  import { getMyProfile } from '../../lib/api/patients.js';

  // Phase 7A: patient dashboard. Backend contract:
  //   GET /api/patients/me -> { patient: {...}, emergency_requests: [...] }
  // This is the 7A placeholder-with-real-data version (same pattern as the
  // initial Donor/Hospital dashboards from Phase 6a/6b) — create/track/close
  // request flows, request lifecycle timeline, and profile editing are
  // Phase 7B, not built here. Loading/retry pattern matches
  // DonorDashboard.svelte: this page's entire point is the patient's own
  // data, so we show a retry state on failure rather than hiding the page.

  let loading = true;
  let loadError = '';
  let patient = null;
  let requests = [];

  function logout() {
    authStore.logout();
    navigate('/');
  }

  async function loadProfile() {
    loading = true;
    loadError = '';
    try {
      const data = await getMyProfile($authStore.token);
      patient = data.patient ?? data;
      requests = data.emergency_requests ?? [];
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

  onMount(loadProfile);
</script>

<RouteGuard role="patient">
  <main class="min-h-screen bg-[#0a0605] text-white px-5 py-32">
    <div class="mx-auto max-w-3xl">
      <div class="flex items-start justify-between gap-6 mb-10 flex-wrap">
        <div>
          <span
            class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
          >
            Patient dashboard
          </span>
          <h1 class="text-3xl sm:text-5xl font-medium tracking-tight">
            {#if patient}
              Welcome back, {patient.name?.split(' ')[0] ?? 'there'}.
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
          <span class="w-4 h-4 rounded-full border-2 border-white/25 border-t-white/70 animate-spin"></span>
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
      {:else if patient}
        <!-- Quick action -->
        <div
          class="rounded-2xl p-6 mb-8 flex items-center justify-between gap-4 flex-wrap"
          style="background: rgba(232,56,79,0.08); border: 1px solid var(--color-vital-border);"
        >
          <div>
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Need blood urgently?</span>
            <p class="text-white/90 mt-1">Submit a new emergency request — matching donors get notified right away.</p>
          </div>
          <button
            on:click={() => navigate('/emergency')}
            class="shrink-0 bg-white text-[#0a0605] rounded-full px-5 py-2.5 font-medium hover:bg-white/85 transition-colors text-sm"
          >
            New emergency request
          </button>
        </div>

        <!-- Profile summary -->
        <div
          class="rounded-2xl p-6 mb-8"
          style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
        >
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block">Profile</span>
          <dl class="grid sm:grid-cols-3 gap-5">
            <div>
              <dt class="text-xs text-white/45 mb-1">Name</dt>
              <dd class="text-white/90">{patient.name}</dd>
            </div>
            <div>
              <dt class="text-xs text-white/45 mb-1">City</dt>
              <dd class="text-white/90">{patient.city}</dd>
            </div>
            <div>
              <dt class="text-xs text-white/45 mb-1">Phone</dt>
              <dd class="text-white/90">{patient.contact_phone}</dd>
            </div>
            {#if patient.address}
              <div>
                <dt class="text-xs text-white/45 mb-1">Address</dt>
                <dd class="text-white/90">{patient.address}</dd>
              </div>
            {/if}
            {#if patient.emergency_contact}
              <div>
                <dt class="text-xs text-white/45 mb-1">Emergency contact</dt>
                <dd class="text-white/90">{patient.emergency_contact}</dd>
              </div>
            {/if}
          </dl>
        </div>

        <!-- Submitted emergency requests -->
        <div>
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block">
            Your emergency requests
          </span>
          {#if requests.length === 0}
            <div
              class="rounded-2xl p-8 text-center text-white/50"
              style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
            >
              No requests submitted from this account yet.
              <a href="/emergency" on:click|preventDefault={() => navigate('/emergency')} class="text-[var(--color-vital)] hover:underline"
                >Submit an emergency request</a
              > to get started.
            </div>
          {:else}
            <ul class="flex flex-col gap-3">
              {#each requests as r (r.id)}
                <li
                  class="rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                  style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
                >
                  <div>
                    <p class="font-medium text-white/90">
                      {r.blood_group} · {r.units_needed} unit{r.units_needed === 1 ? '' : 's'}
                    </p>
                    <p class="text-sm text-white/50">
                      {formatDate(r.created_at)} · {r.city}{r.hospital_name ? ` · ${r.hospital_name}` : ''}
                    </p>
                    {#if r.notified_count !== undefined}
                      <p class="text-xs text-white/40 mt-1">{r.notified_count} donor(s) notified</p>
                    {/if}
                  </div>
                  <span
                    class="font-mono text-xs uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shrink-0"
                    style={STATUS_STYLE[r.status] ?? STATUS_STYLE.open}
                  >
                    {STATUS_LABEL[r.status] ?? r.status}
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
