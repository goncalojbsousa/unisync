<script lang="ts">
import Button from "$lib/components/ui/Button.svelte";
import SelectInput from "$lib/components/ui/SelectInput.svelte";
import SplitModal from "$lib/components/ui/SplitModal.svelte";
import {
  type AssessmentType,
  type DashboardAssessment,
  formatAssessmentDateParts,
  getSemesterWeekFromDate,
} from "$lib/dashboard/data";
import { createNewProposal, formatShortProposalDate, type ProposalItem } from "$lib/proposals/data";

interface Props {
  open: boolean;
  assessments: DashboardAssessment[];
  authorName: string;
  onClose: () => void;
  onCreate: (proposal: ProposalItem) => void;
}

interface AssessmentCandidate {
  id: string;
  label: string;
  unitAcronym: string;
  unitName: string;
  classScope: string;
  type: AssessmentType;
  date: string;
  time: string;
}

const FALLBACK_CANDIDATES: AssessmentCandidate[] = [
  {
    id: "fallback-sir",
    label: "Teste escrito de SIR · 10 nov. (Sem. 9)",
    unitAcronym: "SIR",
    unitName: "Sistemas de Informação em Rede",
    classScope: "Turma A",
    type: "Teste escrito",
    date: "2025-11-10",
    time: "10:00",
  },
  {
    id: "fallback-redes",
    label: "Teste prático de Redes · 12 nov. (Sem. 9)",
    unitAcronym: "RC",
    unitName: "Redes de Computadores",
    classScope: "Turma A",
    type: "Teste prático",
    date: "2025-11-12",
    time: "14:00",
  },
  {
    id: "fallback-bd",
    label: "Teste escrito de Bases de Dados · 13 nov. (Sem. 9)",
    unitAcronym: "BD",
    unitName: "Bases de Dados",
    classScope: "Turma B",
    type: "Teste escrito",
    date: "2025-11-13",
    time: "09:00",
  },
];

const QUORUM_PRESETS = ["50", "60", "75"] as const;

let { open, assessments, authorName, onClose, onCreate }: Props = $props();

const candidates = $derived<AssessmentCandidate[]>(
  assessments.length > 0
    ? assessments.map((item) => ({
        id: item.id,
        label: `${item.type} de ${item.unitAcronym} · ${formatShortProposalDate(item.date)} (Sem. ${item.week})`,
        unitAcronym: item.unitAcronym,
        unitName: item.unitName,
        classScope: item.classScope,
        type: item.type,
        date: item.date,
        time: item.time || "10:00",
      }))
    : FALLBACK_CANDIDATES
);

const candidateOptions = $derived(
  candidates.map((item) => ({ value: item.id, label: item.label }))
);

let selectedCandidateId = $state("");
let proposedDate = $state("2025-11-24");
let justification = $state("");
let deadlineDate = $state("2025-11-07");
let deadlineTime = $state("18:00");
let quorumPercent = $state("50");
let errorMessage = $state<string | null>(null);

$effect(() => {
  if (open && (!selectedCandidateId || !candidates.some((c) => c.id === selectedCandidateId))) {
    selectedCandidateId = candidates[0]?.id ?? "";
  }
});

const selectedCandidate = $derived(
  candidates.find((item) => item.id === selectedCandidateId) ?? candidates[0] ?? null
);
const currentWeek = $derived(
  selectedCandidate ? getSemesterWeekFromDate(selectedCandidate.date) : 9
);
const proposedWeek = $derived(getSemesterWeekFromDate(proposedDate));
const proposedDateParts = $derived(formatAssessmentDateParts(proposedDate || "2025-11-24"));
const currentShortDate = $derived(
  selectedCandidate ? formatShortProposalDate(selectedCandidate.date) : "10 nov."
);
const proposedShortDate = $derived(formatShortProposalDate(proposedDate || "2025-11-24"));
const deadlineShortDate = $derived(formatShortProposalDate(deadlineDate || "2025-11-07"));

