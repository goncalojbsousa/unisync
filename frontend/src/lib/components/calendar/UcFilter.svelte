<script lang="ts">
  import type { TimelineTrack } from "$lib/dashboard/timeline";

  interface Props {
    tracks: TimelineTrack[];
    value: string;
  }

  let { tracks, value = $bindable() }: Props = $props();

  const currentLabel = $derived(
    value === "all"
      ? "Todas as UCs"
      : (tracks.find((t) => t.acronym === value)?.acronym ?? "Todas as UCs")
  );
</script>

<label class="filter">
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2.5 4h11M4.5 8h7M6.5 12h3"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  </svg>
  <span>{currentLabel}</span>
  <svg class="chev" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M4.5 6.5L8 10l3.5-3.5"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <select bind:value aria-label="Filtrar por unidade curricular">
    <option value="all">Todas as UCs</option>
    {#each tracks as track (track.acronym)}
      <option value={track.acronym}>{track.acronym} · {track.name}</option>
    {/each}
  </select>
</label>

<style>
  .filter {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    height: var(--button-height-sm);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-surface);
    font-size: 0.8125rem;
    font-weight: 600;
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .filter:has(select:focus-visible) {
    box-shadow: var(--focus-ring);
  }

  svg {
    width: 1rem;
    height: 1rem;
  }

  .chev {
    width: 0.875rem;
    height: 0.875rem;
    margin-left: -2px;
    color: var(--color-text-muted);
  }

  select {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  @media (hover: hover) and (pointer: fine) {
    .filter:hover {
      background-color: var(--color-bg-subtle);
      border-color: var(--color-border-strong);
    }
  }
</style>
