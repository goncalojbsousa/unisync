<script lang="ts">
  import { ACTIVE_SEMESTER, SEMESTER_LABEL } from "@unisync/shared/semester";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import type { AdminKpiItem } from "$lib/components/admin/AdminKpiGrid.svelte";
  import AdminPage from "$lib/components/admin/AdminPage.svelte";
  import AssessmentsTableCard from "$lib/components/admin/AssessmentsTableCard.svelte";
  import EditAssessmentModal from "$lib/components/admin/EditAssessmentModal.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import {
    type AssessmentPatch,
    buildSemesterWeeks,
    type DashboardAssessment,
    type NewAssessment,
    sortByDate,
  } from "$lib/dashboard/data";
  import {
    createAssessmentApi,
    deleteAssessmentApi,
    fetchAssessments,
    setAssessmentOfficialApi,
    updateAssessmentApi,
  } from "$lib/dashboard/service";
  import { buildTimelineTracks } from "$lib/dashboard/timeline";
  import { formatCourseHeader } from "$lib/onboarding/catalog";
  import { DEFAULT_ONBOARDING_STATE, loadOnboardingState } from "$lib/onboarding/storage";
  import { subscribeAssessmentChanges } from "$lib/realtime/socket";
  import { replaceById } from "$lib/utils/collections";
  import { normalizeSearchText } from "$lib/utils/text";

  let profile = $state(DEFAULT_ONBOARDING_STATE);
  let assessments = $state<DashboardAssessment[]>([]);
  let isLoading = $state(true);

  let searchQuery = $state("");
  let unitFilter = $state("all");
  let statusFilter = $state("all");

  let busyId = $state<string | null>(null);
  let editingAssessmentId = $state<string | null>(null);
  let isSavingEdit = $state(false);
  let editError = $state<string | null>(null);
  let feedbackMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);
  let isAddAssessmentOpen = $state(false);

  onMount(() =>
    subscribeAssessmentChanges(() => {
      void fetchAssessments()
        .then((loaded) => {
          assessments = loaded;
        })
        .catch((err) => console.error("[admin/avaliacoes] Erro ao sincronizar avaliações:", err));
    })
  );

  onMount(async () => {
    profile = loadOnboardingState();

    try {
      assessments = await fetchAssessments();
    } catch (err) {
      console.error("[admin/avaliacoes] Erro ao carregar avaliações:", err);
      errorMessage = "Não foi possível carregar as avaliações do servidor.";
    } finally {
      isLoading = false;
    }
  });

  const adminName = $derived(page.data.user?.name.trim() || profile.userName || "Admin");
  const courseHeader = $derived(formatCourseHeader(profile.courseId, profile.curricularYear));
  const unitsCount = $derived(buildTimelineTracks(profile.units, assessments).length);
  const personalWeeks = $derived(buildSemesterWeeks(assessments));

  const unitOptions = $derived.by((): SelectOption[] => {
    const seen = new Map<string, string>();
    for (const item of assessments) {
      if (!seen.has(item.unitAcronym)) {
        seen.set(item.unitAcronym, item.unitName);
      }
    }
    return [
      { value: "all", label: "Todas as UCs" },
      ...Array.from(seen.entries()).map(([acronym, name]) => ({
        value: acronym,
        label: `${acronym} · ${name}`,
      })),
    ];
  });

  const filteredAssessments = $derived.by(() => {
    const query = normalizeSearchText(searchQuery.trim());
    return assessments.filter((item) => {
      if (unitFilter !== "all" && item.unitAcronym !== unitFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!query) return true;
      return (
        normalizeSearchText(item.title).includes(query) ||
        normalizeSearchText(item.unitAcronym).includes(query) ||
        normalizeSearchText(item.unitName).includes(query) ||
        normalizeSearchText(item.type).includes(query)
      );
    });
  });

  const editingAssessment = $derived(
    assessments.find((item) => item.id === editingAssessmentId) ?? null
  );

  const kpiItems = $derived.by((): AdminKpiItem[] => {
    const official = assessments.filter((a) => a.status === "official").length;
    const pending = assessments.filter((a) => a.status === "pending").length;
    const contested = assessments.filter((a) => a.status === "contested").length;

    return [
      {
        label: "Total registadas",
        value: assessments.length,
        helper: `${SEMESTER_LABEL} ${ACTIVE_SEMESTER.academicYear}`,
      },
      { label: "Oficiais", value: official, helper: "Confirmadas por docente", tone: "success" },
      { label: "Por confirmar", value: pending, helper: "A aguardar validação", tone: "warning" },
      {
        label: "Contestadas",
        value: contested,
        helper: contested === 0 ? "Sem conflitos pendentes" : "Requerem revisão",
        tone: contested > 0 ? "danger" : "default",
      },
    ];
  });

  async function handleMarkOfficial(assessment: DashboardAssessment) {
    busyId = assessment.id;
    feedbackMessage = null;
    errorMessage = null;
    try {
      const updated = await setAssessmentOfficialApi(assessment.id);
      assessments = replaceById(assessments, updated);
      feedbackMessage = `“${updated.title}” marcada como oficial.`;
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao marcar avaliação como oficial.";
    } finally {
      busyId = null;
    }
  }

  async function handleSaveEdit(id: string, patch: AssessmentPatch) {
    isSavingEdit = true;
    editError = null;
    feedbackMessage = null;
    try {
      const updated = await updateAssessmentApi(id, patch);
      assessments = sortByDate(replaceById(assessments, updated));
      editingAssessmentId = null;
      feedbackMessage = `Avaliação “${updated.title}” atualizada.`;
    } catch (err) {
      editError = err instanceof Error ? err.message : "Não foi possível guardar as alterações.";
    } finally {
      isSavingEdit = false;
    }
  }

  async function handleDelete(id: string) {
    busyId = id;
    feedbackMessage = null;
    errorMessage = null;
    try {
      await deleteAssessmentApi(id);
      assessments = assessments.filter((item) => item.id !== id);
      feedbackMessage = "Avaliação removida do calendário.";
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao remover avaliação.";
    } finally {
      busyId = null;
    }
  }

  async function handleAddAssessment(assessment: NewAssessment) {
    feedbackMessage = null;
    errorMessage = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = sortByDate([...assessments, created]);
      feedbackMessage = `Avaliação “${created.title}” adicionada.`;
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao criar avaliação.";
    }
  }