function resetForm() {
  proposedDate = "2025-11-24";
  justification = "";
  deadlineDate = "2025-11-07";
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

  if (!selectedCandidate) {
    errorMessage = "Seleciona uma avaliação para propor alteração.";
    return;
  }
  if (!proposedDate) {
    errorMessage = "Indica a nova data proposta.";
    return;
  }
  if (!justification.trim()) {
    errorMessage = "Escreve uma breve justificação para explicar a proposta à turma.";
    return;
  }
  const parsedQuorum = Number(quorumPercent);
  if (Number.isNaN(parsedQuorum) || parsedQuorum < 10 || parsedQuorum > 100) {
    errorMessage = "O quórum mínimo deve estar entre 10% e 100%.";
    return;
  }

  const proposal = createNewProposal({
    assessmentId: selectedCandidate.id,
    unitAcronym: selectedCandidate.unitAcronym,
    unitName: selectedCandidate.unitName,
    classScope: selectedCandidate.classScope,
    assessmentType: selectedCandidate.type,
    currentDate: selectedCandidate.date,
    currentTime: selectedCandidate.time,
    proposedDate,
    proposedTime: selectedCandidate.time,
    justification,
    deadlineDate: deadlineDate || "2025-11-07",
    deadlineTime: deadlineTime || "18:00",
    quorumPercent: parsedQuorum,
    authorName: authorName || "Delegada",
  });

  onCreate(proposal);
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
    <svg viewBox="0 0 20 20" fill="none">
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
                min="2025-09-15"
                max="2025-12-28"
                bind:value={proposedDate}
                required
              />
            </div>

            <div class="native-field">
              <div class="field-label-row">
                <label class="field-label" for="proposal-quorum">
                  Quórum <span aria-hidden="true">*</span>
                </label>
                <div class="quorum-presets" role="group" aria-label="Atalhos de quórum">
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
                  class="native-input quorum-input"
                  bind:value={quorumPercent}
                  required
                />
                <span class="input-suffix" aria-hidden="true">%</span>
              </div>
            </div>
          </div>

          <div class="two-cols">
            <div class="native-field">
              <label class="field-label" for="proposal-deadline">
                Prazo da votação (data) <span aria-hidden="true">*</span>
              </label>
              <input
                id="proposal-deadline"
                type="date"
                class="native-input"
                bind:value={deadlineDate}
                required
              />
            </div>

            <div class="native-field">
              <label class="field-label" for="proposal-deadline-time">
                Hora limite <span aria-hidden="true">*</span>
              </label>
              <input
                id="proposal-deadline-time"
                type="time"
                class="native-input"
                bind:value={deadlineTime}
                required
              />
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

          <div class="live-card">
            <div class="live-card-top">
              <div class="live-date-box">
                <span class="live-day">{proposedDateParts.day}</span>
                <span class="live-month">{proposedDateParts.month}</span>
              </div>

              <div class="live-info">
                <strong class="live-title">
                  {#if selectedCandidate}
                    Mover {selectedCandidate.type.toLowerCase()} de {selectedCandidate.unitAcronym}
                  {:else}
                    Nova proposta de data
                  {/if}
                </strong>
                <span class="live-meta">
                  {selectedCandidate?.classScope ?? "Turma A"} · Por {authorName || "Delegada"}
                </span>
              </div>
            </div>

            <div class="move-strip">
              <div class="move-step">
                <span class="move-kicker">ATUAL · SEM. {currentWeek}</span>
                <strong class="move-date">{currentShortDate}</strong>
              </div>
              <span class="move-arrow" aria-hidden="true">→</span>
              <div class="move-step is-target">
                <span class="move-kicker">PROPOSTA · SEM. {proposedWeek}</span>
                <strong class="move-date">{proposedShortDate}</strong>
              </div>
            </div>

            <div class="live-card-status">
              <span class="open-pill">Votação aberta</span>
              <span class="status-text">
                Quórum {quorumPercent || "50"}% · até {deadlineShortDate}, {deadlineTime || "18:00"}
              </span>
            </div>
          </div>

          <div class="notice-card">
            <svg class="notice-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.6" />
              <path
                d="M10 9.2V13.5"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
              />
              <circle cx="10" cy="6.6" r="0.95" fill="currentColor" />
            </svg>
            <div class="notice-copy">
              <strong>A alteração da data depende do docente.</strong>
              <p>Após atingir quórum e aprovação, a proposta é submetida para validação.</p>
            </div>
          </div>

          {#if errorMessage}
            <p class="form-error" role="alert">{errorMessage}</p>
          {/if}

          <div class="modal-actions">
            <Button variant="ghost" onclick={handleClose}>Cancelar</Button>
            <Button type="submit">Abrir votação</Button>
          </div>
  {/snippet}
</SplitModal>

<style>
  .pane-kicker {
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .two-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
    align-items: end;
  }

  .native-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .field-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    min-height: 1.35rem;
  }

  .field-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    white-space: nowrap;
  }

  .week-pill {
    padding: 0.1rem 0.45rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: 0.6875rem;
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
    font-size: 0.65rem;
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
    font-size: 0.6875rem;
    color: var(--color-text-muted);
  }

  .native-input,
  .native-textarea {
    width: 100%;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    transition: border-color var(--transition-fast);
  }

  .native-input {
    height: var(--control-height);
    padding: 0 var(--space-3);
  }

  .native-textarea {
    padding: var(--space-3);
    resize: vertical;
    min-height: 5.25rem;
    line-height: 1.45;
  }

  .native-input::placeholder,
  .native-textarea::placeholder {
    color: var(--color-text-muted);
  }

  .native-input:focus,
  .native-textarea:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .suffix-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .quorum-input {
    padding-right: 2rem;
    -moz-appearance: textfield;
    appearance: textfield;
  }

  .quorum-input::-webkit-outer-spin-button,
  .quorum-input::-webkit-inner-spin-button {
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

  /* Pré-visualização ao vivo */
  .live-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    overflow: hidden;
  }

  .live-card-top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .live-date-box {
    width: 3.1rem;
    padding: 0.45rem 0.35rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    flex-shrink: 0;
  }

  .live-day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .live-month {
    font-size: 0.625rem;
    font-weight: 700;
    color: var(--color-primary);
    letter-spacing: 0.05em;
  }

  .live-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .live-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .live-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
  }

  .move-strip {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
  }

  .move-step {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .move-kicker {
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: var(--color-text-muted);
  }

  .move-date {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .move-step.is-target .move-date {
    color: var(--color-warning);
  }

  .move-arrow {
    font-size: var(--text-sm);
    font-weight: 800;
    color: var(--color-text-muted);
  }

  .live-card-status {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
    flex-wrap: wrap;
  }

  .open-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .status-text {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .notice-card {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .notice-icon {
    width: 1.15rem;
    height: 1.15rem;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .notice-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    font-size: var(--text-xs);
    line-height: 1.4;
  }

  .notice-copy p {
    margin: 0;
    opacity: 0.9;
  }

  .form-error {
    margin: 0;
    padding: var(--space-3);
    border-radius: var(--radius-md);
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
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-3);
  }

  @media (min-width: 640px) {
    .two-cols {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
