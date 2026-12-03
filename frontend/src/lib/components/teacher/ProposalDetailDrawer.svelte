<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import {
    formatShortProposalDate,
    getProposalMinQuorumVotes,
    getProposalStatusLabel,
    getProposalTotalVotes,
    type ProposalItem,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem | null;
    deciding?: boolean;
    onClose: () => void;
    onDecide: (id: string, approved: boolean, note?: string) => void;
  }

  let { proposal, deciding = false, onClose, onDecide }: Props = $props();

  let teacherNote = $state("");
  let lastProposalId = $state<string | null>(null);

  $effect(() => {
    const nextId = proposal?.id ?? null;
    if (nextId !== lastProposalId) {
      lastProposalId = nextId;
      teacherNote = "";
    }
  });

  function handleKeydown(event: KeyboardEvent) {
    if (proposal && event.key === "Escape") {
      onClose();
    }
  }

  const canDecide = $derived(
    proposal !== null && (proposal.status === "open" || proposal.status === "approved")
  );
  const totalVotes = $derived(proposal ? getProposalTotalVotes(proposal) : 0);
  const minQuorum = $derived(proposal ? getProposalMinQuorumVotes(proposal) : 0);
  const quorumReached = $derived(proposal !== null && totalVotes >= minQuorum);

  const forPercent = $derived(
    proposal && totalVotes > 0 ? Math.round((proposal.votesFor / totalVotes) * 100) : 0
  );
  const againstPercent = $derived(
    proposal && totalVotes > 0 ? Math.round((proposal.votesAgainst / totalVotes) * 100) : 0
  );
  const abstainPercent = $derived(
    proposal && totalVotes > 0 ? Math.max(0, 100 - forPercent - againstPercent) : 0
  );

  const statusDescription = $derived.by(() => {
    if (!proposal) return "";
    switch (proposal.status) {
      case "open":
        return "A votação ainda decorre na turma, mas podes aceitar ou rejeitar diretamente a proposta.";
      case "approved":
        return "A turma aprovou esta proposta com quórum. Aguarda a tua decisão final.";
      case "confirmed_by_teacher":
        return "Proposta aceite pelo docente. A avaliação foi atualizada e marcada como oficial.";
      case "declined_by_teacher":
        return "Proposta recusada pelo docente. A avaliação mantém a data anterior.";
      case "rejected":
        return "A proposta foi rejeitada pela turma na votação.";
      case "expired":
        return "O prazo terminou sem atingir o quórum mínimo de participação.";
    }
  });
</script>

<svelte:window onkeydown={handleKeydown} />

