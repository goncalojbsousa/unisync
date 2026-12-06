<script lang="ts">
  import type { DashboardAssessment } from "$lib/dashboard/data";
  import { type UcColors, ucStyle } from "$lib/dashboard/timeline";

  interface Props {
    assessment: DashboardAssessment;
    colors: UcColors;
    variant: "timed" | "allday" | "agenda";
    /** Linha de detalhe: "SIR · 10:00, B2.04". */
    detail: string;
    top?: number;
    height?: number;
    selected?: boolean;
    voteNote?: string | null;
    onselect: (assessment: DashboardAssessment, element: HTMLElement) => void;
  }

  let {
    assessment,
    colors,
    variant,
    detail,
    top = 0,
    height = 0,
    selected = false,
    voteNote = null,
    onselect,
  }: Props = $props();

  const isPending = $derived(assessment.status === "pending" || assessment.status === "contested");
  const positionStyle = $derived(variant === "timed" ? `top: ${top}px; height: ${height}px;` : "");
</script>

<button
  type="button"
  class="ev ev-{variant}"
  class:pend={isPending}
  class:sel={selected}
  style={`${ucStyle(colors)} ${positionStyle}`}
  aria-label={`${assessment.title}, ${detail}${voteNote ? `, ${voteNote}` : ""}`}
  onclick={(event) => onselect(assessment, event.currentTarget)}
>
  <strong>{assessment.title}</strong>
  <span>{detail}</span>
  {#if voteNote}
    <span class="vote">{voteNote}</span>
  {/if}
</button>

<style>
  .ev {
    display: block;
    width: 100%;
    text-align: left;
    padding: 0.5rem 0.625rem;
    border: 0;
    border-left: 3px solid var(--uc);
    border-radius: var(--radius-sm);
    background-color: var(--uc-soft);
    color: var(--color-text);
    overflow: hidden;
    transition:
      transform var(--transition-press),
      box-shadow var(--transition-fast);
  }

  .ev:active {
    transform: scale(0.98);
  }

  .ev-timed {
    position: absolute;
    left: 6px;
    right: 6px;
    width: auto;
    padding: 0.375rem 0.5625rem;
  }

  strong {
    display: block;
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.25;
  }

  span {
    display: block;
    margin-top: 2px;
    font-size: var(--text-xs);
    color: var(--uc-ink);
  }

  .pend {
    background-color: var(--color-surface);
    border: 1px dashed var(--uc);
    border-left: 3px solid var(--uc);
  }

  .sel {
    box-shadow: 0 0 0 2px var(--uc);
  }

  .vote {
    font-weight: 600;
  }

  .ev-agenda .vote {
    display: inline-block;
    margin-top: var(--space-2);
    padding: 2px 7px;
    border-radius: 5px;
    background-color: var(--color-primary-soft);
    color: var(--color-primary-ink);
    font-weight: 700;
  }

  @media (hover: hover) and (pointer: fine) {
    .ev:hover {
      box-shadow: 0 0 0 1px var(--uc);
    }

    .ev.sel:hover {
      box-shadow: 0 0 0 2px var(--uc);
    }
  }
</style>
