<script lang="ts">
  import type { SelectOption } from "$lib/components/ui/SelectInput.svelte";

  interface PickField {
    id: string;
    label: string;
    options: SelectOption[];
    /** Texto principal e secundário mostrados (ex.: "SIR", "Sistemas de Informação em Rede"). */
    main: string;
    sub?: string;
  }

  interface Props {
    fields: PickField[];
    values: Record<string, string>;
    onchange: (id: string, value: string) => void;
  }

  let { fields, values, onchange }: Props = $props();
</script>

<section class="pick" aria-label="Escolher avaliação">
  {#each fields as field (field.id)}
    <label class="pick-field">
      <span class="lbl">{field.label}</span>
      <strong
        >{field.main}{#if field.sub}
          <em> · {field.sub}</em>
        {/if}</strong
      >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M4.5 6.5L8 10l3.5-3.5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <select
        value={values[field.id]}
        aria-label={field.label}
        onchange={(event) => onchange(field.id, event.currentTarget.value)}
      >
        {#each field.options as option (option.value)}
          <option value={option.value}>{option.label}</option>
        {/each}
      </select>
    </label>
  {/each}
</section>

<style>
  .pick {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
  }

  .pick-field {
    position: relative;
    display: block;
    padding: var(--space-3) 0;
    border-top: 1px solid var(--color-border-subtle);
    transition: background-color var(--transition-fast);
  }

  .pick-field:first-child {
    border-top: 0;
  }

  .pick-field:has(select:focus-visible) {
    box-shadow: var(--focus-ring);
  }

  .lbl {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 500;
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  strong {
    display: block;
    margin-top: 6px;
    padding-right: 1.375rem;
    font-size: var(--text-base);
    font-weight: 750;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  em {
    font-style: normal;
    font-weight: 500;
    color: var(--color-text-muted);
  }

  svg {
    position: absolute;
    right: 0;
    bottom: 1.0625rem;
    width: 0.9375rem;
    height: 0.9375rem;
    color: var(--color-text-muted);
  }

  select {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }

  @media (hover: hover) and (pointer: fine) {
    .pick-field:hover {
      background-color: var(--color-bg-subtle);
    }
  }

  @media (min-width: 960px) {
    .pick {
      grid-template-columns: 1.5fr 0.75fr 1fr;
    }

    .pick-field {
      padding: 0.875rem var(--space-6);
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }

    .pick-field:first-child {
      padding-left: 0;
      border-left: 0;
    }

    svg {
      right: 1.125rem;
    }
  }
</style>
