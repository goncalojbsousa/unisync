<script lang="ts">
  import { formatWeekdayDate } from "$lib/calendar/week";
  import ProposalAuthorAvatar from "$lib/components/proposals/ProposalAuthorAvatar.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import {
    formatShortProposalDate,
    getProposalMinQuorumVotes,
    getProposalStatusLabel,
    getProposalTotalVotes,
    type ProposalItem,
  } from "$lib/proposals/data";
  import { formatLongDayMonth } from "$lib/teacher/calendar";

  export interface ProposalEffect {
    before: number;
    after: number;
  }

  interface Props {
    proposal: ProposalItem | null;
    currentIndex?: number;
    totalCount?: number;
    concludedCount?: number;
    deciding?: boolean;
    effect?: ProposalEffect | null;
    unitAcronym: string;
    unitAssessments: DashboardAssessment[];
    onPrev?: () => void;
    onNext?: () => void;
    onAccept?: (proposal: ProposalItem) => void;
    onReject?: (proposal: ProposalItem) => void;
    onViewDetails?: (proposal: ProposalItem) => void;
    onViewConcluded?: () => void;
  }

  let {
    proposal,
    currentIndex = 0,
    totalCount = 0,
    concludedCount = 0,
    deciding = false,
    effect = null,
    unitAcronym,
    unitAssessments,
    onPrev,
    onNext,
    onAccept,
    onReject,
    onViewDetails,
    onViewConcluded,
  }: Props = $props();

  const canDecide = $derived(
    proposal !== null && (proposal.status === "open" || proposal.status === "approved")
  );
  const totalVotes = $derived(proposal ? getProposalTotalVotes(proposal) : 0);
  const eligible = $derived(Math.max(1, proposal?.eligibleVotersCount ?? 1));
  const share = (votes: number) => `${Math.min(100, (votes / eligible) * 100)}%`;

  function statusFor(item: DashboardAssessment): { label: string; mid: boolean } {
    if (proposal?.status === "open" && proposal.assessmentId === item.id) {
      return { label: "Em votação", mid: true };
    }
    return { label: item.statusLabel, mid: false };
  }
</script>

