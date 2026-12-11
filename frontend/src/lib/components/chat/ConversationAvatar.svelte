<script lang="ts">
  import type { Conversation } from "$lib/chat/service";
  import Avatar from "$lib/components/ui/Avatar.svelte";

  interface Props {
    conversation: Pick<Conversation, "kind" | "title" | "image">;
  }

  let { conversation }: Props = $props();
</script>

<!-- Redondo para pessoas, quadrado para os canais -->
<span class="avatar" class:channel={conversation.kind !== "direct"} aria-hidden="true">
  {#if conversation.kind === "unit"}
    {conversation.title}
  {:else}
    <Avatar name={conversation.title} image={conversation.image} />
  {/if}
</span>

<style>
  .avatar {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .channel {
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
    font-size: var(--text-2xs);
  }
</style>
