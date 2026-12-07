<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import AdminKpiGrid, { type AdminKpiItem } from "$lib/components/admin/AdminKpiGrid.svelte";
  import AssessmentsTableCard from "$lib/components/admin/AssessmentsTableCard.svelte";
  import EditAssessmentModal from "$lib/components/admin/EditAssessmentModal.svelte";
  import AddAssessmentModal from "$lib/components/dashboard/AddAssessmentModal.svelte";
  import AppShell from "$lib/components/layout/AppShell.svelte";
  import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import {
    type AssessmentStatus,
    type AssessmentType,
    buildSemesterWeeks,
    type DashboardAssessment,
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

  const adminName = $derived(
    (page.data.user as { name?: string } | null)?.name?.trim() || profile.userName || "Admin"
  );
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
    editingAssessmentId
      ? (assessments.find((item) => item.id === editingAssessmentId) ?? null)
      : null
  );

  const kpiItems = $derived.by((): AdminKpiItem[] => {
    const official = assessments.filter((a) => a.status === "official").length;
    const pending = assessments.filter((a) => a.status === "pending").length;
    const contested = assessments.filter((a) => a.status === "contested").length;

    return [
      { label: "Total registadas", value: assessments.length, helper: "1.º semestre 2025/26" },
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
      assessments = assessments.map((item) => (item.id === updated.id ? updated : item));
      feedbackMessage = `“${updated.title}” marcada como oficial.`;
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Erro ao marcar avaliação como oficial.";
    } finally {
      busyId = null;
    }
  }

  async function handleSaveEdit(
    id: string,
    patch: {
      type: AssessmentType;
      title: string;
      classScope: string;
      date: string;
      time?: string;
      weight: number;
      status: AssessmentStatus;
    }
  ) {
    isSavingEdit = true;
    editError = null;
    feedbackMessage = null;
    try {
      const updated = await updateAssessmentApi(id, patch);
      assessments = assessments
        .map((item) => (item.id === updated.id ? updated : item))
        .sort((a, b) => a.date.localeCompare(b.date));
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

  async function handleAddAssessment(assessment: DashboardAssessment) {
    feedbackMessage = null;
    errorMessage = null;
    try {
      const created = await createAssessmentApi(assessment);
      assessments = [...assessments, created].sort((a, b) => a.date.localeCompare(b.date));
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
  <div class="admin-page">
    <header class="hero">
      <p class="eyebrow">ADMINISTRAÇÃO · CALENDÁRIO DO SEMESTRE</p>
      <h1 class="heading">Gestão de avaliações</h1>
      <p class="subtitle">
        Consulta, valida, edita ou remove avaliações registadas em todas as unidades curriculares.
      </p>
    </header>

    <AdminKpiGrid items={kpiItems} ariaLabel="Resumo de avaliações" />

    {#if feedbackMessage}
      <p class="banner is-success" role="status">{feedbackMessage}</p>
    {:else if errorMessage}
      <p class="banner is-error" role="alert">{errorMessage}</p>
    {/if}

    {#if isLoading}
      <section class="loading-card">
        <p class="loading-copy">A carregar avaliações...</p>
      </section>
    {:else}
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
    {/if}
  </div>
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

<style>
  .admin-page {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .eyebrow {
    margin: 0;
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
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

  .banner {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .banner.is-success {
    background-color: var(--color-tint-green-bg);
    color: var(--color-tint-green-text);
    border: 1px solid var(--color-border);
  }

  .banner.is-error {
    background-color: var(--color-danger-bg);
    color: var(--color-danger);
    border: 1px solid var(--color-danger-border);
  }

  .loading-card {
    background-color: var(--color-surface);
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
  }

  .loading-copy {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
