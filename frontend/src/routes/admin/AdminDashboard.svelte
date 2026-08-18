<script>
  import { onMount } from 'svelte';
  import RouteGuard from '../../lib/components/RouteGuard.svelte';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';
  import {
    getAdminStats,
    getDonors,
    setDonorAvailability,
    getHospitals,
    setHospitalVerified,
  } from '../../lib/api/admin.js';

  // Phase 6e: real admin dashboard. Backend contract:
  //   GET /api/admin/stats               -> platform counts (same shape as public GET /api/stats)
  //   GET /api/admin/donors              -> all donors (unfiltered, unlike Phase 3 search)
  //   PATCH /api/admin/donors/:id        -> { is_available } toggle
  //   GET /api/admin/hospitals           -> all hospitals + their account email
  //   PATCH /api/admin/hospitals/:id/verify -> { is_verified } toggle
  // Loading/error/toggle patterns match Donor/HospitalDashboard.svelte.
  //
  // Responsiveness fix: header "Sign out" button now goes full-width on
  // mobile so it can't get clipped alongside the heading on narrow screens.

  let loading = true;
  let loadError = '';
  let stats = null;
  let donors = [];
  let hospitals = [];

  let togglingDonorId = null;
  let togglingHospitalId = null;
  let toggleError = '';

  function logout() {
    authStore.logout();
    navigate('/');
  }

  async function loadDashboard() {
    loading = true;
    loadError = '';
    try {
      const token = $authStore.token;
      const [statsData, donorsData, hospitalsData] = await Promise.all([
        getAdminStats(token),
        getDonors(token),
        getHospitals(token),
      ]);
      stats = statsData;
      donors = donorsData;
      hospitals = hospitalsData;
    } catch (err) {
      loadError = err.message;
    } finally {
      loading = false;
    }
  }

  async function toggleDonor(donor) {
    if (togglingDonorId) return;
    const next = !donor.is_available;
    togglingDonorId = donor.id;
    toggleError = '';
    // optimistic
    donors = donors.map((d) => (d.id === donor.id ? { ...d, is_available: next } : d));
    try {
      await setDonorAvailability(donor.id, next, $authStore.token);
    } catch (err) {
      // revert on failure
      donors = donors.map((d) => (d.id === donor.id ? { ...d, is_available: donor.is_available } : d));
      toggleError = err.message;
    } finally {
      togglingDonorId = null;
    }
  }

  async function toggleHospital(hospital) {
    if (togglingHospitalId) return;
    const next = !hospital.is_verified;
    togglingHospitalId = hospital.id;
    toggleError = '';
    hospitals = hospitals.map((h) => (h.id === hospital.id ? { ...h, is_verified: next } : h));
    try {
      await setHospitalVerified(hospital.id, next, $authStore.token);
    } catch (err) {
      hospitals = hospitals.map((h) => (h.id === hospital.id ? { ...h, is_verified: hospital.is_verified } : h));
      toggleError = err.message;
    } finally {
      togglingHospitalId = null;
    }
  }

  function formatDate(value) {
    if (!value) return '—';
    try {
      return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return value;
    }
  }

  onMount(loadDashboard);
</script>

