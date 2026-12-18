<script lang="ts">
  import { SEMESTER_MAX_DATE, SEMESTER_MIN_DATE } from "@unisync/shared/semester";
  import SelectInput from "$lib/components/ui/SelectInput.svelte";
  import { ASSESSMENT_TYPES, type AssessmentType, CLASS_SCOPE_CHOICES } from "$lib/dashboard/data";

  interface Props {
    /** Prefixo dos ids dos campos, para os ligar às etiquetas. */
    idPrefix: string;
    type: AssessmentType;
    classScope: string;
    date: string;
    time: string;
    weight: string;
  }

  let {
    idPrefix,
    type = $bindable(),
    classScope = $bindable(),
    date = $bindable(),
    time = $bindable(),
    weight = $bindable(),
  }: Props = $props();

  const typeOptions = ASSESSMENT_TYPES.map((item) => ({ value: item, label: item }));
</script>

<div class="two-cols">
  <SelectInput
    id={`${idPrefix}-type`}
    label="Tipo de avaliação"
    required
    options={typeOptions}
    bind:value={type}
  />

  <fieldset class="native-field class-field">
    <legend class="field-label">Turma <span aria-hidden="true">*</span></legend>
    <div class="class-segmented">
      {#each CLASS_SCOPE_CHOICES as option (option.value)}
        <button
          type="button"
          class="class-seg-btn"
          class:active={classScope === option.value}
          onclick={() => {
            classScope = option.value;
          }}
        >
          {option.short}
        </button>
      {/each}
    </div>
  </fieldset>
</div>

<div class="three-cols">
  <div class="native-field">
    <label class="field-label" for={`${idPrefix}-date`}>
      Data <span aria-hidden="true">*</span>
    </label>
    <input
      id={`${idPrefix}-date`}
      type="date"
      class="native-input"
      min={SEMESTER_MIN_DATE}
      max={SEMESTER_MAX_DATE}
      required
      bind:value={date}
    >
  </div>

  <div class="native-field">
    <label class="field-label" for={`${idPrefix}-time`}>Hora (opcional)</label>
    <input id={`${idPrefix}-time`} type="time" class="native-input" bind:value={time}>
  </div>

  <div class="native-field">
    <label class="field-label" for={`${idPrefix}-weight`}>
      Peso <span aria-hidden="true">*</span>
    </label>
    <div class="suffix-input-wrap">
      <input
        id={`${idPrefix}-weight`}
        type="number"
        class="native-input"
        min="1"
        max="100"
        required
        bind:value={weight}
      >
      <span class="input-suffix" aria-hidden="true">%</span>
    </div>
  </div>
</div>

<style>
  .two-cols,
  .three-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .class-field {
    border: 0;
    margin: 0;
    padding: 0;
  }

  .class-field legend {
    padding: 0;
    margin-bottom: var(--space-2);
  }

  .class-segmented {
    height: var(--control-height);
    display: grid;
    grid-template-columns: 1.55fr repeat(3, 1fr);
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    gap: 0.2rem;
  }

  .class-seg-btn {
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .class-seg-btn:hover {
    color: var(--color-text);
  }

  .class-seg-btn.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  @media (min-width: 640px) {
    .two-cols {
      grid-template-columns: 1.1fr 1fr;
    }

    .three-cols {
      grid-template-columns: 1.3fr 1fr 0.7fr;
    }
  }
</style>
