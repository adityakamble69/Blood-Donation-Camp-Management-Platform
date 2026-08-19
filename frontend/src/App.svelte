<script>
  import { currentPath } from './lib/stores/router.js';
  import Navbar from './lib/components/Navbar.svelte';
  import Landing from './routes/Landing.svelte';
  import DonorRegister from './routes/donors/register/DonorRegister.svelte';
  import DonorSearch from './routes/donors/search/DonorSearch.svelte';
  import CampList from './routes/camps/CampList.svelte';
  import CampDetail from './routes/camps/CampDetail.svelte';
  import EmergencyRequest from './routes/emergency/EmergencyRequest.svelte';
  import Login from './routes/auth/Login.svelte';
  import AuthForm from './routes/auth/AuthForm.svelte';
  import DonorDashboard from './routes/donor/DonorDashboard.svelte';
  import PatientDashboard from './routes/patient/PatientDashboard.svelte';
  import HospitalDashboard from './routes/hospital/HospitalDashboard.svelte';
  import CreateCamp from './routes/hospital/CreateCamp.svelte';
  import AdminDashboard from './routes/admin/AdminDashboard.svelte';
  import Contact from './routes/Contact.svelte';

  // Phase 3: donor search route added. Detail route matches /camps/<numeric id>
  // and pulls the id out of the path — still no router dependency, per
  // router.js's "keep it minimal" note.
  // Phase 4: emergency request route added.
  $: campDetailMatch = $currentPath.match(/^\/camps\/(\d+)$/);
  // Phase 6b: /login/:role matches donor, patient, hospital, or admin only.
  $: authFormMatch = $currentPath.match(/^\/login\/(donor|patient|hospital|admin)(?:\?.*)?$/);
</script>

<Navbar />

{#if $currentPath === '/donors/register'}
  <DonorRegister />
{:else if $currentPath === '/donors/search'}
  <DonorSearch />
{:else if $currentPath === '/camps'}
  <CampList />
{:else if campDetailMatch}
  <CampDetail campId={Number(campDetailMatch[1])} />
{:else if $currentPath === '/emergency'}
  <EmergencyRequest />
{:else if $currentPath === '/login'}
  <Login />
{:else if authFormMatch}
  {#key $currentPath}
    <AuthForm role={authFormMatch[1]} />
  {/key}
{:else if $currentPath === '/donor/dashboard'}
  <DonorDashboard />
{:else if $currentPath === '/patient/dashboard'}
  <PatientDashboard />
{:else if $currentPath === '/hospital/dashboard'}
  <HospitalDashboard />
{:else if $currentPath === '/hospital/camps/new'}
  <CreateCamp />
{:else if $currentPath === '/admin/dashboard'}
  <AdminDashboard />
{:else if $currentPath === '/contact'}
  <Contact />
{:else}
  <Landing />
{/if}