{#if proposal}
  <button
    type="button"
    class="drawer-backdrop"
    aria-label="Fechar detalhes da proposta"
    onclick={onClose}
  ></button>

  <div class="drawer" role="dialog" aria-modal="true" aria-label={`Detalhes de ${proposal.title}`}>
    <header class="drawer-header">
      <div class="header-top">
        <span class="header-kicker">DETALHES DA PROPOSTA</span>

        <button type="button" class="close-btn" aria-label="Fechar" onclick={onClose}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <div class="header-identity">
        <span class="unit-badge">{proposal.unitAcronym}</span>
        <div class="header-copy">
          <h3 class="drawer-title">{proposal.title}</h3>
          <p class="drawer-sub">{proposal.unitName} · {proposal.classScope}</p>
        </div>
      </div>
    </header>

    <div class="drawer-body">
      <div class="status-banner status-{proposal.status}">
        <strong class="status-title">{getProposalStatusLabel(proposal.status)}</strong>
        <p class="status-desc">{statusDescription}</p>
      </div>

      <div class="move-strip">
        <div class="move-col">
          <span class="move-label">Data atual · Sem. {proposal.currentWeek}</span>
          <strong class="move-val">
            {formatShortProposalDate(proposal.currentDate, proposal.currentTime)}
          </strong>
        </div>
        <span class="move-arrow" aria-hidden="true">→</span>
        <div class="move-col">
          <span class="move-label">Proposta · Sem. {proposal.proposedWeek}</span>
          <strong class="move-val">
            {formatShortProposalDate(proposal.proposedDate, proposal.proposedTime)}
          </strong>
        </div>
      </div>

      <section class="info-block" aria-labelledby="proposal-justification-label">
        <span id="proposal-justification-label" class="section-kicker">JUSTIFICAÇÃO DA TURMA</span>
        <p class="justification-quote">“{proposal.justification}”</p>
      </section>

      <section class="info-block" aria-labelledby="proposal-votes-label">
        <div class="votes-head">
          <span id="proposal-votes-label" class="section-kicker">RESULTADO DA VOTAÇÃO</span>
          <span class="quorum-pill">
            {quorumReached ? "Quórum atingido" : `Mín. ${minQuorum} votos`}
          </span>
        </div>

        <strong class="votes-total"
          >{totalVotes} de {proposal.eligibleVotersCount} estudantes</strong
        >

        <div class="vote-bar" role="img" aria-label={`${forPercent}% a favor`}>
          {#if forPercent > 0}
            <div class="vb-for" style={`width: ${forPercent}%;`}></div>
          {/if}
          {#if againstPercent > 0}
            <div class="vb-against" style={`width: ${againstPercent}%;`}></div>
          {/if}
          {#if abstainPercent > 0}
            <div class="vb-abstain" style={`width: ${abstainPercent}%;`}></div>
          {/if}
        </div>

        <p class="votes-breakdown">
          {proposal.votesFor} a favor ({forPercent}%) · {proposal.votesAgainst} contra ·
          {proposal.votesAbstain} abstenções
        </p>
      </section>

      <dl class="meta-grid">
        <div class="meta-item">
          <dt class="meta-label">APRESENTADA POR</dt>
          <dd class="meta-value">{proposal.authorName} · {proposal.authorRole}</dd>
        </div>
        <div class="meta-item">
          <dt class="meta-label">PRAZO DA VOTAÇÃO</dt>
          <dd class="meta-value">
            {formatShortProposalDate(proposal.deadlineDate, proposal.deadlineTime)}
          </dd>
        </div>
      </dl>

      {#if proposal.teacherDecisionNote}
        <section class="info-block" aria-labelledby="proposal-note-label">
          <span id="proposal-note-label" class="section-kicker">NOTA DO DOCENTE</span>
          <p class="teacher-note-saved">{proposal.teacherDecisionNote}</p>
        </section>
      {/if}

      {#if canDecide}
        <div class="note-field">
          <label class="section-kicker" for="teacher-decision-note">
            NOTA PARA A TURMA (OPCIONAL)
          </label>
          <textarea
            id="teacher-decision-note"
            class="note-textarea"
            rows="3"
            placeholder="Ex.: Nova data confirmada no Moodle para aliviar a semana 9."
            bind:value={teacherNote}
          ></textarea>
        </div>
      {/if}
    </div>

    {#if canDecide}
      <footer class="drawer-footer">
        <Button
          variant="danger"
          size="sm"
          loading={deciding}
          onclick={() => onDecide(proposal.id, false, teacherNote)}
        >
          Rejeitar
        </Button>
        <Button
          variant="primary"
          size="sm"
          loading={deciding}
          onclick={() => onDecide(proposal.id, true, teacherNote)}
        >
          Aceitar proposta
        </Button>
      </footer>
    {/if}
  </div>
{/if}

<style>
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    border: none;
    background-color: var(--color-backdrop);
    backdrop-filter: blur(2px);
    padding: 0;
  }

  .drawer {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 50;
    max-height: 90vh;
    background-color: var(--color-surface);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    box-shadow: var(--shadow-modal);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .drawer-header {
    padding: var(--space-5);
    border-bottom: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .header-kicker,
  .section-kicker {
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .close-btn {
    width: 2rem;
    height: 2rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .close-btn:hover {
    background-color: var(--color-surface-card);
    color: var(--color-text);
  }

  .close-btn svg {
    width: 0.95rem;
    height: 0.95rem;
  }

  .header-identity {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .unit-badge {
    padding: 0.4rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-primary-soft);
    color: var(--color-primary-text);
    font-size: var(--text-xs);
    font-weight: 800;
    flex-shrink: 0;
  }

  .header-copy {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
  }

  .drawer-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-text);
    line-height: 1.3;
  }

  .drawer-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .drawer-body {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .status-banner {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface-card);
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .status-banner.status-open,
  .status-banner.status-approved {
    background-color: var(--color-primary-soft);
    border-color: var(--color-primary-border);
  }

  .status-banner.status-confirmed_by_teacher {
    background-color: var(--color-tint-green-bg);
    border-color: var(--color-border);
  }

  .status-banner.status-declined_by_teacher,
  .status-banner.status-rejected {
    background-color: var(--color-danger-bg);
    border-color: var(--color-danger-border);
  }

  .status-title {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .status-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.45;
  }

  .move-strip {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
  }

  .move-col {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .move-label {
    font-size: var(--text-eyebrow);
    color: var(--color-text-muted);
    font-weight: 600;
  }

  .move-val {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .move-arrow {
    color: var(--color-text-muted);
    font-weight: 700;
  }

  .info-block {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .justification-quote,
  .teacher-note-saved {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    font-size: var(--text-sm);
    color: var(--color-text);
    line-height: 1.5;
  }

  .votes-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .quorum-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-eyebrow);
    font-weight: 700;
  }

  .votes-total {
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-text);
  }

  .vote-bar {
    width: 100%;
    height: 0.55rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-bg-subtle);
    overflow: hidden;
    display: flex;
  }

  .vb-for {
    background-color: var(--color-success);
  }

  .vb-against {
    background-color: var(--color-danger);
  }

  .vb-abstain {
    background-color: var(--color-border-strong);
  }

  .votes-breakdown {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .meta-grid {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border-subtle);
  }

  .meta-item {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .meta-label {
    font-size: var(--text-eyebrow);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .meta-value {
    margin: 0;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text);
  }

  .note-field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .note-textarea {
    width: 100%;
    padding: 0.65rem 0.8rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-family: inherit;
    font-size: var(--text-sm);
    resize: vertical;
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .note-textarea:focus {
    border-color: var(--color-border-focus);
  }

  .drawer-footer {
    padding: var(--space-4) var(--space-5);
    border-top: 1px solid var(--color-border-subtle);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
    background-color: var(--color-surface);
  }

  @media (min-width: 720px) {
    .drawer {
      top: 0;
      left: auto;
      bottom: 0;
      width: min(29rem, 100vw);
      max-height: 100vh;
      border-radius: var(--radius-lg) 0 0 var(--radius-lg);
    }
  }
</style>
