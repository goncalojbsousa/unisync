<script lang="ts">
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";
  import {
    type ElectionItem,
    formatElectionCountdown,
    formatElectionDateTime,
    formatPercentPt,
  } from "$lib/elections/service";

  interface Props {
    election: ElectionItem;
    currentUserId: string | null;
    canManage: boolean;
    isVoting: boolean;
    isNominating: boolean;
    isClosing: boolean;
    onVote: (candidateUserId: string) => Promise<void> | void;
    onNominate: (pitch: string) => Promise<void> | void;
    onCloseElection: () => Promise<void> | void;
  }

  let {
    election,
    currentUserId,
    canManage,
    isVoting,
    isNominating,
    isClosing,
    onVote,
    onNominate,
    onCloseElection,
  }: Props = $props();

  let selectedCandidateId = $state("");
  let isChangingVote = $state(false);
  let showNominateForm = $state(false);
  let pitch = $state("");

  $effect(() => {
    selectedCandidateId = election.myVote?.candidateUserId ?? election.candidates[0]?.userId ?? "";
    isChangingVote = false;
  });

  const votedCandidate = $derived(
    election.myVote
      ? (election.candidates.find((c) => c.userId === election.myVote?.candidateUserId) ?? null)
      : null
  );
  const isAlreadyCandidate = $derived(
    Boolean(currentUserId && election.candidates.some((c) => c.userId === currentUserId))
  );
  const showVoteRecorded = $derived(Boolean(votedCandidate && !isChangingVote));

  async function handleConfirmVote() {
    if (!selectedCandidateId) return;
    await onVote(selectedCandidateId);
    isChangingVote = false;
  }

  async function handleSubmitNomination(event: SubmitEvent) {
    event.preventDefault();
    if (!pitch.trim()) return;
    await onNominate(pitch.trim());
    pitch = "";
    showNominateForm = false;
  }
</script>

<div class="panel-top">
  <MonoLabel tone="mid" dot>Eleição aberta</MonoLabel>
  <span class="deadline">{formatElectionCountdown(election.deadlineAt, election.status)}</span>
</div>

