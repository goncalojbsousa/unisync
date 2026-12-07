<script lang="ts">
  import Button from "$lib/components/ui/Button.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import type { UcColors } from "$lib/dashboard/timeline";

  export interface PopoverVote {
    proposedLabel: string;
    votesFor: number;
    votesAgainst: number;
  }

  interface Props {
    assessment: DashboardAssessment;
    colors: UcColors;
    whenLabel: string;
    /** Posição dentro da grelha; sem posição abre como folha inferior (telemóvel). */
    anchor?: { top: number; left: number } | null;
    vote?: PopoverVote | null;
    onClose: () => void;
    onConfirm: (id: string) => void;
    onContest: (id: string) => void;
  }

  let {
    assessment,
    colors,
    whenLabel,
    anchor = null,
    vote = null,
    onClose,
    onConfirm,
    onContest,
  }: Props = $props();

  let popoverEl = $state<HTMLDivElement | null>(null);

  const canConfirm = $derived(assessment.status !== "official");
  const sourceLabel = $derived.by(() => {
    if (assessment.status === "official") return "oficial";
    if (assessment.status === "pending") return "por confirmar";
    if (assessment.status === "contested") return "contestada";
    return "confirmada pela turma";
  });

  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") onClose();
  }

  function handleWindowPointer(event: PointerEvent) {
    const target = event.target as HTMLElement | null;
    if (!popoverEl || !target) return;
    if (popoverEl.contains(target) || target.closest(".ev")) return;
    onClose();
  }

  $effect(() => {
    popoverEl?.focus();
  });
</script>

<svelte:window onkeydown={handleWindowKeydown} onpointerdown={handleWindowPointer} />

<div
  class="pop"
  class:sheet={!anchor}
  style={anchor ? `top: ${anchor.top}px; left: ${anchor.left}px;` : ""}
  role="dialog"
  aria-label={`Detalhes de ${assessment.title}`}
  tabindex="-1"
  bind:this={popoverEl}
>
  <div class="pop-h">
    <span class="dot" style={`background-color: ${colors.color};`} aria-hidden="true"></span>
    <div>
      <strong>{assessment.title} de {assessment.unitAcronym}</strong>
      <span>{whenLabel}</span>
    </div>
    <button type="button" class="close" aria-label="Fechar" onclick={onClose}>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M4 4l8 8M12 4l-8 8"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </div>

  <div class="pop-row">
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 17.5s5.5-5 5.5-9.5a5.5 5.5 0 1 0-11 0c0 4.5 5.5 9.5 5.5 9.5Z"
        stroke="currentColor"
        stroke-width="1.5"
      />
      <circle cx="10" cy="8" r="2" stroke="currentColor" stroke-width="1.5" />
    </svg>
    <span>{assessment.unitName}, {assessment.classScope}</span>
  </div>
  <div class="pop-row">
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" stroke-width="1.5" />
      <path d="M7 8h6M7 11h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </svg>
    <span><b>{assessment.weight}%</b> da nota final, {sourceLabel}</span>
  </div>
  <div class="pop-row">
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M5 8.5a5 5 0 0 1 10 0c0 4 1.5 5.5 1.5 5.5h-13S5 12.5 5 8.5Z"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </svg>
    <span>{assessment.type} · Semana {assessment.week}</span>
  </div>

  {#if vote}
    <div class="pop-vote">
      <b>A turma está a votar</b> passar esta avaliação para {vote.proposedLabel}.
      {vote.votesFor} a favor, {vote.votesAgainst} contra.<br>
      <a href="/avaliacoes">Ver votação</a>
    </div>
  {/if}

  <div class="pop-actions">
    {#if canConfirm}
      <Button variant="ghost" size="sm" onclick={() => onConfirm(assessment.id)}>Confirmar</Button>
      <Button variant="ghost" size="sm" onclick={() => onContest(assessment.id)}>
        Contestar data
      </Button>
    {:else if !vote}
      <a class="pop-propose-link" href="/avaliacoes">Abrir votação para alterar data →</a>
    {/if}
  </div>
</div>

<style>
  @keyframes pop-in {
    from {
      opacity: 0;
      transform: scale(0.97) translateX(-4px);
    }
  }

  @keyframes sheet-in {
    from {
      transform: translateY(16px);
      opacity: 0;
    }
  }

  .pop {
    position: absolute;
    z-index: var(--z-base);
    width: 21.25rem;
    padding: var(--space-5);
    border-radius: var(--radius-lg);
    background-color: var(--color-surface);
    box-shadow: var(--shadow-popover);
    transform-origin: left top;
    animation: pop-in 200ms var(--ease-out);
  }

  .pop:focus-visible {
    box-shadow: var(--shadow-popover), var(--focus-ring);
  }

  .pop.sheet {
    position: fixed;
    left: var(--space-3);
    right: var(--space-3);
    bottom: calc(4.5rem + env(safe-area-inset-bottom));
    z-index: var(--z-popover);
    width: auto;
    animation: sheet-in 220ms var(--ease-out);
  }

  .pop-h {
    display: flex;
    gap: var(--space-3);
  }

  .pop-h > div {
    flex: 1;
    min-width: 0;
  }

  .dot {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: var(--radius-xs);
    margin-top: 5px;
    flex-shrink: 0;
  }

  .pop-h strong {
    display: block;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .pop-h span {
    display: block;
    margin-top: 3px;
    font-size: 0.8125rem;
    color: var(--color-text-muted);
  }

  .close {
    width: 1.75rem;
    height: 1.75rem;
    margin: -4px -6px 0 0;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--color-text-muted);
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .close svg {
    width: 1rem;
    height: 1rem;
  }

  .pop-row {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    margin-top: var(--space-4);
    font-size: 0.84375rem;
    color: var(--color-text-secondary);
  }

  .pop-row svg {
    width: 1.0625rem;
    height: 1.0625rem;
    color: var(--color-text-muted);
    flex-shrink: 0;
    margin-top: 1px;
  }

  .pop-row b {
    color: var(--color-text);
  }

  .pop-vote {
    margin-top: 1.125rem;
    padding: var(--space-3) 0.875rem;
    border-radius: var(--radius-md);
    background-color: var(--color-primary-soft);
    font-size: 0.8125rem;
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .pop-vote b {
    color: var(--color-text);
  }

  .pop-vote a {
    display: inline-block;
    margin-top: 6px;
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-primary);
    text-decoration-thickness: 2px;
    text-underline-offset: 3px;
  }

  .pop-actions {
    display: flex;
    gap: var(--space-2);
    margin-top: var(--space-4);
  }

  .pop-actions :global(.btn) {
    flex: 1;
  }

  .pop-propose-link {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-text-decor);
    text-underline-offset: 4px;
  }

  @media (hover: hover) and (pointer: fine) {
    .pop-propose-link:hover {
      text-decoration-color: var(--color-text);
    }
  }

  @media (hover: hover) and (pointer: fine) {
    .close:hover {
      background-color: var(--color-bg-subtle);
      color: var(--color-text);
    }

    .pop-vote a:hover {
      text-decoration-color: var(--color-text);
    }
  }
</style>
