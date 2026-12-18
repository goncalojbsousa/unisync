<script lang="ts">
  import { getSemesterWeek, SEMESTER_MAX_DATE, SEMESTER_MIN_DATE } from "@unisync/shared/semester";
  import ProposalLivePreview from "$lib/components/proposals/ProposalLivePreview.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import SplitModal from "$lib/components/ui/SplitModal.svelte";
  import { type DashboardAssessment, formatAssessmentDateParts } from "$lib/dashboard/data";
  import { DEFAULT_PROPOSAL_DATE } from "$lib/dashboard/timeline";
  import type { NewProposal } from "$lib/proposals/data";
  import { buildProposalCandidates, validateAndBuildProposal } from "$lib/proposals/proposal-form";
  import {
    formatShortDayMonth,
    getFutureDateIso,
    MAX_VOTING_DURATION_DAYS,
  } from "$lib/utils/dates";

  interface Props {
    open: boolean;
    assessments: DashboardAssessment[];
    authorName: string;
    initialAssessmentId?: string | null;
    onClose: () => void;
    onCreate: (proposal: NewProposal) => void;
  }

  const QUORUM_PRESETS = ["50", "60", "75"] as const;
  const DEADLINE_PRESETS = [
    { days: 1, label: "24h" },
    { days: 3, label: "3d" },
    { days: 7, label: "7d" },
    { days: MAX_VOTING_DURATION_DAYS, label: "14d" },
  ] as const;

  const minDeadlineDate = getFutureDateIso(0);
  const maxDeadlineDate = getFutureDateIso(MAX_VOTING_DURATION_DAYS);

  let {
    open,
    assessments,
    authorName,
    initialAssessmentId = null,
    onClose,
    onCreate,
  }: Props = $props();

  const candidates = $derived(buildProposalCandidates(assessments));
  const candidateOptions = $derived(
    candidates.map((item) => ({ value: item.id, label: item.label }))
  );

  let selectedCandidateId = $state("");
  let proposedDate = $state(DEFAULT_PROPOSAL_DATE);
  let justification = $state("");
  let deadlineDate = $state(getFutureDateIso(3));
  let deadlineTime = $state("18:00");
  let quorumPercent = $state("50");
  let errorMessage = $state<string | null>(null);

  $effect(() => {
    if (!open) return;
    if (initialAssessmentId && candidates.some((c) => c.id === initialAssessmentId)) {
      selectedCandidateId = initialAssessmentId;
    } else if (!selectedCandidateId || !candidates.some((c) => c.id === selectedCandidateId)) {
      selectedCandidateId = candidates[0]?.id ?? "";
    }
  });

  const selectedCandidate = $derived(
    candidates.find((item) => item.id === selectedCandidateId) ?? candidates[0] ?? null
  );
  const currentWeek = $derived(selectedCandidate ? getSemesterWeek(selectedCandidate.date) : 9);
  const proposedWeek = $derived(getSemesterWeek(proposedDate));
  const proposedDateParts = $derived(
    formatAssessmentDateParts(proposedDate || DEFAULT_PROPOSAL_DATE)
  );
  const currentShortDate = $derived(
    selectedCandidate ? formatShortDayMonth(selectedCandidate.date) : "10 nov."
  );
  const proposedShortDate = $derived(formatShortDayMonth(proposedDate || DEFAULT_PROPOSAL_DATE));
  const deadlineShortDate = $derived(formatShortDayMonth(deadlineDate || getFutureDateIso(3)));

  const previewTitle = $derived(
    selectedCandidate
      ? `Mover ${selectedCandidate.type.toLowerCase()} de ${selectedCandidate.unitAcronym}`
      : "Nova proposta de data"
  );
  const previewMeta = $derived(
    `${selectedCandidate?.classScope ?? "Turma A"} · Por ${authorName || "Delegado(a)"}`
  );

  function resetForm() {
    proposedDate = DEFAULT_PROPOSAL_DATE;
    justification = "";
    deadlineDate = getFutureDateIso(3);
    deadlineTime = "18:00";
    quorumPercent = "50";
    errorMessage = null;
  }

  function handleClose() {
    errorMessage = null;
    onClose();
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    errorMessage = null;

    const result = validateAndBuildProposal({
      selectedCandidate,
      proposedDate,
      justification,
      deadlineDate,
      deadlineTime,
      quorumPercent,
    });

    if (!result.ok) {
      errorMessage = result.error;
      return;
    }

    onCreate(result.proposal);
    resetForm();
    onClose();
  }
</script>

<SplitModal
  {open}
  titleId="open-proposal-title"
  title="Abrir votação"
  subtitle="Propõe uma nova data à tua turma e define o prazo e o quórum da votação."
  previewLabel="Pré-visualização da proposta"
  onClose={handleClose}
  onSubmit={handleSubmit}