{#if showVoteRecorded && votedCandidate}
  <h2>O teu voto conta.</h2>
  <p class="description">
    A tua escolha ficou guardada. Os resultados finais aparecem no encerramento.
  </p>

  <div class="voted-box">
    <span class="avatar" aria-hidden="true"
      ><Avatar name={votedCandidate.name} image={votedCandidate.image} /></span
    >
    <div>
      <MonoLabel tone="calm">O teu voto</MonoLabel>
      <strong>{votedCandidate.name}</strong>
      <span class="meta-mono">N.º {votedCandidate.studentNumber}</span>
    </div>
  </div>

  <div class="action-stack">
    <Button
      variant="ghost"
      size="lg"
      fullWidth
      onclick={() => {
        selectedCandidateId = votedCandidate.userId;
        isChangingVote = true;
      }}
    >
      Alterar voto
    </Button>
  </div>
{:else}
  <h2>Eleição do delegado</h2>
  <p class="description">
    {#if election.canParticipate}
      Escolhe quem vai representar a turma. Podes alterar o voto até ao prazo.
    {:else}
      Só os alunos do {election.curricularYear}.º ano de {election.courseName} podem votar.
    {/if}
  </p>

  {#if election.candidates.length === 0}
    <p class="empty-note">
      Ainda sem candidatos.
      {election.canParticipate ? "Candidata-te abaixo para abrir a votação." : ""}
    </p>
  {:else}
    <div class="candidates">
      {#each election.candidates as candidate (candidate.userId)}
        {@const isSelected = election.canParticipate && candidate.userId === selectedCandidateId}
        <button
          type="button"
          class="candidate-option"
          class:selected={isSelected}
          aria-pressed={isSelected}
          disabled={!election.canParticipate}
          onclick={() => {
            selectedCandidateId = candidate.userId;
          }}
        >
          <div class="candidate-header">
            <span class="avatar small" aria-hidden="true"
              ><Avatar name={candidate.name} image={candidate.image} /></span
            >
            <div class="candidate-identity">
              <strong>{candidate.name}</strong>
              <span class="meta-mono">N.º {candidate.studentNumber}</span>
            </div>
            <span class="radio-indicator" class:checked={isSelected} aria-hidden="true"></span>
          </div>
          {#if candidate.pitch}
            <p class="candidate-pitch">{candidate.pitch}</p>
          {/if}
        </button>
      {/each}
    </div>

    {#if election.canParticipate}
      <div class="action-stack">
        <Button
          variant="dark"
          size="lg"
          fullWidth
          disabled={!selectedCandidateId}
          loading={isVoting}
          onclick={handleConfirmVote}
        >
          Confirmar voto
        </Button>
        {#if isChangingVote}
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            onclick={() => {
              isChangingVote = false;
            }}
          >
            Cancelar alteração
          </Button>
        {/if}
      </div>
    {/if}
  {/if}

  {#if election.canParticipate && !isAlreadyCandidate}
    <div class="nominate-section">
      {#if showNominateForm}
        <form class="nominate-form" onsubmit={handleSubmitNomination}>
          <TextInput
            id="turma-self-pitch"
            label="Apresentação da candidatura"
            placeholder="Ex.: Articular datas de avaliação com os docentes."
            required
            bind:value={pitch}
          />
          <div class="nominate-actions">
            <Button
              variant="ghost"
              size="sm"
              onclick={() => {
                showNominateForm = false;
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" loading={isNominating}>Candidatar-me</Button>
          </div>
        </form>
      {:else}
        <button
          type="button"
          class="text-link-button"
          onclick={() => {
            showNominateForm = true;
          }}
        >
          + Candidatar-me a delegado(a)
        </button>
      {/if}
    </div>
  {/if}
{/if}

<div class="participation">
  <div class="participation-header num">
    <span>Participação da turma</span>
    <span>
      <b>{election.totalVotes}</b> / {election.eligibleVotersCount}
      ({formatPercentPt(election.participationPercent)})
    </span>
  </div>
  <div class="progress-track" aria-hidden="true">
    <span
      class="progress-fill"
      style={`width: ${Math.min(100, election.participationPercent)}%;`}
    ></span>
  </div>
  <p class="deadline-note">Fecha em {formatElectionDateTime(election.deadlineAt)}</p>
</div>

{#if canManage}
  <div class="panel-footer">
    <Button variant="ghost" size="sm" fullWidth loading={isClosing} onclick={onCloseElection}>
      Encerrar eleição agora
    </Button>
  </div>
{/if}

<style>
  .panel-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
    padding-bottom: 0.875rem;
    border-bottom: 1px solid var(--color-border);
  }

  .deadline {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  h2 {
    margin: var(--space-6) 0 0;
    font-size: 1.625rem;
    line-height: 1.15;
    letter-spacing: -0.03em;
    font-weight: 800;
    text-wrap: balance;
  }

  .description {
    margin: var(--space-3) 0 0;
    font-size: 0.90625rem;
    line-height: 1.55;
    color: var(--color-text-secondary);
  }

  .empty-note {
    margin: var(--space-5) 0 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .candidates {
    margin-top: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .candidate-option {
    width: 100%;
    text-align: left;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .candidate-option.selected {
    background-color: var(--color-primary-soft);
    border-color: var(--color-primary);
  }

  .candidate-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .avatar {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .avatar.small {
    width: 2rem;
    height: 2rem;
    font-size: var(--text-2xs);
  }

  .candidate-identity {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .candidate-identity strong {
    font-size: var(--text-sm);
    font-weight: 750;
  }

  .meta-mono {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .radio-indicator {
    width: 1rem;
    height: 1rem;
    margin-left: auto;
    border-radius: var(--radius-pill);
    border: 2px solid var(--color-border-strong);
    background-color: var(--color-surface);
    position: relative;
    flex-shrink: 0;
  }

  .radio-indicator.checked {
    border-color: var(--color-text);
  }

  .radio-indicator.checked::after {
    content: "";
    position: absolute;
    inset: 2px;
    border-radius: var(--radius-pill);
    background-color: var(--color-text);
  }

  .candidate-pitch {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.45;
  }

  .voted-box {
    margin-top: var(--space-5);
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-load-low-bg);
  }

  .voted-box strong {
    display: block;
    margin-top: 2px;
    font-size: var(--text-sm);
    font-weight: 800;
  }

  .action-stack {
    margin-top: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .nominate-section {
    margin-top: var(--space-4);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
  }

  .nominate-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .nominate-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  .participation {
    margin-top: var(--space-6);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .participation-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-2);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .participation-header b {
    color: var(--color-text);
  }

  .progress-track {
    height: 6px;
    border-radius: 2px;
    background-color: var(--color-border);
    overflow: hidden;
  }

  .progress-fill {
    display: block;
    height: 100%;
    border-radius: 2px;
    background-color: var(--color-primary);
    transition: width 300ms var(--ease-out);
  }

  .deadline-note {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .panel-footer {
    margin-top: auto;
    padding-top: var(--space-8);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .text-link-button {
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-text-decor);
    text-underline-offset: 4px;
  }

  @media (hover: hover) and (pointer: fine) {
    .candidate-option:not(.selected):hover {
      border-color: var(--color-border-strong);
    }

    .text-link-button:hover {
      text-decoration-color: var(--color-text);
    }
  }
</style>
