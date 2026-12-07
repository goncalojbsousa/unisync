<script lang="ts">
  import EditAssessmentPreviewCard from "$lib/components/admin/EditAssessmentPreviewCard.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput, { type SelectOption } from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import {
    ASSESSMENT_TYPES,
    type AssessmentStatus,
    type AssessmentType,
    type DashboardAssessment,
    formatAssessmentDateParts,
    getSemesterWeekFromDate,
  } from "$lib/dashboard/data";
  import {
    DEFAULT_ASSESSMENT_DATE,
    SEMESTER_MAX_DATE,
    SEMESTER_MIN_DATE,
  } from "$lib/dashboard/timeline";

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

  const CLASS_SCOPE_CHOICES = [
    { value: "Todas as turmas", short: "Todas" },
    { value: "Turma A", short: "A" },
    { value: "Turma B", short: "B" },
    { value: "Turma C", short: "C" },
  ] as const;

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

  const typeOptions: SelectOption[] = ASSESSMENT_TYPES.map((item) => ({
    value: item,
    label: item,
  }));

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
  const selectedWeek = $derived(getSemesterWeekFromDate(date || DEFAULT_ASSESSMENT_DATE));
  const previewTitle = $derived(title.trim() || assessment?.title || "Sem título");
  const previewMeta = $derived(
    [
      datePreview.weekday,
      time.trim() || null,
      classScope,
      weight ? `${weight}%` : null,
      `Semana ${selectedWeek}`,
    ]
      .filter(Boolean)
      .join(" · ")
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

    <div class="two-cols">
      <SelectInput id="edit-assess-type" label="Tipo" bind:value={type} options={typeOptions} />

      <fieldset class="native-field fieldset-reset">
        <legend class="field-label">Turma <span aria-hidden="true">*</span></legend>
        <div class="class-segmented">
          {#each CLASS_SCOPE_CHOICES as option (option.value)}
            <button
              type="button"
              class="class-seg-btn"
              class:active={classScope === option.value}
              onclick={() => {
                classScope = option.value;
              }}
            >
              {option.short}
            </button>
          {/each}
        </div>
      </fieldset>
    </div>

    <div class="three-cols">
      <div class="native-field">
        <label class="field-label" for="edit-assess-date">
          Data <span aria-hidden="true">*</span>
        </label>
        <input
          id="edit-assess-date"
          type="date"
          class="native-input"
          min={SEMESTER_MIN_DATE}
          max={SEMESTER_MAX_DATE}
          required
          bind:value={date}
        >
      </div>

      <div class="native-field">
        <label class="field-label" for="edit-assess-time">Hora (opcional)</label>
        <input id="edit-assess-time" type="time" class="native-input" bind:value={time}>
      </div>

      <div class="native-field">
        <label class="field-label" for="edit-assess-weight">
          Peso <span aria-hidden="true">*</span>
        </label>
        <div class="suffix-input-wrap">
          <input
            id="edit-assess-weight"
            type="number"
            min="1"
            max="100"
            class="native-input weight-input"
            required
            bind:value={weight}
          >
          <span class="input-suffix" aria-hidden="true">%</span>
        </div>
      </div>
    </div>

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

<style>
  .pane-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .two-cols,
  .three-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .native-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .fieldset-reset {
    border: 0;
    margin: 0;
    padding: 0;
  }

  .fieldset-reset legend {
    padding: 0;
    margin-bottom: var(--space-2);
  }

  .field-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .native-input {
    width: 100%;
    height: var(--control-height);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .native-input:focus {
    border-color: var(--color-border-focus);
  }

  .suffix-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .weight-input {
    padding-right: 2rem;
    -moz-appearance: textfield;
    appearance: textfield;
  }

  .weight-input::-webkit-outer-spin-button,
  .weight-input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  .input-suffix {
    position: absolute;
    right: var(--space-3);
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .class-segmented {
    height: var(--control-height);
    display: grid;
    grid-template-columns: 1.55fr repeat(3, 1fr);
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    gap: 0.2rem;
  }

  .class-seg-btn {
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .class-seg-btn:hover {
    color: var(--color-text);
  }

  .class-seg-btn.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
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

  .modal-actions {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  @media (min-width: 640px) {
    .two-cols {
      grid-template-columns: 1.1fr 1fr;
    }

    .three-cols {
      grid-template-columns: 1.3fr 1fr 0.7fr;
    }
  }
</style>
