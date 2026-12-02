<script lang="ts">
  import { formatWeekdayDate as shortDate } from "$lib/calendar/week";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import {
    formatShortProposalDate,
    getProposalMinQuorumVotes,
    getProposalTotalVotes,
    getVoteChoiceLabel,
    type ProposalItem,
    type ProposalVoteChoice,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem | null;
    currentIndex?: number;
    totalCount?: number;
    pendingAssessments?: DashboardAssessment[];
    concludedCount?: number;
    onPrev?: () => void;
    onNext?: () => void;
    onVote?: (choice: ProposalVoteChoice) => void;
    onOpenProposal?: () => void;
    onViewConcluded?: () => void;
  }

  let {
    proposal,
    currentIndex = 0,
    totalCount = 0,
    pendingAssessments = [],
    concludedCount = 0,
    onPrev,
    onNext,
    onVote,
    onOpenProposal,
    onViewConcluded,
  }: Props = $props();

  const totalVotes = $derived(proposal ? getProposalTotalVotes(proposal) : 0);
  const minQuorum = $derived(proposal ? getProposalMinQuorumVotes(proposal) : 0);
  const eligible = $derived(Math.max(1, proposal?.eligibleVotersCount ?? 1));
  const participation = $derived(Math.round((totalVotes / eligible) * 100));
  const share = (votes: number) => `${Math.min(100, (votes / eligible) * 100)}%`;
</script>

