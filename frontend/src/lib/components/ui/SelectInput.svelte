<script lang="ts">
  import { tick } from "svelte";
  import { normalizeSearchText } from "$lib/utils/text";

  export interface SelectOption {
    value: string;
    label: string;
    group?: string;
  }

  interface Props {
    id: string;
    label: string;
    value: string;
    options: SelectOption[];
    helper?: string;
    error?: string | null;
    required?: boolean;
    disabled?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
  }

  let {
    id,
    label,
    value = $bindable(""),
    options,
    helper,
    error = null,
    required = false,
    disabled = false,
    searchable = false,
    searchPlaceholder = "Pesquisar...",
  }: Props = $props();

  let isOpen = $state(false);
  let searchQuery = $state("");
  let highlightedIndex = $state(0);
  let menuStyle = $state("");

  let wrapperEl = $state<HTMLDivElement | null>(null);
  let triggerEl = $state<HTMLButtonElement | null>(null);
  let menuEl = $state<HTMLDivElement | null>(null);
  let searchEl = $state<HTMLInputElement | null>(null);
  let listEl = $state<HTMLDivElement | null>(null);

  const hintId = $derived(`${id}-hint`);
  const listboxId = $derived(`${id}-listbox`);
  const showSearch = $derived(searchable || options.length > 8);

  const selectedOption = $derived(
    options.find((option) => option.value === value) ?? options[0] ?? null
  );

  const filteredOptions = $derived.by(() => {
    const query = normalizeSearchText(searchQuery.trim());
    if (!query) return options;
    return options.filter(
      (option) =>
        normalizeSearchText(option.label).includes(query) ||
        (option.group ? normalizeSearchText(option.group).includes(query) : false)
    );
  });

  function updateMenuPosition() {
    if (!triggerEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const estimatedHeight = showSearch ? 268 : 224;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    if (openUpward) {
      const bottom = window.innerHeight - rect.top + 6;
      menuStyle = `left: ${rect.left}px; width: ${rect.width}px; bottom: ${bottom}px;`;
    } else {
      const top = rect.bottom + 6;
      menuStyle = `left: ${rect.left}px; width: ${rect.width}px; top: ${top}px;`;
    }
  }

  async function openMenu() {
    if (isOpen) return;
    searchQuery = "";
    const currentIdx = options.findIndex((option) => option.value === value);
    highlightedIndex = Math.max(currentIdx, 0);
    updateMenuPosition();
    isOpen = true;
    await tick();
    updateMenuPosition();
    if (showSearch) {
      searchEl?.focus();
    }
    scrollHighlightedIntoView();
  }

  function closeMenu(restoreFocus = false) {
    if (!isOpen) return;
    isOpen = false;
    searchQuery = "";
    if (restoreFocus) {
      triggerEl?.focus();
    }
  }

  function toggleMenu() {
    if (disabled) return;
    if (isOpen) {
      closeMenu();
    } else {
      void openMenu();
    }
  }

  function selectOption(option: SelectOption) {
    value = option.value;
    closeMenu(true);
  }

  function scrollHighlightedIntoView() {
    if (!listEl) return;
    const item = listEl.querySelector<HTMLElement>(`[data-option-index="${highlightedIndex}"]`);
    item?.scrollIntoView({ block: "nearest" });
  }

  function handleTriggerKeydown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        void openMenu();
      } else {
        moveHighlight(event.key === "ArrowDown" ? 1 : -1);
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen && filteredOptions[highlightedIndex]) {
        selectOption(filteredOptions[highlightedIndex]);
      } else {
        void openMenu();
      }
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
    }
  }

  function handleMenuKeydown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveHighlight(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filteredOptions[highlightedIndex]) {
        selectOption(filteredOptions[highlightedIndex]);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
    } else if (event.key === "Tab") {
      closeMenu();
    }
  }

  function moveHighlight(delta: number) {
    const count = filteredOptions.length;
    if (count === 0) return;
    highlightedIndex = (highlightedIndex + delta + count) % count;
    void tick().then(scrollHighlightedIntoView);
  }

  function handleWindowPointerDown(event: PointerEvent) {
    if (!isOpen) return;
    const target = event.target as Node | null;
    if (wrapperEl?.contains(target) || menuEl?.contains(target)) return;
    closeMenu();
  }

  function handleWindowScroll(event: Event) {
    if (!isOpen) return;
    const target = event.target as Node | null;
    if (menuEl && target && menuEl.contains(target)) return;
    updateMenuPosition();
  }

  $effect(() => {
    if (highlightedIndex >= filteredOptions.length) {
      highlightedIndex = Math.max(0, filteredOptions.length - 1);
    }
  });
</script>

<svelte:window
  onkeydown={(event) => {
    if (isOpen && menuEl?.contains(event.target as Node | null)) {
      handleMenuKeydown(event);
    }
  }}
  onpointerdown={handleWindowPointerDown}
  onresize={() => {
    if (isOpen) updateMenuPosition();
  }}
  onscrollcapture={handleWindowScroll}
/>

