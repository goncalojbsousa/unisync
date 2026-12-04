<script lang="ts">
  interface Props {
    totalItems: number;
    pageSize: number;
    currentPage: number;
    label?: string;
  }

  let {
    totalItems,
    pageSize,
    currentPage = $bindable(),
    label = "Navegação da lista",
  }: Props = $props();

  const totalPages = $derived(Math.max(1, Math.ceil(totalItems / pageSize)));
  const safePage = $derived(Math.min(Math.max(1, currentPage), totalPages));
  const pages = $derived(Array.from({ length: totalPages }, (_, index) => index + 1));
  const rangeStart = $derived(totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1);
  const rangeEnd = $derived(Math.min(totalItems, safePage * pageSize));

  $effect(() => {
    if (currentPage > totalPages) {
      currentPage = totalPages;
    } else if (currentPage < 1) {
      currentPage = 1;
    }
  });
</script>

{#if totalPages > 1}
  <nav class="list-slider" aria-label={label}>
    <span class="slider-range num">{rangeStart}–{rangeEnd} de {totalItems}</span>
    <div class="slider-controls">
      <button
        type="button"
        class="slider-arrow"
        disabled={safePage <= 1}
        aria-label="Página anterior"
        onclick={() => {
          currentPage = Math.max(1, safePage - 1);
        }}
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M10 4L6 8l4 4"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      <div class="slider-dots">
        {#each pages as page (page)}
          <button
            type="button"
            class="slider-dot"
            class:active={page === safePage}
            aria-label={`Página ${page} de ${totalPages}`}
            aria-current={page === safePage ? "page" : undefined}
            onclick={() => {
              currentPage = page;
            }}
          ></button>
        {/each}
      </div>
      <button
        type="button"
        class="slider-arrow"
        disabled={safePage >= totalPages}
        aria-label="Página seguinte"
        onclick={() => {
          currentPage = Math.min(totalPages, safePage + 1);
        }}
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M6 4l4 4-4 4"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
  </nav>
{/if}

<style>
  .list-slider {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-top: var(--space-4);
  }

  .slider-range {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .slider-controls {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }

  .slider-arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    transition:
      border-color var(--transition-fast),
      color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .slider-arrow svg {
    width: 0.875rem;
    height: 0.875rem;
  }

  .slider-arrow:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .slider-dots {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0 var(--space-1);
  }

  .slider-dot {
    width: 0.375rem;
    height: 0.375rem;
    padding: 0;
    border: 0;
    border-radius: var(--radius-pill);
    background-color: var(--color-border-strong);
    transition:
      width var(--transition-fast),
      background-color var(--transition-fast);
  }

  .slider-dot.active {
    width: 1.125rem;
    background-color: var(--color-primary);
  }

  @media (hover: hover) and (pointer: fine) {
    .slider-arrow:hover:not(:disabled) {
      border-color: var(--color-border-strong);
      background-color: var(--color-bg-subtle);
      color: var(--color-text);
    }

    .slider-dot:hover:not(.active) {
      background-color: var(--color-text-muted);
    }
  }
</style>
