<script lang="ts">
  import { COURSE_OPTIONS, CURRICULAR_YEAR_OPTIONS } from "$lib/auth/constants";
  import Button from "$lib/components/ui/Button.svelte";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";

  interface Props {
    courseId: string;
    curricularYear: string;
    availableForYearCount: number;
    onContinue: () => void;
  }

  let {
    courseId = $bindable(""),
    curricularYear = $bindable("3"),
    availableForYearCount,
    onContinue,
  }: Props = $props();

  const stepHighlights = [
    "Calendário único de 15 semanas",
    "Alertas de semanas críticas",
    "Votações da turma em tempo real",
  ] as const;
</script>

<section class="card">
  <div class="card-header">
    <span class="card-icon" aria-hidden="true">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 3.5L17.5 7.2L10 11L2.5 7.2L10 3.5Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <path
          d="M5.5 9.2V13.2C5.5 14.8 7.5 16 10 16C12.5 16 14.5 14.8 14.5 13.2V9.2"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </span>
    <div>
      <h2 class="card-title">Dados do curso</h2>
      <p class="card-meta">Escola Superior de Tecnologia e Gestão · IPVC</p>
    </div>
  </div>

  <div class="two-cols">
    <SelectInput
      id="onboarding-course"
      label="Curso"
      options={COURSE_OPTIONS}
      bind:value={courseId}
    />

    <SelectInput
      id="onboarding-year"
      label="Ano curricular"
      options={CURRICULAR_YEAR_OPTIONS}
      bind:value={curricularYear}
    />
  </div>

  <div class="term-strip">
    <div class="strip-item">
      <span class="strip-label">Ano letivo</span>
      <strong>2025/26 · 1.º sem.</strong>
    </div>
    <div class="strip-item">
      <span class="strip-label">Duração</span>
      <strong>15 semanas</strong>
    </div>
    <div class="strip-item">
      <span class="strip-label">Catálogo ({curricularYear}.º ano)</span>
      <strong>{availableForYearCount} UCs base</strong>
    </div>
  </div>

  <div class="card-footer">
    <p class="footer-hint">A seguir: escolhe as tuas UCs e turmas.</p>
    <Button onclick={onContinue}>
      <span>Continuar para UCs</span>
      <span aria-hidden="true">→</span>
    </Button>
  </div>
</section>

<ul class="highlights-strip" aria-label="Funcionalidades incluídas">
  {#each stepHighlights as highlight (highlight)}
    <li class="highlight-item">
      <span class="highlight-dot" aria-hidden="true"></span>
      <span>{highlight}</span>
    </li>
  {/each}
</ul>

<style>
  .card {
    background-color: var(--color-surface);
    border: 0;
    border-top: 1px solid var(--color-rule);
    border-radius: 0;
    padding: var(--space-5) 0 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .card-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .card-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .card-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
  }

  .card-meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .two-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .term-strip {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-subtle);
    border: 1px solid var(--color-border);
  }

  .strip-item {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: var(--text-xs);
    color: var(--color-text);
  }

  .strip-item strong {
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .strip-label {
    color: var(--color-text-muted);
  }

  .card-footer {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
  }

  .footer-hint {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .highlights-strip {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-3) var(--space-5);
  }

  .highlight-item {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--color-text-secondary);
  }

  .highlight-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
    flex-shrink: 0;
  }

  @media (min-width: 640px) {
    .two-cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .term-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0;
    }

    .strip-item {
      padding: 0 var(--space-4);
    }

    .strip-item:first-child {
      padding-left: 0;
    }

    .strip-item:last-child {
      padding-right: 0;
    }

    .strip-item + .strip-item {
      border-left: 1px solid var(--color-border);
    }

    .card-footer {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
</style>
