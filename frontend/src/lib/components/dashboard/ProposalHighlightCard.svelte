<script lang="ts">
import Button from "$lib/components/ui/Button.svelte";
import type { ActiveProposal } from "$lib/dashboard/data";

interface Props {
  proposal: ActiveProposal | null;
}

let { proposal }: Props = $props();
</script>

<aside id="proposta" class="card">
  <h2 class="card-title">Propostas da turma</h2>

  {#if proposal}
    <span class="pill">PROPOSTA EM VOTAÇÃO</span>

    <h3 class="proposal-title">{proposal.title}</h3>
    <p class="proposal-desc">{proposal.description}</p>

    <div class="votes-block">
      <strong class="votes-count">{proposal.votesCast} / {proposal.votesTotal}</strong>
      <span class="votes-meta">{proposal.endsLabel}</span>
    </div>

    <Button variant="ghost" fullWidth>Ver proposta</Button>
  {:else}
    <div class="empty-state">
      <strong class="empty-title">Sem propostas em votação</strong>
      <p class="empty-desc">
        Quando a turma abrir uma proposta para alterar a data de uma avaliação, poderás acompanhá-la
        e votar aqui.
      </p>
    </div>
  {/if}
</aside>

<style>
  .card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    height: fit-content;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .pill {
    width: fit-content;
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-muted);
    color: var(--color-text-secondary);
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.04em;
  }

  .proposal-title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    line-height: 1.35;
    color: var(--color-text);
  }

  .proposal-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.5;
  }

  .votes-block {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .votes-count {
    font-size: var(--text-xl);
    font-weight: 800;
    color: var(--color-text);
  }

  .votes-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .empty-state {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .empty-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .empty-desc {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.5;
  }
</style>
