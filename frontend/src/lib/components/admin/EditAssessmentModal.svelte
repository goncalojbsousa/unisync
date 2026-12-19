<script lang="ts">
  import { getSemesterWeek } from "@unisync/shared/semester";
  import EditAssessmentPreviewCard from "$lib/components/admin/EditAssessmentPreviewCard.svelte";
  import AssessmentFields from "$lib/components/dashboard/AssessmentFields.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput, { type SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import { formatAssessmentPreviewMeta } from "$lib/dashboard/assessment-form";
  import {
    type AssessmentPatch,
    type AssessmentStatus,
    type AssessmentType,
    type DashboardAssessment,
    formatAssessmentDateParts,
  } from "$lib/dashboard/data";
  import { DEFAULT_ASSESSMENT_DATE } from "$lib/dashboard/timeline";

  interface Props {
    assessment: DashboardAssessment | null;
    saving?: boolean;
    errorMessage?: string | null;
    onClose: () => void;
    onSave: (id: string, patch: AssessmentPatch) => void;
  }

  let { assessment, saving = false, errorMessage = null, onClose, onSave }: Props = $props();

  let type = $state<AssessmentType>("Teste escrito");
  let title = $state("");
  let classScope = $state("Todas as turmas");
  let date = $state(DEFAULT_ASSESSMENT_DATE);
  let time = $state("10:00");
  let weight = $state("30");
  let status = $state<AssessmentStatus>("official");
  let localError = $state<string | null>(null);
  let lastId = $state<string | null>(null);

  const statusOptions: SelectOption[] = [
    { value: "official", label: "Oficial" },
    { value: "confirmed", label: "Confirmada" },
    { value: "pending", label: "Por confirmar" },
    { value: "contested", label: "Contestada" },
  ];

  $effect(() => {
    const nextId = assessment?.id ?? null;
    if (assessment && nextId !== lastId) {
      lastId = nextId;
      type = assessment.type;
      title = assessment.title;
      classScope = assessment.classScope;
      date = assessment.date;
      time = assessment.time ?? "";
      weight = String(assessment.weight);
      status = assessment.status;
      localError = null;
    } else if (!assessment) {
      lastId = null;
    }
  });

  const datePreview = $derived(formatAssessmentDateParts(date || DEFAULT_ASSESSMENT_DATE));
  const selectedWeek = $derived(getSemesterWeek(date || DEFAULT_ASSESSMENT_DATE));
  const previewTitle = $derived(title.trim() || assessment?.title || "Sem título");
  const previewMeta = $derived(
    formatAssessmentPreviewMeta({
      weekday: datePreview.weekday,
      time,
      classScope,
      weight,
      week: selectedWeek,
    })
  );
  const modalSubtitle = $derived(
    assessment
      ? `${assessment.unitAcronym} · ${assessment.unitName}`
      : "Atualiza os detalhes, data, peso e estado da avaliação."
  );

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!assessment) return;
    localError = null;

    const numericWeight = Number(weight);
    if (!title.trim()) {
      localError = "Indica o título da avaliação.";
      return;
    }
    if (!date) {
      localError = "Seleciona uma data válida.";
      return;
    }
    if (Number.isNaN(numericWeight) || numericWeight < 1 || numericWeight > 100) {
      localError = "O peso deve estar entre 1% e 100%.";
      return;
    }

    onSave(assessment.id, {
      type,
      title: title.trim(),
      classScope,
      date,
      time: time.trim() || undefined,
      weight: Math.round(numericWeight),
      status,
    });
  }
</script>

<SplitModal
  open={assessment !== null}
  titleId="edit-assessment-title"
  title="Editar avaliação"
  subtitle={modalSubtitle}
  previewLabel="Pré-visualização da avaliação"
  {onClose}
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
        d="M7.5 13.8L8.2 11.7L11.7 8.2L13.1 9.6L9.6 13.1L7.5 13.8Z"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linejoin="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">DETALHES DA AVALIAÇÃO</span>

    <TextInput id="edit-assess-title" label="Título" required bind:value={title} />

    <AssessmentFields
      idPrefix="edit-assess"
      bind:type
      bind:classScope
      bind:date
      bind:time
      bind:weight
    />

    <SelectInput
      id="edit-assess-status"
      label="Estado"
      bind:value={status}
      options={statusOptions}
    />
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">PRÉ-VISUALIZAÇÃO NO CALENDÁRIO</span>

    <EditAssessmentPreviewCard
      day={datePreview.day}
      month={datePreview.month}
      title={previewTitle}
      meta={previewMeta}
      {status}
      unitAcronym={assessment?.unitAcronym}
    />

    {#if localError || errorMessage}
      <p class="form-error" role="alert">{localError || errorMessage}</p>
    {/if}

    <div class="modal-actions">
      <Button variant="ghost" disabled={saving} onclick={onClose}>Cancelar</Button>
      <Button type="submit" loading={saving}>Guardar alterações</Button>
    </div>
  {/snippet}
</SplitModal>