</script>

<svelte:head>
  <title>Gestão de avaliações · UniSync</title>
</svelte:head>

<AppShell
  courseLabel={courseHeader}
  userName={adminName}
  userRoleLabel="Admin · UNIPVC"
  {unitsCount}
  assessmentsCount={assessments.length}
  secondaryAction={{
    label: "Nova avaliação",
    icon: "plus",
    onclick: () => {
      isAddAssessmentOpen = true;
    },
  }}
  onAddAssessment={() => {
    isAddAssessmentOpen = true;
  }}
>
  <AdminPage
    eyebrow="ADMINISTRAÇÃO · CALENDÁRIO DO SEMESTRE"
    title="Gestão de avaliações"
    subtitle="Consulta, valida, edita ou remove avaliações registadas em todas as unidades curriculares."
    {kpiItems}
    kpiLabel="Resumo de avaliações"
    {feedbackMessage}
    {errorMessage}
    {isLoading}
    loadingLabel="A carregar avaliações..."
  >
    <AssessmentsTableCard
      assessments={filteredAssessments}
      {busyId}
      bind:searchQuery
      bind:unitFilter
      bind:statusFilter
      {unitOptions}
      onMarkOfficial={handleMarkOfficial}
      onEdit={(item) => {
        editError = null;
        editingAssessmentId = item.id;
      }}
      onDelete={handleDelete}
    />
  </AdminPage>
</AppShell>

<EditAssessmentModal
  assessment={editingAssessment}
  saving={isSavingEdit}
  errorMessage={editError}
  onClose={() => {
    editingAssessmentId = null;
  }}
  onSave={handleSaveEdit}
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
