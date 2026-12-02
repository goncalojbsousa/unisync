<script lang="ts">
  import type { PreviewWeek } from "$lib/auth/constants";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { DashboardAssessment } from "$lib/dashboard/data";

  interface Props {
    nextAssessment: DashboardAssessment | null;
    nextLabel: string;
    peakWeek: PreviewWeek | null;
    pendingCount: number;
  }

  let { nextAssessment, nextLabel, peakWeek, pendingCount }: Props = $props();

  const peakTone = $derived(
    peakWeek && peakWeek.count >= 4 ? "heavy" : peakWeek && peakWeek.count >= 2 ? "mid" : "calm"
  );
</script>

<section class="facts" aria-label="Resumo do semestre">
  <div class="fact">
    <MonoLabel>Próxima avaliação</MonoLabel>
    <strong>{nextAssessment ? nextLabel : "Sem avaliações marcadas"}</strong>
  </div>
  <div class="fact" class:heavy={peakTone === "heavy"}>
    <MonoLabel tone={peakTone === "heavy" ? "heavy" : peakTone} dot>Semana mais pesada</MonoLabel>
    <strong class="num">
      {peakWeek && peakWeek.count > 0
        ? `Semana ${peakWeek.week}, com ${peakWeek.count}`
        : "Nenhuma por agora"}
    </strong>
  </div>
  <div class="fact">
    <MonoLabel tone="mid" dot>Por confirmar</MonoLabel>
    <strong class="num">
      {pendingCount === 0
        ? "Tudo confirmado"
        : `${pendingCount} ${pendingCount === 1 ? "data nova" : "datas novas"}`}
    </strong>
  </div>
</section>

<style>
  .facts {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
  }

  .fact {
    padding: 0.875rem 0;
    border-top: 1px solid var(--color-border-subtle);
  }

  .fact:first-child {
    border-top: 0;
  }

  .fact :global(.mono-label.tone-mid) {
    color: var(--color-text-muted);
    font-weight: 500;
  }

  strong {
    display: block;
    margin-top: 6px;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .fact.heavy strong {
    color: var(--color-load-high-text);
  }

  @media (min-width: 960px) {
    .facts {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .fact {
      padding: var(--space-4) var(--space-6);
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }

    .fact:first-child {
      padding-left: 0;
      border-left: 0;
    }
  }
</style>
