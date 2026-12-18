<script lang="ts">
  import { onMount } from "svelte";
  import { formatWeekdayDate as shortDate } from "$lib/calendar/week";
  import ProposalAuthorAvatar from "$lib/components/proposals/ProposalAuthorAvatar.svelte";
  import ProposalMove from "$lib/components/proposals/ProposalMove.svelte";
  import ProposalTally from "$lib/components/proposals/ProposalTally.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import {
    formatProposalCountdown,
    getProposalTotalVotes,
    getVoteChoiceLabel,
    type ProposalItem,
    type ProposalVoteChoice,
  } from "$lib/proposals/data";
  import { formatShortDateTime } from "$lib/utils/dates";

  interface Props {
    proposal: ProposalItem | null;
    currentIndex: number;
    totalCount: number;
    pendingAssessments: DashboardAssessment[];
    concludedCount: number;
    canClose: boolean;
    isClosing: boolean;
    onPrev: () => void;
    onNext: () => void;
    onVote: (choice: ProposalVoteChoice) => void;
    onCloseProposal: () => void;
    /** Só existe para quem pode abrir votações. */
    onOpenProposal?: () => void;
    onSelectPending: (assessment: DashboardAssessment) => void;
    onViewConcluded: () => void;
  }

  let {
    proposal,
    currentIndex,
    totalCount,
    pendingAssessments,
    concludedCount,
    canClose,
    isClosing,
    onPrev,
    onNext,
    onVote,
    onCloseProposal,
    onOpenProposal,
    onSelectPending,
    onViewConcluded,
  }: Props = $props();

  let nowMs = $state(Date.now());
  let confirmingClose = $state(false);

  onMount(() => {
    const timer = setInterval(() => {
      nowMs = Date.now();
    }, 30_000);
    return () => clearInterval(timer);
  });

  $effect(() => {
    void proposal?.id;
    confirmingClose = false;
  });

  const totalVotes = $derived(proposal ? getProposalTotalVotes(proposal) : 0);
  const countdownLabel = $derived(
    proposal ? formatProposalCountdown(proposal.deadlineAt, nowMs) : ""
  );
</script>

<aside class="panel" aria-label="Votação aberta">
  {#if proposal}
    <div class="p-top">
      <MonoLabel tone="mid" dot>Votação aberta</MonoLabel>
      <span class="deadline" title={`Prazo: ${formatShortDateTime(proposal.deadlineAt)}`}>
        {countdownLabel}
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
    <p class="by">
      <ProposalAuthorAvatar {proposal} /> Proposta de {proposal.authorName},
      {proposal.authorRole.toLowerCase()}
    </p>

    <ProposalMove {proposal} />

    <ProposalTally {proposal} label="Participação da turma" />

    <div class="vote">
      <div class="vote-main">
        <Button
          variant={proposal.userVote === "for" ? "primary" : "dark"}
          size="lg"
          fullWidth
          onclick={() => onVote("for")}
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
        onclick={() => onVote("against")}
      >
        Contra
      </Button>
      <Button
        variant={proposal.userVote === "abstain" ? "dark" : "ghost"}
        size="lg"
        fullWidth
        onclick={() => onVote("abstain")}
      >
        Abstenção
      </Button>
    </div>
    <p class="my-vote">O teu voto: <b>{getVoteChoiceLabel(proposal.userVote)}</b></p>

    {#if canClose}
      <div class="admin-close">
        {#if confirmingClose}
          <p class="close-warning">
            Encerrar agora apura o resultado com os {totalVotes}
            {totalVotes === 1 ? "voto atual" : "votos atuais"}.
          </p>
          <div class="close-confirm-row">
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              disabled={isClosing}
              onclick={() => {
                confirmingClose = false;
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="dark"
              size="sm"
              fullWidth
              loading={isClosing}
              onclick={() => {
                confirmingClose = false;
                onCloseProposal();
              }}
            >
              Confirmar
            </Button>
          </div>
        {:else}
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            disabled={isClosing}
            onclick={() => {
              confirmingClose = true;
            }}
          >
            Encerrar votação agora
          </Button>
        {/if}
      </div>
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
        {@const label = item.title.startsWith(item.unitAcronym)
          ? item.title
          : `${item.title} · ${item.unitAcronym}`}
        <button type="button" class="pend-i" onclick={() => onSelectPending(item)}>
          <strong>{label}</strong>
          <span class="pend-right">
            <span>{shortDate(item.date)}</span>
            <span class="pend-arrow" aria-hidden="true">›</span>
          </span>
        </button>
      {/each}
    {/if}

    {#if concludedCount > 0}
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

  .admin-close {
    margin-top: var(--space-4);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .close-warning {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    line-height: 1.45;
  }

  .close-confirm-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-2);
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
    width: calc(100% + var(--space-4));
    margin: 0 calc(var(--space-2) * -1);
    padding: 0.8125rem var(--space-2);
    border: 0;
    border-bottom: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: transparent;
    text-align: left;
    cursor: pointer;
    transition: background-color var(--transition-fast);
  }

  .pend-i strong {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .pend-i span {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .pend-right {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .pend-arrow {
    font-size: var(--text-base);
    line-height: 1;
    transition: transform var(--transition-fast);
  }

  @media (hover: hover) and (pointer: fine) {
    .pend-i:hover {
      background-color: var(--color-surface);
    }

    .pend-i:hover .pend-arrow {
      transform: translateX(2px);
      color: var(--color-text);
    }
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
      padding: 1.875rem var(--space-8) 4.5rem;
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }
  }
</style>
