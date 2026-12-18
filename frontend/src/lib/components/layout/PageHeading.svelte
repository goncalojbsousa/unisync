<script lang="ts">
  interface Props {
    title: string;
    description: string;
    /** Informação à direita, por exemplo a semana atual e o semestre. */
    meta?: { title: string; detail: string };
  }

  let { title, description, meta }: Props = $props();
</script>

<header class="head">
  <div>
    <h1>{title}</h1>
    <p>{description}</p>
  </div>
  {#if meta}
    <div class="meta num">
      <strong>{meta.title}</strong>
      <span>{meta.detail}</span>
    </div>
  {/if}
</header>

<style>
  .head {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  h1 {
    margin: 0;
    font-size: var(--text-page-title);
    line-height: 1.1;
    letter-spacing: var(--tracking-title);
    font-weight: 800;
  }

  .head p {
    margin: var(--space-2) 0 0;
    font-size: var(--text-page-subtitle);
    color: var(--color-text-muted);
  }

  .meta {
    font-family: var(--font-mono);
    white-space: nowrap;
  }

  .meta strong {
    display: block;
    font-size: var(--text-sm);
    font-weight: 700;
    letter-spacing: 0.04em;
  }

  .meta span {
    display: block;
    margin-top: 3px;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  @media (min-width: 720px) {
    .head {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--space-6);
    }

    .meta {
      text-align: right;
    }
  }
</style>