<div class="field" bind:this={wrapperEl}>
  <label class="label" for={id}>
    {label}
    {#if required}
      <span class="required" aria-hidden="true">*</span>
    {/if}
  </label>

  <div class="select-wrapper">
    <button
      bind:this={triggerEl}
      {id}
      type="button"
      {disabled}
      class="select"
      class:is-open={isOpen}
      class:has-error={Boolean(error)}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-controls={listboxId}
      aria-required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={error || helper ? hintId : undefined}
      onclick={toggleMenu}
      onkeydown={handleTriggerKeydown}
    >
      <span class="select-value">{selectedOption?.label ?? ""}</span>
    </button>

    <svg
      class="chevron"
      class:is-open={isOpen}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </div>

  {#if isOpen}
    <div
      bind:this={menuEl}
      class="dropdown-menu"
      style={menuStyle}
      role="dialog"
      aria-label={label}
    >
      {#if showSearch}
        <div class="search-wrap">
          <svg class="search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="4.75" stroke="currentColor" stroke-width="1.4" />
            <path
              d="M10.75 10.75L14 14"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
            />
          </svg>
          <input
            bind:this={searchEl}
            type="text"
            class="search-input"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            bind:value={searchQuery}
            oninput={() => {
              highlightedIndex = 0;
            }}
          >
        </div>
      {/if}

      <div bind:this={listEl} id={listboxId} class="options-list" role="listbox" aria-label={label}>
        {#if filteredOptions.length === 0}
          <div class="empty-state">Sem resultados para "{searchQuery.trim()}"</div>
        {:else}
          {#each filteredOptions as option, index (option.value)}
            {@const prevGroup = index > 0 ? filteredOptions[index - 1]?.group : undefined}
            {#if option.group && option.group !== prevGroup}
              <div class="group-header" role="presentation">{option.group}</div>
            {/if}

            <button
              type="button"
              role="option"
              data-option-index={index}
              aria-selected={option.value === value}
              class="option-btn"
              class:is-selected={option.value === value}
              class:is-highlighted={index === highlightedIndex}
              onmouseenter={() => {
                highlightedIndex = index;
              }}
              onclick={() => selectOption(option)}
            >
              <span class="option-label">{option.label}</span>
              {#if option.value === value}
                <svg class="check-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 5"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              {/if}
            </button>
          {/each}
        {/if}
      </div>
    </div>
  {/if}

  {#if error}
    <p id={hintId} class="message error" role="alert">{error}</p>
  {:else if helper}
    <p id={hintId} class="message helper">{helper}</p>
  {/if}
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .label {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .required {
    margin-left: 0.125rem;
  }

  .select-wrapper {
    position: relative;
  }

  .select {
    width: 100%;
    height: var(--control-height);
    padding: 0 2.5rem 0 0.875rem;
    display: flex;
    align-items: center;
    text-align: left;
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    color: var(--color-text);
    outline: none;
    cursor: pointer;
    transition: border-color var(--transition-fast);
  }

  .select-value {
    display: block;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .select:focus,
  .select.is-open {
    border-color: var(--color-border-focus);
  }

  .select.has-error {
    border-color: var(--color-danger-border);
  }

  .select:disabled {
    background-color: var(--color-surface-muted);
    color: var(--color-text-muted);
    cursor: not-allowed;
  }

  .chevron {
    position: absolute;
    right: 0.875rem;
    top: 50%;
    transform: translateY(-50%);
    width: 1rem;
    height: 1rem;
    color: var(--color-text-secondary);
    pointer-events: none;
    transition: transform var(--transition-fast);
  }

  .chevron.is-open {
    transform: translateY(-50%) rotate(180deg);
  }

  .dropdown-menu {
    position: fixed;
    z-index: var(--z-dropdown);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-popover);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .search-wrap {
    position: relative;
    display: flex;
    align-items: center;
    padding: var(--space-2);
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-surface-card);
  }

  .search-icon {
    position: absolute;
    left: 1rem;
    width: 0.875rem;
    height: 0.875rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .search-input {
    width: 100%;
    height: 2rem;
    padding: 0 var(--space-3) 0 1.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-xs);
    outline: none;
    transition: border-color var(--transition-fast);
  }

  .search-input::placeholder {
    color: var(--color-text-muted);
  }

  .search-input:focus {
    border-color: var(--color-border-focus);
  }

  .options-list {
    max-height: 13.5rem;
    overflow-y: auto;
    padding: var(--space-1);
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  .group-header {
    padding: 0.4rem 0.625rem 0.2rem;
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .option-btn {
    width: 100%;
    padding: 0.475rem 0.625rem;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text);
    font-size: 0.8125rem;
    text-align: left;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    cursor: pointer;
    transition: background-color var(--transition-fast);
  }

  .option-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .option-btn.is-highlighted {
    background-color: var(--color-surface-muted);
  }

  .option-btn.is-selected {
    background-color: var(--color-primary-soft);
    font-weight: 700;
  }

  .check-icon {
    width: 0.9rem;
    height: 0.9rem;
    color: var(--color-text);
    flex-shrink: 0;
  }

  .empty-state {
    padding: var(--space-4) var(--space-3);
    text-align: center;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .message {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.4;
  }

  .helper {
    color: var(--color-text-muted);
  }

  .error {
    color: var(--color-danger);
    font-weight: 500;
  }
</style>
