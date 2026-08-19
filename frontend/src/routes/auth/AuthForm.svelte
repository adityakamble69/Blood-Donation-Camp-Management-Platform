<script>
  import { donorSignup, hospitalSignup, patientSignup, signin } from '../../lib/api/auth.js';
  import { authStore } from '../../lib/stores/authStore.js';
  import { navigate } from '../../lib/stores/router.js';

  export let role; // 'donor' | 'patient' | 'hospital' | 'admin'

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const ROLE_LABEL = { donor: 'Donor', patient: 'Patient', hospital: 'Hospital', admin: 'Admin' };
  const DASHBOARD_BY_ROLE = {
    donor: '/donor/dashboard',
    patient: '/patient/dashboard',
    hospital: '/hospital/dashboard',
    admin: '/admin/dashboard',
  };
  // No public admin signup (Phase6 auth doc, section 1) — admin can only sign in.
  const canSignup = role !== 'admin';

  // Start on the tab requested by the query string (?mode=signup), default signin.
  const initialMode = new URLSearchParams(window.location.search).get('mode');
  let mode = initialMode === 'signup' && canSignup ? 'signup' : 'signin';

  // Shared fields
  let email = '';
  let password = '';

  // Donor signup fields
  let name = '';
  let blood_group = '';
  let phone = '';
  let city = '';
  let latitude = null;
  let longitude = null;
  let locating = false;
  let locationNote = '';

  // Hospital signup fields
  let hospitalName = '';
  let contactPhone = '';
  let address = '';

  // Patient signup fields (Phase 7A)
  let patientName = '';
  let patientPhone = '';
  let patientAddress = '';
  let emergencyContact = '';

  let submitting = false;
  let errorMessage = '';

  function switchMode(next) {
    mode = next;
    errorMessage = '';
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      locationNote = 'Geolocation is not supported on this device \u2014 city alone is fine.';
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
        locationNote = "Couldn't get your location \u2014 city alone is fine.";
        locating = false;
      }
    );
  }

  function validateSignin() {
    if (!email.trim()) return 'Please enter your email.';
    if (!password) return 'Please enter your password.';
    return '';
  }

  function validateDonorSignup() {
    if (!name.trim()) return 'Please enter your name.';
    if (!blood_group) return 'Please select your blood group.';
    if (!phone.trim()) return 'Please enter a phone number.';
    if (!city.trim()) return 'Please enter your city.';
    if (!email.trim()) return 'Please enter your email.';
    if (!password || password.length < 6) return 'Password must be at least 6 characters.';
    return '';
  }

  function validateHospitalSignup() {
    if (!hospitalName.trim()) return 'Please enter the hospital/organization name.';
    if (!contactPhone.trim()) return 'Please enter a contact phone number.';
    if (!city.trim()) return 'Please enter your city.';
    if (!email.trim()) return 'Please enter your email.';
    if (!password || password.length < 6) return 'Password must be at least 6 characters.';
    return '';
  }

  function validatePatientSignup() {
    if (!patientName.trim()) return 'Please enter your name.';
    if (!patientPhone.trim()) return 'Please enter a phone number.';
    if (!city.trim()) return 'Please enter your city.';
    if (!email.trim()) return 'Please enter your email.';
    if (!password || password.length < 6) return 'Password must be at least 6 characters.';
    return '';
  }

  async function handleSubmit() {
    errorMessage = '';

    let clientError = '';
    if (mode === 'signin') clientError = validateSignin();
    else if (role === 'donor') clientError = validateDonorSignup();
    else if (role === 'hospital') clientError = validateHospitalSignup();
    else if (role === 'patient') clientError = validatePatientSignup();

    if (clientError) {
      errorMessage = clientError;
      return;
    }

    submitting = true;
    try {
      let result;

      if (mode === 'signin') {
        result = await signin({ email: email.trim(), password });
      } else if (role === 'donor') {
        const payload = {
          name: name.trim(),
          blood_group,
          phone: phone.trim(),
          city: city.trim(),
          email: email.trim(),
          password,
        };
        if (latitude !== null && longitude !== null) {
          payload.latitude = latitude;
          payload.longitude = longitude;
        }
        result = await donorSignup(payload);
      } else if (role === 'hospital') {
        const payload = {
          name: hospitalName.trim(),
          contact_phone: contactPhone.trim(),
          city: city.trim(),
          email: email.trim(),
          password,
        };
        if (address.trim()) payload.address = address.trim();
        if (latitude !== null && longitude !== null) {
          payload.latitude = latitude;
          payload.longitude = longitude;
        }
        result = await hospitalSignup(payload);
      } else if (role === 'patient') {
        const payload = {
          name: patientName.trim(),
          contact_phone: patientPhone.trim(),
          city: city.trim(),
          email: email.trim(),
          password,
        };
        if (patientAddress.trim()) payload.address = patientAddress.trim();
        if (emergencyContact.trim()) payload.emergency_contact = emergencyContact.trim();
        result = await patientSignup(payload);
      }

      // Signin lets the account's actual role decide where to land — a
      // hospital account signing in from the donor tab still lands correctly.
      const actualRole = result.user.role;
      authStore.login(result.token, result.user);
      navigate(DASHBOARD_BY_ROLE[actualRole] || '/');
    } catch (err) {
      errorMessage = err.message;
    } finally {
      submitting = false;
    }
  }
