<script>
  import { onMount } from 'svelte';
  import { navigate } from '../lib/stores/router.js';
  import { reveal } from '../lib/actions/reveal.js';
  import { getStats } from '../lib/api/stats.js';
  import { getOpenEmergencyRequests } from '../lib/api/emergency.js';

  // Note (Phase 1): the mockup's scroll-scrubbed canvas video is replaced here
  // with a simple looping autoplay video for reliability/maintainability —
  // same visual layering + gradient overlay, simpler script. See memory.md.

  // Live platform stats (landing page section added post-Phase 4). Starts
  // null so the section doesn't flash "0" before the fetch resolves; if the
  // request fails we just skip the section entirely rather than show
  // broken/misleading numbers.
  let stats = null;
  onMount(async () => {
    try {
      stats = await getStats();
    } catch {
      stats = null;
    }
  });

  // Hero "nearest emergency" widget — was hardcoded ("O- needed in Nashik")
  // before this pass; now picks the real open request nearest the visitor,
  // using their browser location. Starts null so the card just doesn't
  // render until we actually have something real to show (no fake data,
  // no flash of placeholder text).
  let nearestAlert = null; // { blood_group, city, distanceKm } | null

  // Haversine — same formula the backend uses for donor "nearby" search
  // (architecture.md data-flow note), just done client-side here since this
  // is a small, already-fetched (LIMIT 100) open-requests list, not a
  // trusted/persisted search result.
  function distanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function loadNearestAlert() {
    let openRequests;
    try {
      openRequests = await getOpenEmergencyRequests();
    } catch {
      nearestAlert = null;
      return;
    }
    if (!openRequests || openRequests.length === 0) {
      nearestAlert = null;
      return;
    }

    const withCoords = openRequests.filter((r) => r.latitude != null && r.longitude != null);

    if (!navigator.geolocation || withCoords.length === 0) {
      // No geolocation support, or no requests carry coordinates — fall
      // back to the most recent open request, city only, no distance.
      const [latest] = openRequests;
      nearestAlert = { blood_group: latest.blood_group, city: latest.city, distanceKm: null };
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let nearest = null;
        let nearestDist = Infinity;
        for (const r of withCoords) {
          const d = distanceKm(latitude, longitude, Number(r.latitude), Number(r.longitude));
          if (d < nearestDist) {
            nearestDist = d;
            nearest = r;
          }
        }
        nearestAlert = { blood_group: nearest.blood_group, city: nearest.city, distanceKm: nearestDist };
      },
      () => {
        // Permission denied / unavailable — same fallback as above.
        const [latest] = openRequests;
        nearestAlert = { blood_group: latest.blood_group, city: latest.city, distanceKm: null };
      },
      { timeout: 8000 }
    );
  }

  onMount(loadNearestAlert);
</script>

<div class="video-layer fixed inset-0 z-0 bg-[#0a0605] overflow-hidden pointer-events-none">
  <video src="/hero.mp4" autoplay muted loop playsinline preload="auto" class="absolute inset-0 w-full h-full object-cover"></video>
  <div
    class="absolute inset-0"
    style="background: linear-gradient(180deg, rgba(10,6,5,0.55) 0%, rgba(10,6,5,0.25) 35%, rgba(10,6,5,0.55) 100%);"
  ></div>
</div>

