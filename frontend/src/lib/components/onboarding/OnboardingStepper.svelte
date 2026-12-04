<script lang="ts">
  interface Props {
    currentStep: 1 | 2 | 3;
    orientation?: "vertical" | "horizontal";
  }

  let { currentStep, orientation = "vertical" }: Props = $props();

  const steps = [
    {
      id: 1,
      label: "Curso e ano",
      description: "Confirmar curso e ano curricular",
    },
    {
      id: 2,
      label: "UCs e turmas",
      description: "Escolher cadeiras e turmas",
    },
    {
      id: 3,
      label: "Resumo",
      description: "Rever antes de entrar",
    },
  ] as const;
</script>

<nav
  class="stepper"
  class:vertical={orientation === "vertical"}
  class:horizontal={orientation === "horizontal"}
  aria-label="Progresso da configuração inicial"
>
  {#each steps as step, index (step.id)}
    {@const isActive = step.id === currentStep}
    {@const isDone = step.id < currentStep}

    {#if orientation === "horizontal" && index > 0}
      <span class="h-connector" class:filled={step.id <= currentStep} aria-hidden="true"></span>
    {/if}

    <div
      class="step-item"
      class:active={isActive}
      class:done={isDone}
      aria-current={isActive ? "step" : undefined}
    >
      <div class="badge-track">
        <span class="step-badge" aria-hidden="true">
          {#if isDone}
            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M2.5 6.2L5 8.7L9.5 3.6"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          {:else}
            {step.id}
          {/if}
        </span>

        {#if orientation === "vertical" && index < steps.length - 1}
          <span class="v-connector" class:filled={isDone} aria-hidden="true"></span>
        {/if}
      </div>

      <div class="step-copy">
        <span class="step-label">{step.label}</span>
        {#if orientation === "vertical" && isActive}
          <span class="step-desc">{step.description}</span>
        {/if}
      </div>
    </div>
  {/each}
</nav>

<style>
  .stepper {
    display: flex;
  }

  /* Modo vertical (barra lateral escura em desktop) */
  .stepper.vertical {
    flex-direction: column;
  }

  .stepper.vertical .step-item {
    display: grid;
    grid-template-columns: 1.75rem 1fr;
    gap: var(--space-3);
    align-items: start;
  }

  .stepper.vertical .badge-track {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .stepper.vertical .step-badge {
    width: 1.75rem;
    height: 1.75rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-hero-border);
    background-color: transparent;
    color: var(--color-hero-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-xs);
    font-weight: 700;
    flex-shrink: 0;
  }

  .stepper.vertical .step-item.active .step-badge {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: var(--color-primary-text);
  }

  .stepper.vertical .step-item.done .step-badge {
    background-color: var(--color-hero-card);
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  .stepper.vertical .v-connector {
    width: 1px;
    height: 1.65rem;
    margin: 0.35rem 0;
    background-color: var(--color-hero-border);
  }

  .stepper.vertical .v-connector.filled {
    background-color: var(--color-primary);
  }

  .stepper.vertical .step-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding-top: 0.15rem;
    padding-bottom: var(--space-3);
  }

  .stepper.vertical .step-label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-hero-muted);
    line-height: 1.3;
  }

  .stepper.vertical .step-item.active .step-label {
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .stepper.vertical .step-item.done .step-label {
    color: var(--color-hero-text);
  }

  .stepper.vertical .step-desc {
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
    line-height: 1.35;
  }

  /* Modo horizontal (cabeçalho mobile escuro) */
  .stepper.horizontal {
    align-items: center;
    gap: 0.4rem;
  }

  .stepper.horizontal .step-item {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
  }

  .stepper.horizontal .badge-track {
    display: inline-flex;
    align-items: center;
  }

  .stepper.horizontal .step-badge {
    width: 1.4rem;
    height: 1.4rem;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-hero-border);
    background-color: transparent;
    color: var(--color-hero-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-2xs);
    font-weight: 700;
    flex-shrink: 0;
  }

  .stepper.horizontal .step-item.active .step-badge {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: var(--color-primary-text);
  }

  .stepper.horizontal .step-item.done .step-badge {
    background-color: var(--color-hero-card);
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  .stepper.horizontal .step-label {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-hero-muted);
  }

  .stepper.horizontal .step-item.active .step-label {
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .stepper.horizontal .step-item.done .step-label {
    color: var(--color-hero-text);
  }

  .h-connector {
    flex: 1;
    min-width: 0.75rem;
    max-width: 2.25rem;
    height: 1px;
    background-color: var(--color-hero-border);
  }

  .h-connector.filled {
    background-color: var(--color-primary);
  }

  .step-badge svg {
    width: 0.72rem;
    height: 0.72rem;
  }

  @media (max-width: 480px) {
    .stepper.horizontal .step-label {
      display: none;
    }

    .stepper.horizontal .step-item.active .step-label {
      display: inline;
    }
  }
</style>
