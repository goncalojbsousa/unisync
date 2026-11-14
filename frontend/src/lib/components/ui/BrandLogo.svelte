<script lang="ts">
interface Props {
  variant?: "light" | "dark";
  subtitle?: string;
}

let { variant = "light", subtitle }: Props = $props();
</script>

<div class="brand" class:dark={variant === "dark"}>
  <svg
    class="logo"
    viewBox="0 0 214 58"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="UniSync"
  >
    <!-- Ponto laranja do "i" -->
    <circle cx="80.5" cy="14.5" r="5" fill="var(--color-primary)" />

    <!-- Onda quadrada (sinal de sincronização) sobre "sync" -->
    <path
      d="M90 17.5H104V7.5H122V17.5H137V7.5H155V17.5H170V7.5H188V17.5H201V7.5H206V18.5"
      stroke="var(--color-primary)"
      stroke-width="3.6"
      stroke-linecap="square"
      stroke-linejoin="miter"
    />

    <!-- Wordmark "uni" + "sync" -->
    <text
      x="0"
      y="47"
      class="wordmark"
      font-size="44"
      font-weight="800"
      letter-spacing="-1.5"
    >
      <tspan class="wordmark-uni">uni</tspan><tspan class="wordmark-sync">sync</tspan>
    </text>
  </svg>

  {#if subtitle}
    <p class="subtitle">{subtitle}</p>
  {/if}
</div>

<style>
  .brand {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
  }

  .logo {
    height: 2.75rem;
    width: auto;
    display: block;
  }

  .wordmark {
    font-family: var(--font-sans);
  }

  .wordmark-uni {
    fill: var(--color-text);
  }

  .dark .wordmark-uni {
    fill: var(--color-hero-text);
  }

  .wordmark-sync {
    fill: var(--color-primary);
  }

  .subtitle {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .dark .subtitle {
    color: var(--color-hero-muted);
  }
</style>
