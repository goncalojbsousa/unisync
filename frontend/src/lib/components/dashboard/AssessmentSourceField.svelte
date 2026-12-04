<script lang="ts">
  import type { AssessmentSourceKind } from "$lib/dashboard/data";

  interface Props {
    sourceKind: AssessmentSourceKind;
    sourceValue: string;
    photoFileName: string;
    onSelectKind: (kind: AssessmentSourceKind) => void;
    onPhotoChange: (event: Event) => void;
  }

  let {
    sourceKind,
    sourceValue = $bindable(),
    photoFileName,
    onSelectKind,
    onPhotoChange,
  }: Props = $props();

  const SOURCE_TABS: readonly { id: AssessmentSourceKind; label: string }[] = [
    { id: "moodle", label: "Link Moodle" },
    { id: "photo", label: "Foto do slide" },
    { id: "class", label: "Dito na aula" },
  ];
</script>

<div class="field-group">
  <span class="field-label">Fonte da informação <span aria-hidden="true">*</span></span>

  <div class="source-row">
    <div class="source-segmented" role="tablist" aria-label="Fonte da informação">
      {#each SOURCE_TABS as tab (tab.id)}
        <button
          type="button"
          role="tab"
          aria-selected={sourceKind === tab.id}
          class="source-tab"
          class:active={sourceKind === tab.id}
          onclick={() => onSelectKind(tab.id)}
        >
          {tab.label}
        </button>
      {/each}
    </div>

    {#if sourceKind === "moodle"}
      <input
        id="assessment-source-moodle"
        type="url"
        class="native-input"
        aria-label="Link Moodle"
        placeholder="https://elearning.ipvc.pt/mod/assign/..."
        bind:value={sourceValue}
      >
    {:else if sourceKind === "photo"}
      <label class="file-picker" for="assessment-source-photo">
        <input
          id="assessment-source-photo"
          type="file"
          accept="image/jpeg,image/png"
          class="file-input"
          onchange={onPhotoChange}
        >
        <span>{photoFileName || "Escolher imagem JPG ou PNG (até 10 MB)"}</span>
      </label>
    {:else}
      <input
        id="assessment-source-class"
        type="text"
        class="native-input"
        aria-label="Aula onde foi anunciada"
        placeholder="Ex.: Aula teórica de terça-feira"
        bind:value={sourceValue}
      >
    {/if}
  </div>
</div>

<style>
  .field-group,
  .source-row {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .field-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .source-segmented {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    gap: 0.2rem;
  }

  .source-tab {
    border: none;
    background: transparent;
    padding: 0.35rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .source-tab.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .native-input {
    width: 100%;
    height: var(--control-height);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    transition: border-color var(--transition-fast);
  }

  .native-input::placeholder {
    color: var(--color-text-muted);
  }

  .native-input:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .file-picker {
    min-height: var(--control-height);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px dashed var(--color-border-strong);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 600;
    display: flex;
    align-items: center;
    cursor: pointer;
  }

  .file-picker:hover {
    border-color: var(--color-border-focus);
    color: var(--color-text);
  }

  .file-input {
    display: none;
  }
</style>