<aside class="panel" aria-label="Proposta da turma">
  <div class="p-top">
    <MonoLabel tone={proposal?.status === "open" ? "mid" : "muted"} dot={proposal !== null}>
      {proposal && proposal.status !== "open"
        ? getProposalStatusLabel(proposal.status)
        : "Proposta da turma"}
    </MonoLabel>
    {#if proposal && totalCount > 1}
      <div class="pager num">
        <button type="button" aria-label="Proposta anterior" onclick={onPrev}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m10 4-4 4 4 4"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <span>{currentIndex + 1} / {totalCount}</span>
        <button type="button" aria-label="Proposta seguinte" onclick={onNext}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    {/if}
  </div>

  {#if proposal}
    <h2>{proposal.title}</h2>
    {#if proposal.justification}
      <p class="why">{proposal.justification}</p>
    {/if}
    <p class="by">
      <ProposalAuthorAvatar {proposal} /> {proposal.authorName},
      {proposal.authorRole.toLowerCase()} da {proposal.classScope} · votação fecha
      {formatShortProposalDate(proposal.deadlineDate, proposal.deadlineTime)}
    </p>

    <div class="move">
      <div class="old">
        <MonoLabel>Agora</MonoLabel>
        <strong>{formatWeekdayDate(proposal.currentDate)}</strong>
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
        <strong>{formatWeekdayDate(proposal.proposedDate)}</strong>
      </div>
    </div>

    <div class="tally">
      <div class="tally-h num">
        <span>Votos da turma</span>
        <span>
          <b>{totalVotes}</b> / {proposal.eligibleVotersCount}
          ({Math.round((totalVotes / eligible) * 100)}%)
        </span>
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
        <span class="quorum">quórum {getProposalMinQuorumVotes(proposal)}</span>
      </p>
    </div>

    {#if effect && effect.before > effect.after}
      <p class="effect">
        Na data proposta, <b>{effect.before - effect.after} estudantes a menos</b> ficam com a
        semana sobrecarregada <span class="nowrap num">({effect.before} → {effect.after})</span>.
      </p>
    {/if}

    <div class="act">
      {#if canDecide}
        <div class="act-main">
          <Button
            variant="dark"
            size="lg"
            fullWidth
            loading={deciding}
            onclick={() => onAccept?.(proposal)}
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
            Aceitar e mudar para {formatLongDayMonth(proposal.proposedDate)}
          </Button>
        </div>
        <Button
          variant="danger"
          size="lg"
          fullWidth
          disabled={deciding}
          onclick={() => onReject?.(proposal)}
        >
          Rejeitar
        </Button>
      {/if}
      <Button variant="ghost" size="lg" fullWidth onclick={() => onViewDetails?.(proposal)}>
        Ver detalhes
      </Button>
    </div>
  {:else}
    <h2>Sem votações abertas</h2>
    <p class="why">
      Quando a turma propuser mudar uma avaliação desta UC, a proposta aparece aqui.
    </p>
  {/if}

  {#if unitAssessments.length > 0 || (onViewConcluded && concludedCount > 0)}
    <div class="next">
      {#if unitAssessments.length > 0}
        <div class="next-h">
          <MonoLabel>Avaliações de {unitAcronym}</MonoLabel>
          <MonoLabel>{unitAssessments.length}</MonoLabel>
        </div>
        {#each unitAssessments as item (item.id)}
          {@const status = statusFor(item)}
          <div class="next-i">
            <strong>{item.title}</strong>
            <span class="num">{formatWeekdayDate(item.date)}</span>
            <small class:mid={status.mid}>{status.label}</small>
            <em class="num">{item.weight}%</em>
          </div>
        {/each}
      {/if}

      {#if onViewConcluded && concludedCount > 0}
        <button type="button" class="concluded" onclick={onViewConcluded}>
          Ver votações concluídas ({concludedCount}) →
        </button>
      {/if}
    </div>
  {/if}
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
  .next-h {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
    padding-bottom: 0.875rem;
    border-bottom: 1px solid var(--color-border);
  }

  .next-h {
    padding-bottom: 0.625rem;
  }

  .pager {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .pager button {
    width: 1.625rem;
    height: 1.625rem;
    border: 1px solid var(--color-border);
    border-radius: 7px;
    background-color: var(--color-surface);
    display: grid;
    place-items: center;
    color: var(--color-text-secondary);
    transition: transform var(--transition-press);
  }

  .pager button:active {
    transform: var(--press-scale);
  }

  .pager svg {
    width: 0.8125rem;
    height: 0.8125rem;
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
    margin-top: var(--space-6);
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

  .effect {
    margin: var(--space-5) 0 0;
    padding: 0.875rem var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-success-bg);
    font-size: 0.84375rem;
    line-height: 1.5;
    color: var(--color-text-secondary);
  }

  .effect b {
    color: var(--color-success);
  }

  .nowrap {
    white-space: nowrap;
  }

  .act {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.625rem;
    margin-top: var(--space-5);
  }

  .act-main {
    grid-column: 1 / -1;
  }

  .act-main :global(.btn) {
    height: 3.125rem;
    white-space: normal;
  }

  .act > :global(.btn:only-child) {
    grid-column: 1 / -1;
  }

  .next {
    margin-top: auto;
    padding-top: var(--space-10);
  }

  .next-i {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--space-1) var(--space-3);
    padding: var(--space-3) 0;
    border-bottom: 1px solid var(--color-border);
  }

  .next-i strong {
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .next-i span,
  .next-i em {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    text-align: right;
  }

  .next-i span {
    color: var(--color-text-muted);
  }

  .next-i small {
    font-size: 0.78125rem;
    color: var(--color-text-muted);
  }

  .next-i small.mid {
    color: var(--color-primary-ink);
    font-weight: 600;
  }

  .next-i em {
    font-style: normal;
    font-weight: 700;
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
