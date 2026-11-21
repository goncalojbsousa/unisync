<script lang="ts">
  interface Props {
    total: number;
    currentIndex: number;
    countLabel: string;
    ariaLabel: string;
    tablistLabel: string;
    prevLabel: string;
    nextLabel: string;
    itemLabelPrefix: string;
    prevDisabled?: boolean;
    nextDisabled?: boolean;
    highlightedIndices?: Set<number>;
    onPrev: () => void;
    onNext: () => void;
    onSelect: (index: number) => void;
  }

  let {
    total,
    currentIndex,
    countLabel,
    ariaLabel,
    tablistLabel,
    prevLabel,
    nextLabel,
    itemLabelPrefix,
    prevDisabled = false,
    nextDisabled = false,
    highlightedIndices,
    onPrev,
    onNext,
    onSelect,
  }: Props = $props();
</script>

<div class="slider-bar" aria-label={ariaLabel}>
  <button
    type="button"
    class="slider-btn"
    disabled={prevDisabled}
    aria-label={prevLabel}
    onclick={onPrev}
  >
    ←
  </button>

  <div class="slider-dots" role="tablist" aria-label={tablistLabel}>
    {#each Array.from({ length: total }, (_, idx) => idx) as idx (idx)}
      <button
        type="button"
        role="tab"
        aria-selected={idx === currentIndex}
        aria-label={`${itemLabelPrefix} ${idx + 1}`}
        title={`${itemLabelPrefix} ${idx + 1}`}
        class="slider-dot"
        class:has-items={highlightedIndices ? highlightedIndices.has(idx) : true}
        class:is-active={idx === currentIndex}
        onclick={() => onSelect(idx)}
      ></button>
    {/each}
  </div>

  <span class="slider-count">{countLabel}</span>

  <button
    type="button"
    class="slider-btn"
    disabled={nextDisabled}
    aria-label={nextLabel}
    onclick={onNext}
  >
    →
  </button>
</div>

<style>
  .slider-bar {
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-3);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border-hairline);
  }

  .slider-btn {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    font-size: 0.7rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      border-color var(--transition-fast),
      color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .slider-btn:hover:not(:disabled) {
    border-color: var(--color-border-strong);
    background-color: var(--color-surface-card);
    color: var(--color-text);
  }

  .slider-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .slider-dots {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  .slider-dot {
    width: 0.32rem;
    height: 0.32rem;
    padding: 0;
    border: none;
    border-radius: var(--radius-pill);
    background-color: var(--color-border);
    transition:
      width var(--transition-fast),
      background-color var(--transition-fast);
  }

  .slider-dot.has-items {
    background-color: var(--color-border-strong);
  }

  .slider-dot.is-active {
    width: 1rem;
    background-color: var(--color-text);
  }

  .slider-count {
    font-family: var(--font-mono);
    font-size: 0.64rem;
    font-weight: 700;
    color: var(--color-text-muted);
  }
</style>
