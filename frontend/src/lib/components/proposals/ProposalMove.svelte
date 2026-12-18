<script lang="ts">
  import { formatWeekdayDate } from "$lib/calendar/week";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { ProposalItem } from "$lib/proposals/data";

  let { proposal }: { proposal: ProposalItem } = $props();
</script>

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

<style>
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
</style>