>
  {#snippet icon()}
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="3.5"
        width="14"
        height="13"
        rx="2.5"
        stroke="currentColor"
        stroke-width="1.6"
      />
      <path
        d="M7 10.2L9.2 12.4L13.5 7.8"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">DETALHES DA PROPOSTA</span>

    <SelectInput
      id="proposal-assessment"
      label="Avaliação"
      required
      searchable={candidateOptions.length > 6}
      searchPlaceholder="Pesquisar avaliação..."
      bind:value={selectedCandidateId}
      options={candidateOptions}
    />

    <div class="two-cols">
      <div class="native-field">
        <div class="field-label-row">
          <label class="field-label" for="proposal-new-date">
            Nova data <span aria-hidden="true">*</span>
          </label>
          <span class="week-pill">Semana {proposedWeek}</span>
        </div>
        <input
          id="proposal-new-date"
          type="date"
          class="native-input"
          min={SEMESTER_MIN_DATE}
          max={SEMESTER_MAX_DATE}
          bind:value={proposedDate}
          required
        >
      </div>

      <div class="native-field">
        <div class="field-label-row">
          <label class="field-label" for="proposal-quorum">
            Quórum <span aria-hidden="true">*</span>
          </label>
          <div class="quorum-presets">
            {#each QUORUM_PRESETS as preset (preset)}
              <button
                type="button"
                class="preset-btn"
                class:active={quorumPercent === preset}
                onclick={() => {
                  quorumPercent = preset;
                }}
              >
                {preset}%
              </button>
            {/each}
          </div>
        </div>
        <div class="suffix-input-wrap">
          <input
            id="proposal-quorum"
            type="number"
            min="10"
            max="100"
            class="native-input"
            bind:value={quorumPercent}
            required
          >
          <span class="input-suffix" aria-hidden="true">%</span>
        </div>
      </div>
    </div>

    <div class="two-cols">
      <div class="native-field">
        <div class="field-label-row">
          <label class="field-label" for="proposal-deadline">
            Prazo limite <span aria-hidden="true">*</span>
          </label>
          <div class="quorum-presets">
            {#each DEADLINE_PRESETS as preset (preset.days)}
              {@const presetIso = getFutureDateIso(preset.days)}
              <button
                type="button"
                class="preset-btn"
                class:active={deadlineDate === presetIso}
                onclick={() => {
                  deadlineDate = presetIso;
                }}
              >
                {preset.label}
              </button>
            {/each}
          </div>
        </div>
        <input
          id="proposal-deadline"
          type="date"
          class="native-input"
          min={minDeadlineDate}
          max={maxDeadlineDate}
          bind:value={deadlineDate}
          required
        >
      </div>

      <div class="native-field">
        <label class="field-label" for="proposal-deadline-time">
          Hora limite (máx. {MAX_VOTING_DURATION_DAYS} dias) <span aria-hidden="true">*</span>
        </label>
        <input
          id="proposal-deadline-time"
          type="time"
          class="native-input"
          bind:value={deadlineTime}
          required
        >
      </div>
    </div>

    <div class="native-field">
      <div class="field-label-row">
        <label class="field-label" for="proposal-justification">
          Justificação <span aria-hidden="true">*</span>
        </label>
        <span class="char-count">{justification.trim().length} / 240</span>
      </div>
      <textarea
        id="proposal-justification"
        class="native-textarea"
        rows="3"
        maxlength="240"
        placeholder="Ex.: Reduzir a concentração de avaliações na semana 9."
        bind:value={justification}
        required
      ></textarea>
    </div>
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">PRÉ-VISUALIZAÇÃO DA PROPOSTA</span>

    <ProposalLivePreview
      day={proposedDateParts.day}
      month={proposedDateParts.month}
      title={previewTitle}
      meta={previewMeta}
      {currentWeek}
      {currentShortDate}
      {proposedWeek}
      {proposedShortDate}
      {quorumPercent}
      {deadlineShortDate}
      {deadlineTime}
    />

    {#if errorMessage}
      <p class="form-error" role="alert">{errorMessage}</p>
    {/if}

    <div class="modal-actions wide">
      <Button variant="ghost" onclick={handleClose}>Cancelar</Button>
      <Button type="submit">Abrir votação</Button>
    </div>
  {/snippet}
</SplitModal>

<style>
  .two-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
    align-items: end;
  }

  .field-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    min-height: 1.35rem;
  }

  .field-label {
    white-space: nowrap;
  }

  .week-pill {
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .quorum-presets {
    display: inline-flex;
    gap: 0.25rem;
  }

  .preset-btn {
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    border-radius: var(--radius-sm);
    padding: 0.1rem 0.4rem;
    font-size: var(--text-2xs);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .preset-btn:hover {
    border-color: var(--color-border-strong);
    color: var(--color-text);
  }

  .preset-btn.active {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .char-count {
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .native-textarea {
    width: 100%;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    padding: var(--space-3);
    resize: vertical;
    min-height: 5.25rem;
    line-height: 1.45;
    transition: border-color var(--transition-fast);
  }

  .native-textarea::placeholder {
    color: var(--color-text-muted);
  }

  .native-textarea:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  @media (min-width: 640px) {
    .two-cols {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
