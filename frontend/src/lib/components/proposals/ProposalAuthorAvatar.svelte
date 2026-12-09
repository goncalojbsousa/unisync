<script lang="ts">
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import type { ProposalItem } from "$lib/proposals/data";

  interface Props {
    proposal: ProposalItem;
  }

  let { proposal }: Props = $props();
</script>

<span class="avatar" aria-hidden="true">
  <Avatar name={proposal.authorName} image={proposal.authorImage} />
</span>

<style>
  .avatar {
    width: 1.5rem;
    height: 1.5rem;
    margin-right: var(--space-1);
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: 0.5625rem;
    font-weight: 800;
    letter-spacing: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
  }
</style>
