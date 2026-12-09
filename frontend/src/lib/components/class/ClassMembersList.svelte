<script lang="ts">
  import type { ClassMember } from "$lib/class/service";
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import ListSlider from "$lib/components/ui/ListSlider.svelte";
  import Pill from "$lib/components/ui/Pill.svelte";

  interface Props {
    members: ClassMember[];
    totalCount: number;
    onSelectMember?: (member: ClassMember) => void;
  }

  let { members, totalCount, onSelectMember }: Props = $props();

  const PAGE_SIZE = 6;
  let currentPage = $state(1);

  const safePage = $derived(
    Math.min(Math.max(1, currentPage), Math.max(1, Math.ceil(members.length / PAGE_SIZE)))
  );
  const visibleMembers = $derived(members.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE));
</script>

<section class="block" aria-label="Colegas inscritos">
  <div class="blk-h">
    <h2>Colegas da turma</h2>
    <span class="count num"> {totalCount} {totalCount === 1 ? "estudante" : "estudantes"} </span>
  </div>

  {#if members.length === 0}
    <p class="empty">Ainda não há colegas registados nesta turma.</p>
  {:else}
    <ul class="rows">
      {#each visibleMembers as member (member.id)}
        <li class="row-item">
          {#if onSelectMember}
            <button type="button" class="row is-clickable" onclick={() => onSelectMember(member)}>
              <span class="avatar" aria-hidden="true"
                ><Avatar name={member.name} image={member.image} /></span
              >
              <div class="identity">
                <span class="name">
                  <strong>{member.name}</strong>
                  {#if member.isCurrentUser}
                    <Pill tone="mid">Tu</Pill>
                  {/if}
                </span>
                <span class="email">{member.email}</span>
              </div>
              <span class="role" class:delegate={member.role === "delegate"}>
                {#if member.role === "delegate"}
                  <i aria-hidden="true"></i>
                  Delegado
                {:else if member.role === "admin"}
                  Admin
                {:else}
                  Estudante
                {/if}
              </span>
            </button>
          {:else}
            <div class="row">
              <span class="avatar" aria-hidden="true"
                ><Avatar name={member.name} image={member.image} /></span
              >
              <div class="identity">
                <span class="name">
                  <strong>{member.name}</strong>
                  {#if member.isCurrentUser}
                    <Pill tone="mid">Tu</Pill>
                  {/if}
                </span>
                <span class="email">{member.email}</span>
              </div>
              <span class="role" class:delegate={member.role === "delegate"}>
                {#if member.role === "delegate"}
                  <i aria-hidden="true"></i>
                  Delegado
                {:else if member.role === "admin"}
                  Admin
                {:else}
                  Estudante
                {/if}
              </span>
            </div>
          {/if}
        </li>
      {/each}
    </ul>

    <ListSlider
      totalItems={members.length}
      pageSize={PAGE_SIZE}
      bind:currentPage
      label="Navegação dos colegas da turma"
    />
  {/if}
</section>

<style>
  .block {
    display: flex;
    flex-direction: column;
  }

  .blk-h {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-4);
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--color-rule);
  }

  h2 {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 750;
    letter-spacing: -0.015em;
  }

  .count {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .empty {
    margin: var(--space-4) 0 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .row-item {
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 0.8125rem 0;
    border: 0;
    background: transparent;
    text-align: left;
  }

  .row.is-clickable {
    margin: 0 -0.75rem;
    width: calc(100% + 1.5rem);
    padding: 0.8125rem 0.75rem;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: background-color var(--transition-fast);
  }

  @media (hover: hover) and (pointer: fine) {
    .row.is-clickable:hover {
      background-color: var(--color-bg-subtle);
    }
  }

  .avatar {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-muted);
    color: var(--color-text);
    font-size: var(--text-2xs);
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .identity {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
  }

  .name {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }

  .name strong {
    font-size: 0.90625rem;
    font-weight: 700;
    color: var(--color-text);
  }

  .email {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--color-text-muted);
  }

  .role {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .role.delegate {
    color: var(--color-load-low-text);
    font-weight: 700;
  }

  .role.delegate i {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-load-low);
  }
</style>
