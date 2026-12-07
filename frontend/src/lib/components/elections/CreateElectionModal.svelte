<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import type { CreateElectionPayload } from "$lib/elections/service";
  import {
    getFutureDateIso,
    MAX_VOTING_DURATION_DAYS,
    validateVotingDeadline,
  } from "$lib/utils/dates";

  const minDeadlineDate = getFutureDateIso(0);
  const maxDeadlineDate = getFutureDateIso(MAX_VOTING_DURATION_DAYS);

  interface Props {
    open: boolean;
    saving?: boolean;
    errorMessage?: string | null;
    onClose: () => void;
    onCreate: (payload: CreateElectionPayload) => Promise<void> | void;
  }

  const COURSE_OPTIONS = [
    { value: "EI", label: "Engenharia Informática (EI)" },
    { value: "ERSC", label: "Engenharia de Redes e Sistemas de Computadores (ERSC)" },
  ];

  const YEAR_OPTIONS = [
    { value: "1", label: "1.º ano" },
    { value: "2", label: "2.º ano" },
    { value: "3", label: "3.º ano" },
  ];

  let { open, saving = false, errorMessage = null, onClose, onCreate }: Props = $props();

  let courseCode = $state("EI");
  let curricularYear = $state("1");
  let deadlineDate = $state(getFutureDateIso(3));
  let deadlineTime = $state("18:00");
  let localError = $state<string | null>(null);

  $effect(() => {
    if (open) {
      courseCode = "EI";
      curricularYear = "1";
      deadlineDate = getFutureDateIso(3);
      deadlineTime = "18:00";
      localError = null;
    }
  });

  const selectedCourseLabel = $derived(
    COURSE_OPTIONS.find((item) => item.value === courseCode)?.label ?? courseCode
  );

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    localError = null;

    const deadlineError = validateVotingDeadline(deadlineDate, deadlineTime || "18:00", "eleição");
    if (deadlineError) {
      localError = deadlineError;
      return;
    }

    await onCreate({
      courseCode,
      curricularYear: Number(curricularYear),
      deadlineDate,
      deadlineTime: deadlineTime || "18:00",
      candidates: [],
    });
  }
</script>

<SplitModal
  {open}
  titleId="create-election-title"
  title="Abrir eleição do delegado"
  subtitle="Define o curso, o ano curricular e o prazo limite de votação."
  previewLabel="Pré-visualização da eleição"
  {onClose}
  onSubmit={handleSubmit}
>
  {#snippet icon()}
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 3.5L12.1 7.8L16.8 8.5L13.4 11.8L14.2 16.5L10 14.3L5.8 16.5L6.6 11.8L3.2 8.5L7.9 7.8L10 3.5Z"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">CONFIGURAÇÃO DA ELEIÇÃO</span>

    <SelectInput
      id="election-course"
      label="Curso"
      options={COURSE_OPTIONS}
      bind:value={courseCode}
    />

    <SelectInput
      id="election-year"
      label="Ano curricular"
      options={YEAR_OPTIONS}
      bind:value={curricularYear}
    />

    <div class="two-cols">
      <div class="native-field">
        <label class="field-label" for="election-deadline-date">Data de fecho *</label>
        <input
          id="election-deadline-date"
          type="date"
          class="native-input"
          min={minDeadlineDate}
          max={maxDeadlineDate}
          required
          bind:value={deadlineDate}
        >
      </div>
      <div class="native-field">
        <label class="field-label" for="election-deadline-time">Hora de fecho *</label>
        <input
          id="election-deadline-time"
          type="time"
          class="native-input"
          required
          bind:value={deadlineTime}
        >
      </div>
    </div>
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">RESUMO</span>

    <div class="preview-card">
      <strong>Eleição do delegado · {curricularYear}.º ano</strong>
      <p>{selectedCourseLabel}</p>
      <div class="preview-row">
        <span>Fecha em</span>
        <strong class="num">{deadlineDate} · {deadlineTime}</strong>
      </div>
      <p class="hint">
        Após a abertura, os estudantes podem candidatar-se diretamente na página de eleição e votar
        até ao encerramento.
      </p>
    </div>

    {#if localError || errorMessage}
      <p class="form-error" role="alert">{localError || errorMessage}</p>
    {/if}

    <div class="modal-actions">
      <Button variant="ghost" disabled={saving} onclick={onClose}>Cancelar</Button>
      <Button type="submit" loading={saving}>Abrir eleição</Button>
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

  .two-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-3);
  }

  .native-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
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
  }

  .preview-card {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .preview-card strong {
    font-size: var(--text-sm);
    font-weight: 750;
  }

  .preview-card p {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .preview-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding-top: var(--space-3);
    margin-top: var(--space-1);
    border-top: 1px solid var(--color-border-subtle);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .hint {
    margin-top: var(--space-1);
    line-height: 1.45;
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
</style>
