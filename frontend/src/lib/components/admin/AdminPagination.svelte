<script lang="ts">
  interface Props {
    totalItems: number;
    pageSize: number;
    currentPage: number;
    onPageChange: (page: number) => void;
  }

  let { totalItems, pageSize, currentPage, onPageChange }: Props = $props();

  const totalPages = $derived(Math.max(1, Math.ceil(totalItems / pageSize)));
  const startItem = $derived(totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1);
  const endItem = $derived(Math.min(totalItems, currentPage * pageSize));
  const pages = $derived(Array.from({ length: totalPages }, (_, index) => index + 1));
</script>

<nav class="pagination-bar" aria-label="Paginação">
  <span class="range-label">
    {#if totalItems === 0}
      0 resultados
    {:else}
      A mostrar <strong>{startItem}–{endItem}</strong> de <strong>{totalItems}</strong>
    {/if}
  </span>

  <div class="pager-controls">
    <button
      type="button"
      class="pager-btn"
      disabled={currentPage <= 1}
      aria-label="Página anterior"
      onclick={() => onPageChange(currentPage - 1)}
    >
      ←
    </button>

    {#each pages as pageNumber (pageNumber)}
      <button
        type="button"
        class="pager-btn page-num"
        class:is-active={pageNumber === currentPage}
        aria-current={pageNumber === currentPage ? "page" : undefined}
        onclick={() => onPageChange(pageNumber)}
      >
        {pageNumber}
      </button>
    {/each}

    <button
      type="button"
      class="pager-btn"
      disabled={currentPage >= totalPages}
      aria-label="Página seguinte"
      onclick={() => onPageChange(currentPage + 1)}
    >
      →
    </button>
  </div>
</nav>

<style>
  .pagination-bar {
    padding: 0.75rem var(--space-5);
    border-top: 1px solid var(--color-border-subtle);
    background-color: var(--color-surface-card);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .range-label {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .range-label strong {
    color: var(--color-text);
    font-weight: 700;
  }

  .pager-controls {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .pager-btn {
    min-width: 1.9rem;
    height: 1.9rem;
    padding: 0 0.45rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast),
      color var(--transition-fast);
  }

  .pager-btn:hover:not(:disabled):not(.is-active) {
    background-color: var(--color-bg-subtle);
    border-color: var(--color-border-strong);
    color: var(--color-text);
  }

  .pager-btn.is-active {
    background-color: var(--color-text);
    border-color: var(--color-text);
    color: var(--color-surface);
  }

  .pager-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
</style>