<RouteGuard role="admin">
  <main class="min-h-screen bg-[#0a0605] text-white px-5 py-32">
    <div class="mx-auto max-w-5xl">
      <div class="flex items-start justify-between gap-6 mb-10 flex-wrap">
        <div>
          <span
            class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
          >
            Admin dashboard
          </span>
          <h1 class="text-3xl sm:text-5xl font-medium tracking-tight">
            Signed in as {$authStore.user?.email}
          </h1>
        </div>
        <button
          on:click={logout}
          class="w-full sm:w-auto shrink-0 rounded-full px-5 py-2.5 font-medium border transition-colors text-sm"
          style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
        >
          Sign out
        </button>
      </div>

      {#if loading}
        <div class="flex items-center gap-3 text-white/60 py-16">
          <span class="w-4 h-4 rounded-full border-2 border-white/25 border-t-white/70 animate-spin"></span>
          Loading platform data…
        </div>
      {:else if loadError}
        <div
          class="rounded-2xl px-6 py-8 text-center"
          style="background: rgba(232,56,79,0.06); border: 1px solid var(--color-vital-border);"
        >
          <p class="text-white/80 mb-4">Couldn't load the dashboard — {loadError}</p>
          <button
            on:click={loadDashboard}
            class="bg-white text-[#0a0605] rounded-full px-5 py-2.5 font-medium hover:bg-white/85 transition-colors text-sm"
          >
            Try again
          </button>
        </div>
      {:else}
        {#if toggleError}
          <p class="text-sm mb-6 px-4 py-3 rounded-lg" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
            {toggleError}
          </p>
        {/if}

        <!-- Platform stats -->
        <div class="grid sm:grid-cols-4 gap-5 mb-12">
          <div class="rounded-2xl p-6" style="background: rgba(232,56,79,0.08); border: 1px solid var(--color-vital-border);">
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Donors</span>
            <p class="text-3xl font-medium tracking-tight mt-3">{stats?.total_donors ?? 0}</p>
          </div>
          <div class="rounded-2xl p-6" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);">
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Camps</span>
            <p class="text-3xl font-medium tracking-tight mt-3">{stats?.total_camps ?? 0}</p>
          </div>
          <div class="rounded-2xl p-6" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);">
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Emergency requests</span>
            <p class="text-3xl font-medium tracking-tight mt-3">{stats?.total_emergency_requests ?? 0}</p>
          </div>
          <div class="rounded-2xl p-6" style="background: rgba(45,106,79,0.1); border: 1px solid rgba(45,106,79,0.35);">
            <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60">Fulfilled</span>
            <p class="text-3xl font-medium tracking-tight mt-3" style="color: #7fd9ac;">{stats?.fulfilled_requests ?? 0}</p>
          </div>
        </div>

        <!-- Hospitals -->
        <div class="mb-12">
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block">
            Hospitals ({hospitals.length})
          </span>
          {#if hospitals.length === 0}
            <div class="rounded-2xl p-8 text-center text-white/50" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);">
              No hospital accounts yet.
            </div>
          {:else}
            <ul class="flex flex-col gap-3">
              {#each hospitals as hospital (hospital.id)}
                <li
                  class="rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                  style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
                >
                  <div>
                    <p class="font-medium text-white/90">{hospital.name}</p>
                    <p class="text-sm text-white/50">
                      {hospital.email} · {hospital.city} · {hospital.contact_phone} · joined {formatDate(hospital.created_at)}
                    </p>
                  </div>
                  <button
                    on:click={() => toggleHospital(hospital)}
                    disabled={togglingHospitalId === hospital.id}
                    class="shrink-0 rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] transition-colors disabled:opacity-60"
                    style={hospital.is_verified
                      ? 'background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4); color: #7fd9ac;'
                      : 'background: var(--color-vital-dim); border: 1px solid var(--color-vital-border); color: var(--color-vital);'}
                  >
                    {#if togglingHospitalId === hospital.id}
                      Updating…
                    {:else if hospital.is_verified}
                      Verified · click to unverify
                    {:else}
                      Unverified · click to verify
                    {/if}
                  </button>
                </li>
              {/each}
            </ul>
          {/if}
        </div>

        <!-- Donors -->
        <div>
          <span class="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4 block">
            Donors ({donors.length})
          </span>
          {#if donors.length === 0}
            <div class="rounded-2xl p-8 text-center text-white/50" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);">
              No donors registered yet.
            </div>
          {:else}
            <ul class="flex flex-col gap-3">
              {#each donors as donor (donor.id)}
                <li
                  class="rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                  style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);"
                >
                  <div>
                    <p class="font-medium text-white/90">
                      <span class="font-mono text-[var(--color-vital)]">{donor.blood_group}</span>
                      · {donor.name}
                    </p>
                    <p class="text-sm text-white/50">
                      {donor.phone} · {donor.city}{donor.email ? ` · ${donor.email}` : ''}
                    </p>
                  </div>
                  <button
                    on:click={() => toggleDonor(donor)}
                    disabled={togglingDonorId === donor.id}
                    class="shrink-0 rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] transition-colors disabled:opacity-60"
                    style={donor.is_available
                      ? 'background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4); color: #7fd9ac;'
                      : 'background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.15); color: rgba(255,255,255,0.5);'}
                  >
                    {#if togglingDonorId === donor.id}
                      Updating…
                    {:else if donor.is_available}
                      Available · click to deactivate
                    {:else}
                      Unavailable · click to activate
                    {/if}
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