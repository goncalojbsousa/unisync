<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { authClient } from "$lib/auth/client";
  import { logoutSession } from "$lib/auth/service";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import AddUnitModal from "$lib/components/onboarding/AddUnitModal.svelte";
  import PersonalInfoCard from "$lib/components/profile/PersonalInfoCard.svelte";
  import ProfileUnitsCard from "$lib/components/profile/ProfileUnitsCard.svelte";
  import { buildSemesterWeeks, type DashboardAssessment } from "$lib/dashboard/data";
  import { createAssessmentApi, fetchAssessments } from "$lib/dashboard/service";
  import { formatCourseHeader, type SelectedUnit } from "$lib/onboarding/catalog";
  import { saveMyEnrollments } from "$lib/onboarding/service";
  import {
    DEFAULT_ONBOARDING_STATE,
    loadOnboardingState,
    saveOnboardingDraft,
  } from "$lib/onboarding/storage";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let isAddUnitOpen = $state(false);
  let isAddAssessmentOpen = $state(false);
  let isLoggingOut = $state(false);

  onMount(async () => {
    profile = loadOnboardingState();
    try {
      assessments = await fetchAssessments();
    } catch (err) {
      console.error("[perfil] Erro ao carregar avaliações:", err);
    }
  });

  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const unitsCount = $derived(profile.units.length);
  const existingUnitIds = $derived(profile.units.map((unit) => unit.unitId));
  const personalWeeks = $derived(buildSemesterWeeks(assessments));

  function handleSavePersonalInfo(data: {
    userName: string;
    studentNumber: string;
    email: string;
    courseId: string;
    curricularYear: number;
  }) {
    profile = saveOnboardingDraft(data);
    // O email não se altera aqui; os restantes campos ficam guardados na conta
    void authClient
      .updateUser({
        name: data.userName,
        studentNumber: data.studentNumber,
        courseId: data.courseId,
        curricularYear: data.curricularYear,
      } as Parameters<typeof authClient.updateUser>[0])
      .catch((err) => console.error("[perfil] Erro ao guardar dados pessoais:", err));
  }

  function handleToggleWorkingStudent(checked: boolean) {
    profile = saveOnboardingDraft({ isWorkingStudent: checked });
    void authClient
      .updateUser({ isWorkingStudent: checked } as Parameters<typeof authClient.updateUser>[0])
      .catch((err) => console.error("[perfil] Erro ao guardar estatuto:", err));
  }

  /** Guarda as UCs no perfil local e no servidor, e recarrega as avaliações dessas UCs. */
  async function updateUnits(nextUnits: SelectedUnit[]) {
    profile = saveOnboardingDraft({ units: nextUnits });
    try {
      await saveMyEnrollments(nextUnits);
      assessments = await fetchAssessments();
    } catch (err) {
      console.error("[perfil] Erro ao guardar as UCs:", err);
    }
  }

  function handleChangeUnitClass(unitId: string, className: string) {
    void updateUnits(
      profile.units.map((unit) => (unit.unitId === unitId ? { ...unit, className } : unit))
    );
  }

  function handleRemoveUnit(unitId: string) {
    void updateUnits(profile.units.filter((unit) => unit.unitId !== unitId));
  }

  function handleAddUnits(newUnits: SelectedUnit[]) {
    if (newUnits.length === 0) return;
    const existing = new Set(profile.units.map((unit) => unit.unitId));
    void updateUnits([...profile.units, ...newUnits.filter((unit) => !existing.has(unit.unitId))]);
  }

  async function handleAddAssessment(assessment: DashboardAssessment) {
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
    } catch (err) {
      console.error("[perfil] Erro ao criar avaliação:", err);
    }
  }

  async function handleLogout() {
    isLoggingOut = true;
    await logoutSession();
    isLoggingOut = false;
    await goto("/login", { replaceState: true });
  }
</script>

<svelte:head>
  <title>Perfil · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={profile.userName}
  {unitsCount}
  notificationsCount={0}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <header class="hero">
    <p class="eyebrow">A TUA CONTA</p>
    <h1 class="heading">O teu perfil.</h1>
    <p class="subtitle">
      Gere os teus dados, as unidades curriculares e os avisos do teu semestre.
    </p>
  </header>

  <div class="profile-grid">
    <PersonalInfoCard
      userName={profile.userName}
      studentNumber={profile.studentNumber}
      email={profile.email}
      courseId={profile.courseId}
      curricularYear={profile.curricularYear}
      isWorkingStudent={profile.isWorkingStudent}
      {isLoggingOut}
      onSavePersonalInfo={handleSavePersonalInfo}
      onToggleWorkingStudent={handleToggleWorkingStudent}
      onLogout={handleLogout}
    />

    <ProfileUnitsCard
      courseId={profile.courseId}
      units={profile.units}
      onChangeClass={handleChangeUnitClass}
      onRemoveUnit={handleRemoveUnit}
      onOpenAddUnit={() => {
        isAddUnitOpen = true;
      }}
    />
  </div>
</AppShell>

<AddUnitModal
  open={isAddUnitOpen}
  courseId={profile.courseId}
  studentYear={profile.curricularYear}
  {existingUnitIds}
  onClose={() => {
    isAddUnitOpen = false;
  }}
  onAdd={handleAddUnits}
/>

<AddAssessmentModal
  open={isAddAssessmentOpen}
  courseId={profile.courseId}
  units={profile.units}
  {personalWeeks}
  onClose={() => {
    isAddAssessmentOpen = false;
  }}
  onAdd={handleAddAssessment}
/>

<style>
  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .eyebrow {
    margin: 0;
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .heading {
    margin: 0;
    font-size: var(--text-page-title);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--color-text);
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .profile-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-5);
    align-items: stretch;
  }

  @media (min-width: 960px) {
    .profile-grid {
      grid-template-columns: minmax(17.5rem, 21.5rem) minmax(0, 1fr);
    }
  }
</style>
