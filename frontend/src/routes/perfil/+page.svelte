<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { authClient } from "$lib/auth/client";
  import { logoutSession } from "$lib/auth/service";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import AddUnitModal from "$lib/components/onboarding/AddUnitModal.svelte";
  import NotificationPrefsSection from "$lib/components/profile/NotificationPrefsSection.svelte";
  import PersonalInfoCard from "$lib/components/profile/PersonalInfoCard.svelte";
  import ProfileUnitsCard from "$lib/components/profile/ProfileUnitsCard.svelte";
  import FeedbackBanner from "$lib/components/ui/FeedbackBanner.svelte";
  import {
    buildSemesterWeeks,
    type DashboardAssessment,
    type NewAssessment,
    sortByDate,
  } from "$lib/dashboard/data";
  import { createAssessmentApi, fetchAssessments } from "$lib/dashboard/service";
  import { formatCourseHeader, type SelectedUnit } from "$lib/onboarding/catalog";
  import { saveMyEnrollments } from "$lib/onboarding/service";
  import {
    DEFAULT_ONBOARDING_STATE,
    loadOnboardingState,
    saveOnboardingDraft,
  } from "$lib/onboarding/storage";
  import { subscribeAssessmentChanges } from "$lib/realtime/socket";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let isAddUnitOpen = $state(false);
  let isAddAssessmentOpen = $state(false);
  let isLoggingOut = $state(false);
  let errorMessage = $state<string | null>(null);

  async function refreshAssessments() {
    try {
      assessments = await fetchAssessments();
    } catch (err) {
      console.error("[perfil] Erro ao carregar avaliações:", err);
    }
  }

  onMount(() => subscribeAssessmentChanges(() => void refreshAssessments()));

  onMount(() => {
    profile = loadOnboardingState();
    void refreshAssessments();
  });

  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const unitsCount = $derived(profile.units.length);
  const existingUnitIds = $derived(profile.units.map((unit) => unit.unitId));
  const personalWeeks = $derived(buildSemesterWeeks(assessments));

  /** Aplica as alterações no ecrã e guarda-as na conta; se falhar, repõe os dados anteriores. */
  async function saveProfile(
    changes: Parameters<typeof saveOnboardingDraft>[0],
    persist: () => Promise<void>,
    failureMessage: string
  ) {
    const previous = $state.snapshot(profile);
    profile = saveOnboardingDraft(changes);
    errorMessage = null;
    try {
      await persist();
    } catch (err) {
      console.error("[perfil]", failureMessage, err);
      profile = saveOnboardingDraft(previous);
      errorMessage = failureMessage;
    }
  }

  /** O Better Auth devolve o erro em vez de o lançar. */
  async function updateAccount(fields: Record<string, unknown>) {
    const { error } = await authClient.updateUser(
      fields as Parameters<typeof authClient.updateUser>[0]
    );
    if (error) throw new Error(error.message);
  }

  function handleSavePersonalInfo(data: {
    userName: string;
    studentNumber: string;
    email: string;
    courseId: string;
    curricularYear: number;
  }) {
    // O email não se altera aqui; os restantes campos ficam guardados na conta
    void saveProfile(
      data,
      () =>
        updateAccount({
          name: data.userName,
          studentNumber: data.studentNumber,
          courseId: data.courseId,
          curricularYear: data.curricularYear,
        }),
      "Não foi possível guardar os dados pessoais. Tenta novamente."
    );
  }

  function handleToggleWorkingStudent(checked: boolean) {
    void saveProfile(
      { isWorkingStudent: checked },
      () => updateAccount({ isWorkingStudent: checked }),
      "Não foi possível guardar o estatuto. Tenta novamente."
    );
  }

  /** Guarda as UCs no perfil local e no servidor, e recarrega as avaliações dessas UCs. */
  async function updateUnits(nextUnits: SelectedUnit[]) {
    await saveProfile(
      { units: nextUnits },
      () => saveMyEnrollments(nextUnits),
      "Não foi possível guardar as UCs. Tenta novamente."
    );
    await refreshAssessments();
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

  async function handleAddAssessment(assessment: NewAssessment) {
    errorMessage = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = sortByDate([...assessments, created]);
    } catch (err) {
      console.error("[perfil] Erro ao criar avaliação:", err);
      errorMessage = "Não foi possível adicionar a avaliação. Tenta novamente.";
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
  assessmentsCount={assessments.length}
  bleed
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <div class="profile">
    {#if errorMessage}
      <div class="banner-slot">
        <FeedbackBanner
          tone="error"
          message={errorMessage}
          onDismiss={() => {
            errorMessage = null;
          }}
        />
      </div>
    {/if}

    <PersonalInfoCard
      userName={profile.userName}
      userImage={page.data.user?.image ?? null}
      studentNumber={profile.studentNumber}
      email={profile.email}
      courseId={profile.courseId}
      curricularYear={profile.curricularYear}
      isWorkingStudent={profile.isWorkingStudent}
      {unitsCount}
      {isLoggingOut}
      onSavePersonalInfo={handleSavePersonalInfo}
      onToggleWorkingStudent={handleToggleWorkingStudent}
      onLogout={handleLogout}
    />

    <ProfileUnitsCard
      units={profile.units}
      assessmentsCount={assessments.length}
      onChangeClass={handleChangeUnitClass}
      onRemoveUnit={handleRemoveUnit}
      onOpenAddUnit={() => {
        isAddUnitOpen = true;
      }}
    />

    <NotificationPrefsSection />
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
  .profile {
    display: flex;
    flex-direction: column;
  }

  .banner-slot {
    padding: var(--space-4) var(--space-5);
  }
</style>