<aside class="panel" aria-label="Votação aberta">
  {#if proposal}
    <div class="p-top">
      <MonoLabel tone="mid" dot>Votação aberta</MonoLabel>
      <span class="deadline">
        Fecha {formatShortProposalDate(proposal.deadlineDate, proposal.deadlineTime)}
      </span>
    </div>

    {#if totalCount > 1}
      <div class="pager num">
        <button type="button" aria-label="Proposta anterior" onclick={onPrev}>‹</button>
        <span>{currentIndex + 1} / {totalCount}</span>
        <button type="button" aria-label="Proposta seguinte" onclick={onNext}>›</button>
      </div>
    {/if}

    <h2>{proposal.title}</h2>
    {#if proposal.justification}
      <p class="why">{proposal.justification}</p>
    {/if}
    <p class="by">Proposta de {proposal.authorName}, {proposal.authorRole.toLowerCase()}</p>

    <div class="move">
      <div class="old">
        <MonoLabel>Agora</MonoLabel>
        <strong>{shortDate(proposal.currentDate)}</strong>
      </div>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M4 10h11M11 6l4 4-4 4"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <div class="new">
        <MonoLabel>Proposta</MonoLabel>
        <strong>{shortDate(proposal.proposedDate)}</strong>
      </div>
    </div>

    <div class="tally">
      <div class="tally-h num">
        <span>Participação da turma</span>
        <span><b>{totalVotes}</b> / {proposal.eligibleVotersCount} ({participation}%)</span>
      </div>
      <div
        class="track"
        role="img"
        aria-label={`${proposal.votesFor} a favor, ${proposal.votesAgainst} contra, ${proposal.votesAbstain} abstenções, de ${proposal.eligibleVotersCount} alunos`}
      >
        <span class="for" style={`width: ${share(proposal.votesFor)};`}></span>
        <span class="against" style={`width: ${share(proposal.votesAgainst)};`}></span>
        <span class="abstain" style={`width: ${share(proposal.votesAbstain)};`}></span>
        <i class="q" style={`left: ${proposal.quorumPercent}%;`}></i>
      </div>
      <p class="num">
        <span>
          <b>{proposal.votesFor}</b> a favor · {proposal.votesAgainst} contra ·
          {proposal.votesAbstain}
          {proposal.votesAbstain === 1 ? "abstenção" : "abstenções"}
        </span>
        <span class="quorum">quórum {minQuorum}</span>
      </p>
    </div>

    {#if onVote}
      <div class="vote">
        <div class="vote-main">
          <Button
            variant={proposal.userVote === "for" ? "primary" : "dark"}
            size="lg"
            fullWidth
            onclick={() => onVote?.("for")}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            Votar a favor
          </Button>
        </div>
        <Button
          variant={proposal.userVote === "against" ? "dark" : "ghost"}
          size="lg"
          fullWidth
          onclick={() => onVote?.("against")}
        >
          Contra
        </Button>
        <Button
          variant={proposal.userVote === "abstain" ? "dark" : "ghost"}
          size="lg"
          fullWidth
          onclick={() => onVote?.("abstain")}
        >
          Abstenção
        </Button>
      </div>
      <p class="my-vote">O teu voto: <b>{getVoteChoiceLabel(proposal.userVote)}</b></p>
    {/if}
  {:else}
    <div class="p-top">
      <MonoLabel>Votações</MonoLabel>
      <MonoLabel>Nenhuma aberta</MonoLabel>
    </div>
    <h2>Sem votações abertas</h2>
    <p class="why">
      Quando uma semana ficar sobrecarregada, a turma pode propor mudar uma avaliação de data.
    </p>
    {#if onOpenProposal}
      <div class="vote single">
        <Button variant="dark" size="lg" fullWidth onclick={onOpenProposal}>Abrir votação</Button>
      </div>
    {/if}
  {/if}

  <div class="pend">
    {#if pendingAssessments.length > 0}
      <div class="pend-h">
        <MonoLabel>Por confirmar</MonoLabel>
        <MonoLabel>
          {pendingAssessments.length}
          {pendingAssessments.length === 1 ? "data" : "datas"}
        </MonoLabel>
      </div>
      {#each pendingAssessments as item (item.id)}
        <div class="pend-i">
          <strong>{item.title} · {item.unitAcronym}</strong>
          <span>{shortDate(item.date)}</span>
        </div>
      {/each}
    {/if}

    {#if onViewConcluded && concludedCount > 0}
      <button type="button" class="concluded" onclick={onViewConcluded}>
        Ver votações concluídas ({concludedCount}) →
      </button>
    {/if}
  </div>
</aside>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    padding: 1.75rem var(--space-5) 7rem;
    background-color: var(--color-bg-subtle);
    border-top: 1px solid var(--color-border);
  }

  .p-top,
  .pend-h {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    padding-bottom: 0.875rem;
    border-bottom: 1px solid var(--color-border);
  }

  .pend-h {
    padding-bottom: 0.625rem;
  }

  .deadline {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  .pager {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-4);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .pager button {
    width: 1.75rem;
    height: 1.75rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    font-size: var(--text-base);
    line-height: 1;
    transition: transform var(--transition-press);
  }

  .pager button:active {
    transform: var(--press-scale);
  }

  h2 {
    margin: var(--space-6) 0 0;
    font-size: 1.6875rem;
    line-height: 1.15;
    letter-spacing: -0.03em;
    font-weight: 800;
    text-wrap: balance;
  }

  .why {
    margin: var(--space-3) 0 0;
    font-size: 0.90625rem;
    line-height: 1.55;
    color: var(--color-text-secondary);
  }

  .by {
    margin: 0.625rem 0 0;
    font-size: 0.8125rem;
    color: var(--color-text-muted);
  }

  .move {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    gap: var(--space-3);
    margin-top: 1.625rem;
    padding: var(--space-4) 0;
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
  }

  .move strong {
    display: block;
    margin-top: 6px;
    font-size: 1.0625rem;
    font-weight: 800;
    letter-spacing: -0.01em;
  }

  .move .old strong {
    color: var(--color-text-muted);
    font-weight: 600;
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
  }

  .move .new {
    text-align: right;
  }

  .move svg {
    width: 1.125rem;
    height: 1.125rem;
    margin-bottom: 3px;
    color: var(--color-primary);
  }

  .tally {
    margin-top: 1.375rem;
  }

  .tally-h {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .tally-h b,
  .tally p b {
    color: var(--color-text);
  }

  .track {
    position: relative;
    display: flex;
    gap: 2px;
    height: 6px;
    margin-top: 0.625rem;
    border-radius: 2px;
    background-color: var(--color-border);
  }

  .track span {
    height: 100%;
    border-radius: 1px;
    transition: width 300ms var(--ease-out);
  }

  .track .for {
    background-color: var(--color-load-low);
  }

  .track .against {
    background-color: var(--color-load-high);
  }

  .track .abstain {
    background-color: var(--color-text-decor);
  }

  .track .q {
    position: absolute;
    top: -4px;
    bottom: -4px;
    width: 2px;
    background-color: var(--color-text);
  }

  .tally p {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    margin: 0.625rem 0 0;
    font-size: 0.84375rem;
    color: var(--color-text-secondary);
  }

  .quorum {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .vote {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.625rem;
    margin-top: var(--space-6);
  }

  .vote-main,
  .vote.single {
    grid-column: 1 / -1;
  }

  .vote-main :global(.btn) {
    height: 3.125rem;
  }

  .my-vote {
    margin: 0.625rem 0 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .my-vote b {
    color: var(--color-text);
  }

  .pend {
    margin-top: auto;
    padding-top: var(--space-10);
  }

  .pend-i {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-3);
    padding: 0.8125rem 0;
    border-bottom: 1px solid var(--color-border);
  }

  .pend-i strong {
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .pend-i span {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .concluded {
    margin-top: var(--space-5);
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
    .pager button:hover {
      background-color: var(--color-bg-subtle);
    }

    .concluded:hover {
      text-decoration-color: var(--color-text);
    }
  }

  @media (min-width: 960px) {
    .panel {
      padding: 1.875rem var(--space-8) var(--space-8);
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }
  }
</style>
