<script>
  import { registerDonor } from '../../../lib/api/donors.js';
  import { navigate } from '../../../lib/stores/router.js';

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  let name = '';
  let blood_group = '';
  let phone = '';
  let email = '';
  let city = '';
  let latitude = null;
  let longitude = null;

  let submitting = false;
  let errorMessage = '';
  let registeredDonor = null; // set on success -> shows confirmation screen
  let locating = false;
  let locationNote = '';

  // Frontend validation (UX only — rules.md: backend is the real gate).
  function validate() {
    if (!name.trim()) return 'Please enter your name.';
    if (!blood_group) return 'Please select your blood group.';
    if (!phone.trim()) return 'Please enter a phone number.';
    if (!city.trim()) return 'Please enter your city.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'That email looks invalid.';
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
        blood_group,
        phone: phone.trim(),
        city: city.trim(),
      };
      if (email.trim()) payload.email = email.trim();
      if (latitude !== null && longitude !== null) {
        payload.latitude = latitude;
        payload.longitude = longitude;
      }

      registeredDonor = await registerDonor(payload);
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
        locationNote = `Location captured (${latitude}, ${longitude}).`;
        locating = false;
      },
      () => {
        locationNote = "Couldn't get your location — city alone is fine.";
        locating = false;
      }
    );
  }

  function registerAnother() {
    registeredDonor = null;
    name = '';
    blood_group = '';
    phone = '';
    email = '';
    city = '';
    latitude = null;
    longitude = null;
    locationNote = '';
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white flex items-center justify-center px-5 py-32">
  <div class="w-full max-w-lg">
    {#if registeredDonor}
      <div class="text-center">
        <div
          class="inline-flex items-center justify-center w-14 h-14 rounded-full mb-6"
          style="background: rgba(45,106,79,0.15); border: 1px solid rgba(45,106,79,0.4);"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D6A4F" stroke-width="2">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 class="text-3xl sm:text-4xl font-medium tracking-tight mb-3">You're registered, {registeredDonor.name.split(' ')[0]}.</h1>
        <p class="text-white/65 mb-8">
          Thank you for signing up as a donor. We'll reach out when a
          <span class="font-mono text-[var(--color-vital)]">{registeredDonor.blood_group}</span>
          match comes up near {registeredDonor.city}.
        </p>
        <div class="flex flex-wrap gap-4 justify-center">
          <button
            on:click={registerAnother}
            class="bg-white text-[#0a0605] rounded-full px-6 py-3 font-medium hover:bg-white/85 transition-colors"
          >
            Register another donor
          </button>
          <button
            on:click={() => navigate('/')}
            class="rounded-full px-6 py-3 font-medium border transition-colors"
            style="background: rgba(232,56,79,0.1); border-color: var(--color-vital-border);"
          >
            Back to home
          </button>
        </div>
      </div>
    {:else}
      <span
        class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
      >
        Donor registration
      </span>
      <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">Register as a donor.</h1>
      <p class="text-white/65 mb-10">Takes under a minute. Your details are only used to match you with nearby requests.</p>

      <form on:submit|preventDefault={handleSubmit} class="flex flex-col gap-5">
        <div>
          <label for="name" class="block text-sm text-white/65 mb-2">Full name</label>
          <input
            id="name"
            type="text"
            bind:value={name}
            placeholder="Rahul Sharma"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>

        <div>
          <label for="blood_group" class="block text-sm text-white/65 mb-2">Blood group</label>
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

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="phone" class="block text-sm text-white/65 mb-2">Phone</label>
            <input
              id="phone"
              type="tel"
              bind:value={phone}
              placeholder="+91 98765 43210"
              class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
            />
          </div>
          <div>
            <label for="email" class="block text-sm text-white/65 mb-2">Email <span class="text-white/40">(optional)</span></label>
            <input
              id="email"
              type="email"
              bind:value={email}
              placeholder="you@example.com"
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
            {locating ? 'Locating…' : 'Use my current location (optional)'}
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
          class="mt-2 bg-white text-[#0a0605] rounded-full px-6 py-3.5 font-medium hover:bg-white/85 transition-colors disabled:opacity-50"
        >
          {submitting ? 'Registering…' : 'Register as donor'}
        </button>
      </form>
    {/if}
  </div>
</main>
