<script lang="ts">
  import { API_URL } from "$lib/config";
  import { getUserInitials } from "$lib/onboarding/catalog";

  // Conteúdo de um avatar: a fotografia ou, se não existir ou falhar, as iniciais.
  // O elemento à volta define o tamanho, a forma e as cores.
  interface Props {
    name: string;
    image?: string | null;
  }

  let { name, image = null }: Props = $props();

  let failedImage = $state<string | null>(null);
</script>

{#if image && image !== failedImage}
  <!-- biome-ignore lint/a11y/noNoninteractiveElementInteractions: só deteta falhas a carregar -->
  <img
    src={`${API_URL}${image}`}
    alt=""
    draggable="false"
    onerror={() => {
      failedImage = image;
    }}
  >
{:else}
  {getUserInitials(name)}
{/if}

<style>
  img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }
</style>
