<script lang="ts">
  import type { Snippet } from "svelte";
  import AdminPagination from "$lib/components/admin/AdminPagination.svelte";

  interface Props {
    ariaLabel: string;
    searchId: string;
    searchAriaLabel: string;
    searchPlaceholder: string;
    searchQuery: string;
    totalItems: number;
    pageSize: number;
    currentPage: number;
    isEmpty: boolean;
    emptyTitle: string;
    emptyCopy: string;
    onPageChange: (page: number) => void;
    filters: Snippet;
    children: Snippet;
  }

  let {
    ariaLabel,
    searchId,
    searchAriaLabel,
    searchPlaceholder,
    searchQuery = $bindable(""),
    totalItems,
    pageSize,
    currentPage,
    isEmpty,
    emptyTitle,
    emptyCopy,
    onPageChange,
    filters,
    children,
  }: Props = $props();
</script>

<section class="table-card" aria-label={ariaLabel}>
  <div class="table-toolbar">
    <div class="search-wrap">
      <svg class="search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.4" />
        <path
          d="M10.5 10.5L13.5 13.5"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linecap="round"
        />
      </svg>
      <input
        id={searchId}
        type="search"
        class="toolbar-input"
        aria-label={searchAriaLabel}
        placeholder={searchPlaceholder}
        bind:value={searchQuery}
      >
    </div>

    <div class="toolbar-selects">
      {@render filters()}
    </div>
  </div>

  {#if isEmpty}
    <div class="empty-state">
      <strong class="empty-title">{emptyTitle}</strong>
      <p class="empty-copy">{emptyCopy}</p>
    </div>
  {:else}
    <div class="table-scroll">
      {@render children()}
    </div>
  {/if}

  <AdminPagination {totalItems} {pageSize} {currentPage} {onPageChange} />
</section>

<style>
  .table-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-tactile-xs);
    overflow: hidden;
  }

  .table-toolbar {
    padding: 0.7rem var(--space-4);
    border-bottom: 1px solid var(--color-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .search-wrap {
    position: relative;
    flex: 1 1 13rem;
    max-width: 19rem;
    display: flex;
    align-items: center;
  }

  .search-icon {
    position: absolute;
    left: 0.65rem;
    width: 0.875rem;
    height: 0.875rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .toolbar-input {
    width: 100%;
    height: 2.1rem;
    padding: 0 0.75rem 0 2rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface-card);
    color: var(--color-text);
    font-size: var(--text-xs);
    outline: none;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);
  }

  .toolbar-input::placeholder {
    color: var(--color-text-muted);
  }

  .toolbar-input:focus {
    background-color: var(--color-surface);
    border-color: var(--color-border-focus);
  }

  .toolbar-selects {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .toolbar-selects :global(select) {
    height: 2.1rem;
    max-width: 13.5rem;
    padding: 0 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 600;
    outline: none;
    cursor: pointer;
    transition: border-color var(--transition-fast);
  }

  .toolbar-selects :global(select:focus) {
    border-color: var(--color-border-focus);
  }

  .table-scroll {
    width: 100%;
    overflow-x: auto;
  }

  .table-scroll :global(table) {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .table-scroll :global(th) {
    padding: 0.6rem var(--space-4);
    border-bottom: 1px solid var(--color-border-subtle);
    background-color: var(--color-surface-card);
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .table-scroll :global(td) {
    padding: 0.65rem var(--space-4);
    border-bottom: 1px solid var(--color-border-hairline);
    vertical-align: middle;
  }

  .table-scroll :global(tbody tr) {
    transition: background-color var(--transition-fast);
  }

  .table-scroll :global(tbody tr:hover) {
    background-color: var(--color-surface-card);
  }

  .table-scroll :global(tbody tr:last-child td) {
    border-bottom: none;
  }

  .empty-state {
    padding: var(--space-8) var(--space-5);
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .empty-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .empty-copy {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }
</style>