<main class="relative z-10 mx-auto px-5 sm:px-8 md:px-12">
  <section class="min-h-screen flex flex-col justify-between gap-12 pt-32 pb-16">
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-7">
      <div class="flex flex-col gap-2">
        <span use:reveal={{ delay: 150 }} class="font-mono text-xs sm:text-base uppercase tracking-[0.15em] text-white/90 [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.5))]">/ DONOR MATCHING</span>
        <span use:reveal={{ delay: 270 }} class="font-mono text-xs sm:text-base uppercase tracking-[0.15em] text-white/90 [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.5))]">/ EMERGENCY ALERTS</span>
        <span use:reveal={{ delay: 390 }} class="font-mono text-xs sm:text-base uppercase tracking-[0.15em] text-white/90 [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.5))]">/ CAMP NETWORK</span>
      </div>
      <p use:reveal={{ delay: 300 }} class="max-w-[320px] sm:text-right text-lg sm:text-2xl leading-relaxed [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.5))]">
        We connect willing donors with patients who need blood right now — matched by group, by distance, by minutes.
      </p>
    </div>

    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-7">
      <div>
        <span
          use:reveal={{ delay: 150 }}
          class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
        >
          {stats ? `${stats.total_donors}+ donors ready` : 'Donors ready'}
        </span>
        <h1 use:reveal={{ delay: 280 }} class="text-[44px] sm:text-6xl md:text-7xl lg:text-8xl font-medium leading-[1.05] tracking-tight">
          Every drop.<br />On time. <span class="text-[var(--color-vital)]">Saved.</span>
        </h1>
      </div>

      {#if nearestAlert}
        <div
          use:reveal={{ delay: 420 }}
          class="rounded-[14px] p-5 flex items-center gap-4 max-w-sm"
          style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); backdrop-filter: blur(10px);"
        >
          <div class="relative w-2.5 h-2.5 rounded-full bg-[var(--color-vital)] shrink-0 animate-pulse"></div>
          <div>
            <p class="font-medium">{nearestAlert.blood_group} needed in {nearestAlert.city}</p>
            <p class="text-white/65 text-sm mb-2">
              {nearestAlert.distanceKm !== null ? `${nearestAlert.distanceKm.toFixed(1)} km away · ` : ''}Critical
            </p>
            <button
              on:click={() => navigate('/donors/register')}
              class="text-sm inline-flex items-center gap-1 text-[var(--color-vital)] hover:text-white transition-colors"
            >
              Respond now
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </div>
        </div>
      {/if}
    </div>
  </section>

  {#if stats}
    <section class="py-14 border-t border-white/10">
      <div use:reveal={{ delay: 100 }} class="mb-8">
        <span
          class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em]"
        >
          Live impact
        </span>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
        {#each [
          { value: stats.total_donors, label: 'Donors registered', delay: 150 },
          { value: stats.total_camps, label: 'Camps organized', delay: 250 },
          { value: stats.total_emergency_requests, label: 'Emergency requests', delay: 350 },
          { value: stats.fulfilled_requests, label: 'Requests fulfilled', delay: 450 },
        ] as stat}
          <div use:reveal={{ delay: stat.delay }}>
            <p class="text-4xl sm:text-5xl font-medium tracking-tight text-[var(--color-vital)]">{stat.value}</p>
            <p class="text-white/65 mt-1 text-sm sm:text-base">{stat.label}</p>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <section class="flex flex-col gap-12 pt-16 pb-16">
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-7">
      <span
        use:reveal={{ delay: 120 }}
        class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em]"
      >
        Match on demand
      </span>
      <p use:reveal={{ delay: 220 }} class="max-w-[320px] sm:text-right text-lg sm:text-2xl leading-relaxed">
        Our system doesn't just list donors — it verifies, ranks by distance, and alerts the right people the moment it matters.
      </p>
    </div>

    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-10">
      <div class="max-w-xl">
        <h2 use:reveal={{ delay: 180 }} class="text-4xl sm:text-6xl font-medium leading-[1.05] tracking-tight mb-6">
          Match blood.<br />Save lives.
        </h2>
        <p use:reveal={{ delay: 320 }} class="text-white/65 text-lg leading-relaxed mb-8">
          From donor registration to an emergency alert reaching the closest matching donor, lifeline turns urgency into action — quietly, precisely, at speed.
        </p>
        <div use:reveal={{ delay: 420 }} class="flex flex-wrap gap-4">
          <button
            on:click={() => navigate('/donors/search')}
            class="bg-white text-[#0a0605] rounded-full px-6 py-3 font-medium hover:bg-white/85 transition-colors inline-flex items-center gap-1"
          >
            Find donors
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6" /></svg>
          </button>
          <button
            on:click={() => navigate('/donors/register')}
            class="rounded-full px-6 py-3 font-medium border transition-colors"
            style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
          >
            Register now
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-6 max-w-md">
        {#each [
          { idx: '01', title: 'Real-time matching', body: 'Finds nearby donors of the right blood group the moment a request goes out.', delay: 300 },
          { idx: '02', title: 'Verified donors', body: "Every donor's group and last donation date is confirmed before they're listed.", delay: 410 },
          { idx: '03', title: 'Camp scheduling', body: 'Hospitals and NGOs plan camps and register attendees in one place.', delay: 520 },
        ] as panel}
          <div use:reveal={{ delay: panel.delay }} class="flex gap-4 group">
            <div class="font-mono text-sm tracking-[0.14em] text-white/50 pt-0.5 shrink-0">{panel.idx}</div>
            <div>
              <div class="flex items-center gap-1.5 font-medium text-lg">
                {panel.title}
                <svg class="text-white/35 group-hover:text-white group-hover:translate-x-0.5 transition-all" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6" /></svg>
              </div>
              <p class="text-white/65 mt-1.5 leading-relaxed">{panel.body}</p>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <div class="border-t border-white/10 py-6 flex flex-wrap justify-between gap-2 text-white/50 text-sm">
      <span>lifeline © 2026</span>
      <span class="font-mono">MADE FOR EMERGENCIES</span>
    </div>
  </section>
</main>