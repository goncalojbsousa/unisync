<script lang="ts">
  import OnboardingCard from "$lib/components/onboarding/OnboardingCard.svelte";
  import UnitRow from "$lib/components/onboarding/UnitRow.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import type { SelectedUnit } from "$lib/onboarding/catalog";

  interface Props {
    units: SelectedUnit[];
    retakeCount: number;
    isFinishing: boolean;
    onBack: () => void;
    onFinish: () => void;
  }

  let { units, retakeCount, isFinishing, onBack, onFinish }: Props = $props();

  const count = $derived(
    `${units.length} ${units.length === 1 ? "UC" : "UCs"}${retakeCount > 0 ? ` · ${retakeCount} em atraso` : ""}`
  );
</script>

<OnboardingCard
  title="Resumo das tuas UCs"
  meta="Todas as UCs selecionadas ficam incluídas no teu calendário colaborativo."
  {count}
>
  {#snippet icon()}
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M5.5 10.5L8.5 13.5L14.5 6.8"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  {/snippet}

  <div class="units-list">
    {#each units as unit (unit.unitId)}
      <UnitRow {unit}>
        <span class="summary-class-pill">{unit.className}</span>
      </UnitRow>
    {/each}
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={onBack}>Voltar</Button>
    <Button loading={isFinishing} onclick={onFinish}>
      <span>Entrar no UniSync</span>
      <span aria-hidden="true">→</span>
    </Button>
  {/snippet}
</OnboardingCard>

<style>
  .units-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: min(21rem, 42vh);
    overflow-y: auto;
    padding-right: 0.2rem;
  }

  .summary-class-pill {
    padding: 0.3rem 0.7rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    width: fit-content;
    flex-shrink: 0;
  }
</style>