</script>

<main class="min-h-screen bg-[#0a0605] text-white flex items-center justify-center px-5 py-32">
  <div class="w-full max-w-lg">
    <span
      class="inline-block border-l-2 border-[var(--color-vital)] bg-[var(--color-vital-dim)] backdrop-blur-sm px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] mb-5"
    >
      {ROLE_LABEL[role] ?? 'Account'}
    </span>
    <h1 class="text-3xl sm:text-5xl font-medium tracking-tight mb-3">
      {mode === 'signin' ? 'Welcome back.' : `Create your ${ROLE_LABEL[role]?.toLowerCase()} account.`}
    </h1>

    {#if canSignup}
      <div class="flex gap-2 mb-8 border-b border-white/10">
        <button
          class="px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px {mode === 'signin' ? 'border-[var(--color-vital)] text-white' : 'border-transparent text-white/50'}"
          on:click={() => switchMode('signin')}
        >
          Sign in
        </button>
        <button
          class="px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px {mode === 'signup' ? 'border-[var(--color-vital)] text-white' : 'border-transparent text-white/50'}"
          on:click={() => switchMode('signup')}
        >
          Sign up
        </button>
      </div>
    {:else}
      <p class="text-white/65 mb-10">Admin accounts are created by the team, not through this form.</p>
    {/if}

    <form on:submit|preventDefault={handleSubmit} class="flex flex-col gap-5">
      {#if mode === 'signup' && role === 'donor'}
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
      {/if}

      {#if mode === 'signup' && role === 'hospital'}
        <div>
          <label for="hospitalName" class="block text-sm text-white/65 mb-2">Hospital / organization name</label>
          <input
            id="hospitalName"
            type="text"
            bind:value={hospitalName}
            placeholder="City Care Hospital"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>
        <div>
          <label for="contactPhone" class="block text-sm text-white/65 mb-2">Contact phone</label>
          <input
            id="contactPhone"
            type="tel"
            bind:value={contactPhone}
            placeholder="+91 98765 43210"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>
        <div>
          <label for="address" class="block text-sm text-white/65 mb-2">Address <span class="text-white/40">(optional)</span></label>
          <input
            id="address"
            type="text"
            bind:value={address}
            placeholder="123 MG Road"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>
      {/if}

      {#if mode === 'signup' && role === 'patient'}
        <div>
          <label for="patientName" class="block text-sm text-white/65 mb-2">Full name</label>
          <input
            id="patientName"
            type="text"
            bind:value={patientName}
            placeholder="Your name, or the patient's"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>
        <div>
          <label for="patientPhone" class="block text-sm text-white/65 mb-2">Phone</label>
          <input
            id="patientPhone"
            type="tel"
            bind:value={patientPhone}
            placeholder="+91 98765 43210"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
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
          <label for="patientAddress" class="block text-sm text-white/65 mb-2">Address <span class="text-white/40">(optional)</span></label>
          <input
            id="patientAddress"
            type="text"
            bind:value={patientAddress}
            placeholder="123 MG Road"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>
        <div>
          <label for="emergencyContact" class="block text-sm text-white/65 mb-2">Emergency contact <span class="text-white/40">(optional)</span></label>
          <input
            id="emergencyContact"
            type="text"
            bind:value={emergencyContact}
            placeholder="A relative's name/phone to notify"
            class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
          />
        </div>
      {/if}

      {#if mode === 'signup' && (role === 'donor' || role === 'hospital')}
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
        <div class="flex items-center justify-between flex-wrap gap-2 -mt-2">
          <button
            type="button"
            on:click={useMyLocation}
            disabled={locating}
            class="text-sm text-[var(--color-vital)] hover:text-white transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
            {locating ? 'Locating\u2026' : 'Use my current location (optional)'}
          </button>
          {#if locationNote}
            <span class="text-xs text-white/50">{locationNote}</span>
          {/if}
        </div>
      {/if}

      <div>
        <label for="email" class="block text-sm text-white/65 mb-2">Email</label>
        <input
          id="email"
          type="email"
          bind:value={email}
          placeholder="you@example.com"
          class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
        />
      </div>
      <div>
        <label for="password" class="block text-sm text-white/65 mb-2">Password</label>
        <input
          id="password"
          type="password"
          bind:value={password}
          placeholder={mode === 'signup' ? 'At least 6 characters' : '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022'}
          class="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-[var(--color-vital)] transition-colors"
        />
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
        {#if submitting}
          {mode === 'signin' ? 'Signing in\u2026' : 'Creating account\u2026'}
        {:else}
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        {/if}
      </button>
    </form>
  </div>
</main>