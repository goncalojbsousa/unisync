<script lang="ts">
  import { getSemesterWeek } from "@unisync/shared/semester";
  import { page } from "$app/state";
  import { userHasRole } from "$lib/auth/roles";
  import AssessmentFields from "$lib/components/dashboard/AssessmentFields.svelte";
  import AssessmentPreviewCard from "$lib/components/dashboard/AssessmentPreviewCard.svelte";
  import AssessmentSourceField from "$lib/components/dashboard/AssessmentSourceField.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import {
    formatAssessmentPreviewMeta,
    validateAndBuildAssessment,
  } from "$lib/dashboard/assessment-form";
  import {
    type AssessmentSourceKind,
    type AssessmentType,
    formatAssessmentDateParts,
    type NewAssessment,
  } from "$lib/dashboard/data";
  import { DEFAULT_ASSESSMENT_DATE } from "$lib/dashboard/timeline";
  import type { PreviewWeek } from "$lib/dashboard/types";
  import { getUnitsByCourse, type SelectedUnit, toSelectedUnit } from "$lib/onboarding/catalog";

  interface Props {
    open: boolean;
    courseId: string;
    units: SelectedUnit[];
    personalWeeks: PreviewWeek[];
    initialUnitId?: string;
    initialDate?: string;
    initialTime?: string;
    initialType?: AssessmentType;
    onClose: () => void;
    onAdd: (assessment: NewAssessment) => void;
  }

  let {
    open,
    courseId,
    units,
    personalWeeks,
    initialUnitId,
    initialDate,
    initialTime,
    initialType,
    onClose,
    onAdd,
  }: Props = $props();

  const isTeacher = $derived(userHasRole(page.data.user, "teacher"));
  const availableUnits = $derived(
    units.length > 0 ? units : getUnitsByCourse(courseId).map((u) => toSelectedUnit(u, 1))
  );
  const hasMultipleYears = $derived(
    new Set(availableUnits.map((unit) => unit.curricularYear)).size > 1
  );
  const unitOptions = $derived(
    availableUnits.map((unit) => ({
      value: unit.unitId,
      label: `${unit.name} (${unit.acronym})`,
      group: hasMultipleYears ? `${unit.curricularYear}.º ano` : undefined,
    }))
  );

  let unitId = $state("");
  let classScope = $state("Todas as turmas");
  let type = $state<AssessmentType>("Entrega de projeto");
  let date = $state(DEFAULT_ASSESSMENT_DATE);
  let time = $state("23:59");
  let weight = $state("30");
  let sourceKind = $state<AssessmentSourceKind>("moodle");
  let sourceValue = $state("");
  let photoFileName = $state("");
  let errorMessage = $state<string | null>(null);

  $effect(() => {
    if (!open) return;

    if (initialUnitId && availableUnits.some((u) => u.unitId === initialUnitId)) {
      unitId = initialUnitId;
    } else if (!unitId || !availableUnits.some((u) => u.unitId === unitId)) {
      unitId = availableUnits[0]?.unitId ?? "";
    }

    if (initialDate) date = initialDate;
    if (initialTime) time = initialTime;
    if (initialType) type = initialType;
  });

  const selectedUnit = $derived(
    availableUnits.find((item) => item.unitId === unitId) ?? availableUnits[0] ?? null
  );
  const datePreview = $derived(formatAssessmentDateParts(date || DEFAULT_ASSESSMENT_DATE));
  const selectedWeek = $derived(getSemesterWeek(date));
  const currentWeekCount = $derived(
    personalWeeks.find((item) => item.week === selectedWeek)?.count ?? 0
  );

  const previewTitle = $derived(selectedUnit ? `${selectedUnit.acronym} · ${type}` : type);
  const previewMeta = $derived(
    formatAssessmentPreviewMeta({
      weekday: datePreview.weekday,
      time,
      classScope,
      weight,
      week: selectedWeek,
    })
  );

  function resetForm() {
    classScope = "Todas as turmas";
    type = "Entrega de projeto";
    date = DEFAULT_ASSESSMENT_DATE;
    time = "23:59";
    weight = "30";
    sourceKind = "moodle";
    sourceValue = "";
    photoFileName = "";
    errorMessage = null;
  }

  function handleClose() {
    errorMessage = null;
    onClose();
  }

  function handlePhotoChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      photoFileName = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      errorMessage = "A imagem deve ter no máximo 10 MB.";
      photoFileName = "";
      input.value = "";
      return;
    }
    errorMessage = null;
    photoFileName = file.name;
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    errorMessage = null;

    const result = validateAndBuildAssessment({
      selectedUnit,
      classScope,
      type,
      date,
      time,
      weight,
      sourceKind,
      sourceValue,
      photoFileName,
    });

    if (!result.ok) {
      errorMessage = result.error;
      return;
    }

    onAdd(result.assessment);
    resetForm();
    onClose();
  }
</script>

<SplitModal
  {open}
  titleId="add-assessment-title"
  title="Adicionar avaliação"
  subtitle="Partilha uma data com os teus colegas e indica a fonte para facilitar a confirmação."
  previewLabel="Pré-visualização da avaliação"
  onClose={handleClose}
  onSubmit={handleSubmit}
>
  {#snippet icon()}
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="4.5"
        width="14"
        height="12.5"
        rx="2.5"
        stroke="currentColor"
        stroke-width="1.6"
      />
      <path d="M3 8.5H17" stroke="currentColor" stroke-width="1.6" />
      <path
        d="M7 2.5V5.5M13 2.5V5.5"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <path
        d="M10 10.8V14.8M8 12.8H12"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">DETALHES DA AVALIAÇÃO</span>

    <SelectInput
      id="assessment-unit"
      label="Unidade curricular"
      required
      searchable={unitOptions.length > 6}
      searchPlaceholder="Pesquisar disciplina ou sigla..."
      options={unitOptions}
      bind:value={unitId}
    />

    <AssessmentFields
      idPrefix="assessment"
      bind:type
      bind:classScope
      bind:date
      bind:time
      bind:weight
    />

    <AssessmentSourceField
      {sourceKind}
      bind:sourceValue
      {photoFileName}
      onSelectKind={(kind) => {
        sourceKind = kind;
        errorMessage = null;
      }}
      onPhotoChange={handlePhotoChange}
    />
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">PRÉ-VISUALIZAÇÃO NO CALENDÁRIO</span>

    <AssessmentPreviewCard
      day={datePreview.day}
      month={datePreview.month}
      title={previewTitle}
      meta={previewMeta}
      isOfficial={isTeacher}
      {selectedWeek}
      {currentWeekCount}
    />

    {#if errorMessage}
      <p class="form-error" role="alert">{errorMessage}</p>
    {/if}

    <div class="modal-actions wide">
      <Button variant="ghost" onclick={handleClose}>Cancelar</Button>
      <Button type="submit">
        <span aria-hidden="true">+</span>
        <span>Adicionar avaliação</span>
      </Button>
    </div>
  {/snippet}
</SplitModal>
