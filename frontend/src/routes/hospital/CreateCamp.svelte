<script>
  import { onMount } from 'svelte';
  import RouteGuard from '../../lib/components/RouteGuard.svelte';
  import { createCamp } from '../../lib/api/camps.js';
  import { fetchMe } from '../../lib/api/auth.js';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';

  let name = '';
  let organizer_name = '';
  let organizer_contact = '';
  let city = '';
  let address = '';
  let camp_date = '';
  let start_time = '';
  let end_time = '';
  let description = '';
  let latitude = null;
  let longitude = null;

  let submitting = false;
  let errorMessage = '';
  let createdCamp = null;
  let locating = false;
  let locationNote = '';

  // Prefill organizer fields from the signed-in hospital's profile, same
  // pattern as EmergencyRequest.svelte's hospital prefill.
  onMount(async () => {
    if ($authStore.user?.role === 'hospital' && $authStore.token) {
      try {
        const { profile } = await fetchMe($authStore.token);
        if (profile) {
          organizer_name = profile.name ?? '';
          organizer_contact = profile.contact_phone ?? '';
          city = profile.city ?? '';
        }
      } catch {
        // Prefill is a convenience — fail quietly.
      }
    }
  });

  function validate() {
    if (!name.trim()) return 'Please enter a camp name.';
    if (!organizer_name.trim()) return 'Please enter the organizer name.';
    if (!organizer_contact.trim()) return 'Please enter an organizer contact number.';
    if (!city.trim()) return 'Please enter the city.';
    if (!camp_date) return 'Please pick a camp date.';
    return '';
  }

  async function handleSubmit() {
    errorMessage = '';
    const clientError = validate();
    if (clientError) {
      errorMessage = clientError;
      return;
    }

    submitting = true;
    try {
      const payload = {
        name: name.trim(),
        organizer_name: organizer_name.trim(),
        organizer_contact: organizer_contact.trim(),
        city: city.trim(),
        camp_date,
      };
      if (address.trim()) payload.address = address.trim();
      if (start_time) payload.start_time = start_time;
      if (end_time) payload.end_time = end_time;
      if (description.trim()) payload.description = description.trim();
      if (latitude !== null && longitude !== null) {
        payload.latitude = latitude;
        payload.longitude = longitude;
      }

      createdCamp = await createCamp(payload, $authStore.token);
    } catch (err) {
      errorMessage = err.message;
    } finally {
      submitting = false;
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      locationNote = 'Geolocation not supported — city alone is fine.';
      return;
    }
    locating = true;
    locationNote = '';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        latitude = Number(pos.coords.latitude.toFixed(6));
        longitude = Number(pos.coords.longitude.toFixed(6));
        locationNote = `Location captured (${latitude}, ${longitude}).`;
        locating = false;
      },
      () => {
        locationNote = "Couldn't get your location — city alone is fine.";
        locating = false;
      }
    );
  }
</script>

<RouteGuard role="hospital">
  <main class="min-h-screen bg-[#0a0605] text-white flex items-center justify-center px-5 py-32">
    <div class="w-full max-w-lg">
      {#if createdCamp}
        <div class="text-center">
          <div
            class="inline-flex items-center justify-center w-14 h-14 rounded-full mb-6"
            style="background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4);"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D6A4F" stroke-width="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h1 class="text-3xl sm:text-4xl font-medium tracking-tight mb-3">Camp created.</h1>
          <p class="text-white/65 mb-8">
            <span class="font-medium text-white/90">{createdCamp.name}</span> is now listed in {createdCamp.city}.
          </p>
          <div class="flex flex-wrap gap-4 justify-center">
            <button
              on:click={() => navigate('/hospital/dashboard')}
              class="bg-white text-[#0a0605] rounded-full px-6 py-3 font-medium hover:bg-white/85 transition-colors"
            >
              Back to dashboard
            </button>
            <button
              on:click={() => navigate(`/camps/${createdCamp.id}`)}
              class="rounded-full px-6 py-3 font-medium border transition-colors"
              style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
            >
              View camp
            </button>
          </div>
        </div>
      {:else}
        <span
          class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
        >
          Create camp
        </span>
        <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Organize a donation camp.</h1>
        <p class="text-white/65 mb-10">This camp will be attributed to your hospital account.</p>

        <form on:submit|preventDefault={handleSubmit} class="flex flex-col gap-5">
          <div>
            <label for="name" class="block text-sm text-white/65 mb-2">Camp name</label>
            <input
              id="name" type="text" bind:value={name}
              placeholder="City Hospital Blood Drive"
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="organizer_name" class="block text-sm text-white/65 mb-2">Organizer name</label>
              <input
                id="organizer_name" type="text" bind:value={organizer_name}
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
            <div>
              <label for="organizer_contact" class="block text-sm text-white/65 mb-2">Organizer contact</label>
              <input
                id="organizer_contact" type="tel" bind:value={organizer_contact}
                placeholder="+91 98765 43210"
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="city" class="block text-sm text-white/65 mb-2">City</label>
              <input
                id="city" type="text" bind:value={city}
                placeholder="Nashik"
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
            <div>
              <label for="address" class="block text-sm text-white/65 mb-2">Address <span class="text-white/40">(optional)</span></label>
              <input
                id="address" type="text" bind:value={address}
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label for="camp_date" class="block text-sm text-white/65 mb-2">Date</label>
              <input
                id="camp_date" type="date" bind:value={camp_date}
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
            <div>
              <label for="start_time" class="block text-sm text-white/65 mb-2">Start <span class="text-white/40">(optional)</span></label>
              <input
                id="start_time" type="time" bind:value={start_time}
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
            <div>
              <label for="end_time" class="block text-sm text-white/65 mb-2">End <span class="text-white/40">(optional)</span></label>
              <input
                id="end_time" type="time" bind:value={end_time}
                class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
              />
            </div>
          </div>

          <div>
            <label for="description" class="block text-sm text-white/65 mb-2">Description <span class="text-white/40">(optional)</span></label>
            <textarea
              id="description" bind:value={description} rows="3"
              placeholder="Anything donors should know before showing up"
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors resize-none"
            ></textarea>
          </div>

          <div class="flex items-center justify-between flex-wrap gap-2">
            <button
              type="button" on:click={useMyLocation} disabled={locating}
              class="text-sm text-[var(--color-vital)] hover:text-white transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
              {locating ? 'Locating…' : 'Use current location'}
            </button>
            {#if locationNote}<span class="text-xs text-white/50">{locationNote}</span>{/if}
          </div>

          {#if errorMessage}
            <p class="text-sm px-4 py-3 rounded-lg" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
              {errorMessage}
            </p>
          {/if}

          <button
            type="submit" disabled={submitting}
            class="mt-2 bg-[var(--color-vital)] text-white rounded-full px-6 py-3.5 font-medium hover:brightness-110 transition-all disabled:opacity-50"
          >
            {submitting ? 'Creating camp…' : 'Create camp'}
          </button>
        </form>
      {/if}
    </div>
  </main>
</RouteGuard>