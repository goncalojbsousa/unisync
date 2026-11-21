<script lang="ts">
  interface Props {
    subtitle?: string;
    theme?: "light" | "dark";
  }

  let { subtitle, theme = "light" }: Props = $props();
</script>

<div class="brand">
  <img
    class="logo"
    src={theme === "dark" ? "/logo-unisync-dark.png" : "/logo-unisync.png"}
    alt="UniSync"
  >

  {#if subtitle}
    <p class="subtitle">{subtitle}</p>
  {/if}
</div>

<style>
  .brand {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }

  .logo {
    height: 2.75rem;
    width: auto;
    display: block;
    object-fit: contain;
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
