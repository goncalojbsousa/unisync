<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** Cor do quadrado do ícone. */
    tone: "blue" | "amber" | "teal" | "purple";
    label: string;
    icon: Snippet;
    /** Valores da linha, em elementos `<dd>`. */
    children: Snippet;
  }

  let { tone, label, icon, children }: Props = $props();
</script>

<div class="detail-row">
  <span class="detail-icon icon-{tone}" aria-hidden="true">{@render icon()}</span>
  <div class="detail-copy">
    <dt>{label}</dt>
    {@render children()}
  </div>
</div>

<style>
  .detail-row {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: 0.65rem 0;
    border-bottom: 1px solid var(--color-border-hairline);
  }

  .detail-row:first-child {
    padding-top: 0;
  }

  .detail-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .detail-icon {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .detail-icon :global(svg) {
    width: 1rem;
    height: 1rem;
  }

  .icon-blue {
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
  }

  .icon-amber {
    background-color: var(--color-tint-amber-bg);
    color: var(--color-tint-amber-text);
  }

  .icon-teal {
    background-color: var(--color-tint-teal-bg);
    color: var(--color-tint-teal-text);
  }

  .icon-purple {
    background-color: var(--color-tint-purple-bg);
    color: var(--color-tint-purple-text);
  }

  .detail-copy {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  dt {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .detail-copy :global(dd) {
    margin: 0;
    font-size: 0.84rem;
    color: var(--color-text);
    word-break: break-word;
  }

  .detail-copy :global(dd.strong) {
    font-weight: 700;
  }

  .detail-copy :global(dd.sub) {
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }
</style>
