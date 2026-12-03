<script lang="ts">
  import type { Snippet } from "svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";

  interface Props {
    /** "01 · Inscrição" */
    label: string;
    title: string;
    description: string;
    intro?: Snippet;
    children: Snippet;
  }

  let { label, title, description, intro, children }: Props = $props();
</script>

<section class="sec">
  <div class="intro">
    <MonoLabel>{label}</MonoLabel>
    <h2>{title}</h2>
    <p>{description}</p>
    {@render intro?.()}
  </div>
  <div class="body">{@render children()}</div>
</section>

<style>
  .sec {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.75rem;
    margin: 0 var(--space-5);
    padding: 1.75rem 0 var(--space-8);
  }

  .sec + :global(.sec) {
    border-top: 1px solid var(--color-border);
  }

  h2 {
    margin: 0.625rem 0 0;
    font-size: 1.75rem;
    line-height: 1.15;
    letter-spacing: -0.03em;
    font-weight: 800;
  }

  p {
    margin: var(--space-3) 0 0;
    font-size: 0.96875rem;
    line-height: 1.6;
    color: var(--color-text-muted);
  }

  .body {
    min-width: 0;
  }

  @media (min-width: 960px) {
    .sec {
      grid-template-columns: 20.625rem minmax(0, 1fr);
      gap: var(--space-14);
      margin: 0 var(--space-10);
      padding: 2.25rem 0 var(--space-10);
    }
  }
</style>
