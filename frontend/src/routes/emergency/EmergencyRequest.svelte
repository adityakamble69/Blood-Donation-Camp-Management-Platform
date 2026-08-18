<script>
  import { onMount } from 'svelte';
  import { createEmergencyRequest } from '../../lib/api/emergency.js';
  import { fetchMe } from '../../lib/api/auth.js';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  let patient_name = '';
  let contact_phone = '';
  let blood_group = '';
  let units_needed = 1;
  let hospital_name = '';
  let city = '';
  let notes = '';
  let latitude = null;
  let longitude = null;

  let submitting = false;
  let errorMessage = '';
  let submittedRequest = null; // set on success -> shows confirmation screen
  let locating = false;
  let locationNote = '';

  // Phase 6d: the hospital dashboard's "Submit an emergency request" shortcut
  // lands here. If a hospital is signed in, prefill hospital_name/contact/city
  // from their profile so they don't retype it, and the submission stays
  // attributed to them on the backend (optionalAuth reads the token).
  onMount(async () => {
    if ($authStore.user?.role === 'hospital' && $authStore.token) {
      try {
        const { profile } = await fetchMe($authStore.token);
        if (profile) {
          hospital_name = profile.name ?? '';
          contact_phone = profile.contact_phone ?? '';
          city = profile.city ?? '';
        }
      } catch {
        // Prefill is a convenience, not required — fail quietly and leave the form blank.
      }
    }
  });

  // Frontend validation (UX only — rules.md: backend is the real gate).
  function validate() {
    if (!patient_name.trim()) return "Please enter the patient's name.";
    if (!contact_phone.trim()) return 'Please enter a contact phone number.';
    if (!blood_group) return 'Please select the blood group needed.';
    if (!city.trim()) return 'Please enter the city.';
    if (!units_needed || Number(units_needed) < 1) return 'Units needed must be at least 1.';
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
        patient_name: patient_name.trim(),
        contact_phone: contact_phone.trim(),
        blood_group,
        units_needed: Number(units_needed),
        city: city.trim(),
      };
      if (hospital_name.trim()) payload.hospital_name = hospital_name.trim();
      if (notes.trim()) payload.notes = notes.trim();
      if (latitude !== null && longitude !== null) {
        payload.latitude = latitude;
        payload.longitude = longitude;
      }

      const token = $authStore.user?.role === 'hospital' ? $authStore.token : undefined;
      submittedRequest = await createEmergencyRequest(payload, token);
    } catch (err) {
      errorMessage = err.message;
    } finally {
      submitting = false;
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      locationNote = 'Geolocation is not supported on this device — city alone is fine.';
      return;
    }
    locating = true;
    locationNote = '';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        latitude = Number(pos.coords.latitude.toFixed(6));
        longitude = Number(pos.coords.longitude.toFixed(6));
        locationNote = `Location captured (${latitude}, ${longitude}) — helps us find donors closer to you.`;
        locating = false;
      },
      () => {
        locationNote = "Couldn't get your location — city alone is fine.";
        locating = false;
      }
    );
  }

  function requestAnother() {
    submittedRequest = null;
    patient_name = '';
    contact_phone = '';
    blood_group = '';
    units_needed = 1;
    hospital_name = '';
    city = '';
    notes = '';
    latitude = null;
    longitude = null;
    locationNote = '';
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white flex items-center justify-center px-5 py-32">
  <div class="w-full max-w-lg">
    {#if submittedRequest}
      <div class="text-center">
        <div
          class="inline-flex items-center justify-center w-14 h-14 rounded-full mb-6"
          style="background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4);"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D6A4F" stroke-width="2">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 class="text-3xl sm:text-4xl font-medium tracking-tight mb-3">Request sent.</h1>
        <p class="text-white/65 mb-2">
          Looking for <span class="font-mono text-[var(--color-vital)]">{submittedRequest.blood_group}</span>
          donors near {submittedRequest.city}.
        </p>
        <p class="text-white/65 mb-8">
          {#if submittedRequest.notified_count > 0}
            {submittedRequest.notified_count} matching donor{submittedRequest.notified_count === 1 ? '' : 's'} notified so far.
          {:else}
            No matching donors found nearby yet — the request stays open, and we'll keep trying to match it.
          {/if}
        </p>
        <div class="flex flex-wrap gap-4 justify-center">
          <button
            on:click={requestAnother}
            class="bg-white text-[#0a0605] rounded-full px-6 py-3 font-medium hover:bg-white/85 transition-colors"
          >
            Submit another request
          </button>
          <button
            on:click={() =>
              navigate($authStore.user?.role === 'hospital' ? '/hospital/dashboard' : '/')}
            class="rounded-full px-6 py-3 font-medium border transition-colors"
            style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
          >
            {$authStore.user?.role === 'hospital' ? 'Back to dashboard' : 'Back to home'}
          </button>
        </div>
      </div>
    {:else}
      <span
        class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
      >
        Emergency request
      </span>
      <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Need blood urgently?</h1>
      <p class="text-white/65 mb-10">
        We'll immediately try to reach nearby donors of the matching blood group. Fill in as much detail as you can.
      </p>

      <form on:submit|preventDefault={handleSubmit} class="flex flex-col gap-5">
        <div>
          <label for="patient_name" class="block text-sm text-white/65 mb-2">Patient name</label>
          <input
            id="patient_name"
            type="text"
            bind:value={patient_name}
            placeholder="Patient's full name"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="blood_group" class="block text-sm text-white/65 mb-2">Blood group needed</label>
            <select
              id="blood_group"
              bind:value={blood_group}
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors font-mono"
            >
              <option value="" class="bg-[#0a0605]">Select blood group</option>
              {#each BLOOD_GROUPS as bg}
                <option value={bg} class="bg-[#0a0605]">{bg}</option>
              {/each}
            </select>
          </div>
          <div>
            <label for="units_needed" class="block text-sm text-white/65 mb-2">Units needed</label>
            <input
              id="units_needed"
              type="number"
              min="1"
              max="50"
              bind:value={units_needed}
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="contact_phone" class="block text-sm text-white/65 mb-2">Contact phone</label>
            <input
              id="contact_phone"
              type="tel"
              bind:value={contact_phone}
              placeholder="+91 98765 43210"
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
            />
          </div>
          <div>
            <label for="hospital_name" class="block text-sm text-white/65 mb-2">Hospital <span class="text-white/40">(optional)</span></label>
            <input
              id="hospital_name"
              type="text"
              bind:value={hospital_name}
              placeholder="City Hospital"
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
            />
          </div>
        </div>

        <div>
          <label for="city" class="block text-sm text-white/65 mb-2">City</label>
          <input
            id="city"
            type="text"
            bind:value={city}
            placeholder="Nashik"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>

        <div>
          <label for="notes" class="block text-sm text-white/65 mb-2">Notes <span class="text-white/40">(optional)</span></label>
          <textarea
            id="notes"
            bind:value={notes}
            rows="3"
            placeholder="Anything else donors or the hospital should know"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors resize-none"
          ></textarea>
        </div>

        <div class="flex items-center justify-between flex-wrap gap-2">
          <button
            type="button"
            on:click={useMyLocation}
            disabled={locating}
            class="text-sm text-[var(--color-vital)] hover:text-white transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
            {locating ? 'Locating…' : 'Use current location (finds closer donors)'}
          </button>
          {#if locationNote}
            <span class="text-xs text-white/50">{locationNote}</span>
          {/if}
        </div>

        {#if errorMessage}
          <p class="text-sm px-4 py-3 rounded-lg" style="background: rgba(232,56,79,0.12); border: 1px solid var(--color-vital-border); color: #ffd7dc;">
            {errorMessage}
          </p>
        {/if}

        <button
          type="submit"
          disabled={submitting}
          class="mt-2 bg-[var(--color-vital)] text-white rounded-full px-6 py-3.5 font-medium hover:brightness-110 transition-all disabled:opacity-50"
        >
          {submitting ? 'Sending request…' : 'Send emergency request'}
        </button>
      </form>
    {/if}
  </div>
</main>