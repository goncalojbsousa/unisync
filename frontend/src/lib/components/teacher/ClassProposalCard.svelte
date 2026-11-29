<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import SliderBar from "$lib/components/ui/SliderBar.svelte";
  import {
    formatShortProposalDate,
    getProposalStatusLabel,
    getProposalTotalVotes,
    type ProposalItem,
  } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem | null;
    currentIndex?: number;
    totalCount?: number;
    deciding?: boolean;
    onPrev?: () => void;
    onNext?: () => void;
    onSelectIndex?: (index: number) => void;
    onAccept?: (proposal: ProposalItem) => void;
    onReject?: (proposal: ProposalItem) => void;
    onViewDetails?: (proposal: ProposalItem) => void;
  }

  let {
    proposal,
    currentIndex = 0,
    totalCount = 0,
    deciding = false,
    onPrev,
    onNext,
    onSelectIndex,
    onAccept,
    onReject,
    onViewDetails,
  }: Props = $props();

  const canDecide = $derived(
    proposal !== null && (proposal.status === "open" || proposal.status === "approved")
  );

  const statusText = $derived.by(() => {
    if (!proposal) return "";
    const total = getProposalTotalVotes(proposal);
    if (proposal.status === "open") {
      return `Em votação · ${total} de ${proposal.eligibleVotersCount}`;
    }
    return `${getProposalStatusLabel(proposal.status)} · ${total} de ${proposal.eligibleVotersCount}`;
  });

  const authorSummary = $derived.by(() => {
    if (!proposal) return "";
    const deadline = formatShortProposalDate(proposal.deadlineDate, proposal.deadlineTime);
    const roleLabel = proposal.authorRole ? `, ${proposal.authorRole.toLowerCase()}` : "";
    return `Apresentada por ${proposal.authorName}${roleLabel}. Prazo: ${deadline}.`;
  });
</script>

<section class="card" aria-labelledby="class-proposal-heading">
  <h2 id="class-proposal-heading" class="card-title">Proposta da turma</h2>

  {#if proposal}
    <span
      class="status-pill"
      class:is-accepted={proposal.status === "confirmed_by_teacher"}
      class:is-rejected={proposal.status === "declined_by_teacher"}
    >
      {statusText}
    </span>

    <div class="proposal-body">
      <strong class="proposal-title">{proposal.title}</strong>
      <p class="proposal-meta">{authorSummary}</p>
    </div>

    <div class="actions-stack">
      {#if canDecide}
        <div class="decision-row">
          <Button
            variant="primary"
            size="sm"
            loading={deciding}
            onclick={() => onAccept?.(proposal)}
          >
            Aceitar
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={deciding}
            onclick={() => onReject?.(proposal)}
          >
            Rejeitar
          </Button>
        </div>
      {/if}

      <Button variant="ghost" size="sm" fullWidth onclick={() => onViewDetails?.(proposal)}>
        Ver detalhes
      </Button>
    </div>

    {#if totalCount > 0 && onPrev && onNext}
      <div class="slider-wrap">
        <SliderBar
          total={totalCount}
          {currentIndex}
          countLabel={`${currentIndex + 1} / ${totalCount}`}
          ariaLabel="Navegar entre propostas da turma"
          tablistLabel="Selecionar proposta da turma"
          prevLabel="Proposta anterior"
          nextLabel="Próxima proposta"
          itemLabelPrefix="Proposta"
          prevDisabled={totalCount <= 1}
          nextDisabled={totalCount <= 1}
          {onPrev}
          {onNext}
          onSelect={(idx) => onSelectIndex?.(idx)}
        />
      </div>
    {/if}
  {:else}
    <span class="status-pill">Sem propostas ativas</span>
    <p class="proposal-meta">Não existe nenhuma proposta da turma disponível neste momento.</p>
  {/if}
</section>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-4);
    box-shadow: var(--shadow-tactile-md);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.65rem;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.3rem 0.65rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-eyebrow);
    font-weight: 700;
  }

  .status-pill.is-accepted {
    background-color: var(--color-tint-green-bg);
    color: var(--color-tint-green-text);
  }

  .status-pill.is-rejected {
    background-color: var(--color-danger-bg);
    color: var(--color-danger);
  }

  .proposal-body {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .proposal-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.35;
  }

  .proposal-meta {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.5;
    color: var(--color-text-muted);
  }

  .actions-stack {
    width: 100%;
    margin-top: auto;
    padding-top: var(--space-2);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .decision-row {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }

  .slider-wrap {
    width: 100%;
    padding-top: var(--space-1);
  }
</style>
