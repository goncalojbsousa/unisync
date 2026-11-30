<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import DialogModal from "$lib/components/ui/DialogModal.svelte";
  import SelectInput, { type SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import {
    ASSESSMENT_TYPES,
    type AssessmentStatus,
    type AssessmentType,
    type DashboardAssessment,
  } from "$lib/dashboard/data";
  import { SEMESTER_MAX_DATE, SEMESTER_MIN_DATE } from "$lib/dashboard/timeline";
  import { DEFAULT_CLASSES } from "$lib/onboarding/catalog";

  interface Props {
    assessment: DashboardAssessment | null;
    saving?: boolean;
    errorMessage?: string | null;
    onClose: () => void;
    onSave: (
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
    ) => void;
  }

  let { assessment, saving = false, errorMessage = null, onClose, onSave }: Props = $props();

  let type = $state<AssessmentType>("Teste escrito");
  let title = $state("");
  let classScope = $state("Todas as turmas");
  let date = $state("2025-11-10");
  let time = $state("10:00");
  let weight = $state("30");
  let status = $state<AssessmentStatus>("official");
  let localError = $state<string | null>(null);
  let lastId = $state<string | null>(null);

  const typeOptions: SelectOption[] = ASSESSMENT_TYPES.map((item) => ({
    value: item,
    label: item,
  }));

  const classOptions: SelectOption[] = [
    { value: "Todas as turmas", label: "Todas as turmas" },
    ...DEFAULT_CLASSES.map((item) => ({ value: item, label: item })),
  ];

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

<DialogModal
  open={assessment !== null}
  kicker={assessment ? `${assessment.unitAcronym} · ${assessment.unitName}` : undefined}
  title="Editar avaliação"
  titleId="edit-assessment-title"
  maxWidth="31rem"
  {onClose}
>
  <form class="modal-form" onsubmit={handleSubmit} novalidate>
    <TextInput id="edit-assess-title" label="Título" required bind:value={title} />

    <div class="two-cols">
      <SelectInput id="edit-assess-type" label="Tipo" bind:value={type} options={typeOptions} />
      <SelectInput
        id="edit-assess-class"
        label="Turma"
        bind:value={classScope}
        options={classOptions}
      />
    </div>

    <div class="two-cols">
      <div class="field">
        <label class="field-label" for="edit-assess-date">Data</label>
        <input
          id="edit-assess-date"
          type="date"
          class="native-input"
          min={SEMESTER_MIN_DATE}
          max={SEMESTER_MAX_DATE}
          bind:value={date}
        >
      </div>

      <div class="field">
        <label class="field-label" for="edit-assess-time">Hora (opcional)</label>
        <input id="edit-assess-time" type="time" class="native-input" bind:value={time}>
      </div>
    </div>

    <div class="two-cols">
      <div class="field">
        <label class="field-label" for="edit-assess-weight">Peso (%)</label>
        <input
          id="edit-assess-weight"
          type="number"
          min="1"
          max="100"
          class="native-input"
          bind:value={weight}
        >
      </div>

      <SelectInput
        id="edit-assess-status"
        label="Estado"
        bind:value={status}
        options={statusOptions}
      />
    </div>

    {#if localError || errorMessage}
      <p class="form-error" role="alert">{localError || errorMessage}</p>
    {/if}

    <footer class="modal-footer">
      <Button variant="ghost" size="sm" disabled={saving} onclick={onClose}>Cancelar</Button>
      <Button type="submit" size="sm" loading={saving}>Guardar alterações</Button>
    </footer>
  </form>
</DialogModal>

<style>
  .modal-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .two-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .field-label {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .native-input {
    width: 100%;
    height: var(--control-height);
    padding: 0 0.875rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-sm);
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .native-input:focus {
    border-color: var(--color-border-focus);
  }

  .form-error {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-bg);
    border: 1px solid var(--color-danger-border);
    color: var(--color-danger);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border-subtle);
  }

  @media (min-width: 560px) {
    .two-cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
