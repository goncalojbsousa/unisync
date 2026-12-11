<script lang="ts">
  interface Props {
    count: number;
  }

  let { count }: Props = $props();
</script>

{#if count > 0}
  <span class="badge num" role="img" aria-label={`${count > 99 ? "Mais de 99" : count} por ler`}
    >{count > 99 ? "99+" : count}</span
  >
{/if}

<style>
  .badge {
    min-width: 1.25rem;
    padding: 0 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    font-size: var(--text-2xs);
    font-weight: 700;
    line-height: 1.25rem;
    text-align: center;
    flex-shrink: 0;
  }
</style>
