<script lang="ts">
  import type { NavItemId } from "$lib/components/layout/navigation";

  interface Props {
    id: NavItemId;
  }

  let { id }: Props = $props();
</script>

<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
  {#if id === "calendario"}
    <rect x="3" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
    <rect x="11" y="3" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
    <rect x="3" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
    <rect x="11" y="11" width="6" height="6" rx="1.2" stroke="currentColor" stroke-width="1.6" />
  {:else if id === "avaliacoes"}
    <rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" stroke-width="1.6" />
    <path
      d="M7.5 10L9.2 11.7L12.8 8.1"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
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
