<script lang="ts">
  import type { NavItemId } from "$lib/components/layout/navigation";

  interface Props {
    id: NavItemId;
  }

  let { id }: Props = $props();
</script>

<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
  {#if id === "calendario"}
    <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" stroke-width="1.6" />
    <path
      d="M3 8h14M7 2.5v3M13 2.5v3"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  {:else if id === "avaliacoes"}
    <rect x="3.5" y="3.5" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.6" />
    <path
      d="M7 10.2L9 12.2L13.2 8"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {:else if id === "turma"}
    <path
      d="M3.5 5.2C3.5 4.54 4.04 4 4.7 4H7.5C8.88 4 10 5.12 10 6.5V16C10 15.17 9.33 14.5 8.5 14.5H4.7C4.04 14.5 3.5 13.96 3.5 13.3V5.2Z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
    <path
      d="M16.5 5.2C16.5 4.54 15.96 4 15.3 4H12.5C11.12 4 10 5.12 10 6.5V16C10 15.17 10.67 14.5 11.5 14.5H15.3C15.96 14.5 16.5 13.96 16.5 13.3V5.2Z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
  {:else if id === "conversas"}
    <path
      d="M5 4H15C16.1 4 17 4.9 17 6V12C17 13.1 16.1 14 15 14H9.5L6 16.8V14H5C3.9 14 3 13.1 3 12V6C3 4.9 3.9 4 5 4Z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
    <path
      d="M6.5 7.7H13.5M6.5 10.5H11"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  {:else if id === "docente"}
    <path
      d="M10 4L17 7.5L10 11L3 7.5L10 4Z"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
    <path
      d="M6 9.5V13C6 14.4 7.8 15.5 10 15.5C12.2 15.5 14 14.4 14 13V9.5"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  {:else if id === "admin-utilizadores"}
    <circle cx="8" cy="7" r="2.75" stroke="currentColor" stroke-width="1.6" />
    <path
      d="M3.2 15.8C4 13.4 5.7 12.2 8 12.2C10.3 12.2 12 13.4 12.8 15.8"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
    <circle cx="13.8" cy="7.8" r="2" stroke="currentColor" stroke-width="1.5" />
    <path
      d="M14.5 12.6C15.9 13 16.9 14 17.3 15.6"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  {:else if id === "admin-avaliacoes"}
    <path
      d="M4 5.5H16M4 10H16M4 14.5H11"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
    <circle cx="14.5" cy="14.5" r="2" stroke="currentColor" stroke-width="1.5" />
  {:else}
    <circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.6" />
    <path
      d="M4.5 16.2C5.4 13.5 7.4 12.2 10 12.2C12.6 12.2 14.6 13.5 15.5 16.2"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  {/if}
</svg>
