<script lang="ts">
  import type { ClassMember } from "$lib/class/service";
  import DelegateElectionForm from "$lib/components/class/DelegateElectionForm.svelte";
  import DelegateElectionResults from "$lib/components/class/DelegateElectionResults.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { ElectionItem } from "$lib/elections/service";

  interface Props {
    delegate: ClassMember | null;
    activeElection: ElectionItem | null;
    currentUserId: string | null;
    canManage: boolean;
    isVoting: boolean;
    isNominating: boolean;
    isClosing: boolean;
    onVote: (candidateUserId: string) => Promise<void> | void;
    onNominate: (pitch: string) => Promise<void> | void;
    onCloseElection: () => Promise<void> | void;
    onOpenCreateElection: () => void;
  }

  let {
    delegate,
    activeElection,
    currentUserId,
    canManage,
    isVoting,
    isNominating,
    isClosing,
    onVote,
    onNominate,
    onCloseElection,
    onOpenCreateElection,
  }: Props = $props();

  let showClosedResults = $state(false);

  const hasOpenElection = $derived(activeElection?.status === "open");
  const hasClosedElection = $derived(activeElection?.status === "closed");
</script>

<aside class="panel" aria-label="Representação e eleição do delegado">
  {#if hasOpenElection && activeElection}
    <DelegateElectionForm
      election={activeElection}
      {currentUserId}
      {canManage}
      {isVoting}
      {isNominating}
      {isClosing}
      {onVote}
      {onNominate}
      {onCloseElection}
    />
  {:else if delegate}
    <div class="panel-top">
      <MonoLabel tone="calm" dot>Delegado ativo</MonoLabel>
      <span class="meta-label">Representante</span>
    </div>

    <h2>{delegate.name}</h2>
    <p class="email">{delegate.email}</p>
    <p class="description">
      Representa a turma junto dos docentes e pode abrir votações para propor alterações de datas de
      avaliação.
    </p>

    {#if hasClosedElection && activeElection && showClosedResults}
      <DelegateElectionResults election={activeElection} />
    {/if}

    <div class="panel-footer">
      {#if hasClosedElection}
        <button
          type="button"
          class="text-link-button"
          onclick={() => {
            showClosedResults = !showClosedResults;
          }}
        >
          {showClosedResults ? "Ocultar resultados" : "Ver resultados da última eleição →"}
        </button>
      {/if}
      {#if canManage}
        <Button variant="ghost" size="sm" fullWidth onclick={onOpenCreateElection}>
          Abrir nova eleição
        </Button>
      {/if}
    </div>
  {:else}
    <div class="panel-top">
      <MonoLabel tone="mid" dot>Sem delegado</MonoLabel>
      <span class="meta-label">Por eleger</span>
    </div>

    <h2>Ainda sem delegado</h2>
    <p class="description">
      Esta turma ainda não tem delegado eleito. Quando abrir a eleição, os estudantes podem
      candidatar-se e votar diretamente aqui.
    </p>

    {#if canManage}
      <div class="action-stack">
        <Button variant="dark" size="lg" fullWidth onclick={onOpenCreateElection}>
          Abrir eleição do delegado
        </Button>
      </div>
    {/if}
  {/if}
</aside>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    padding: 1.75rem var(--space-5) 7rem;
    background-color: var(--color-bg-subtle);
    border-top: 1px solid var(--color-border);
  }

  .panel-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
    padding-bottom: 0.875rem;
    border-bottom: 1px solid var(--color-border);
  }

  .meta-label {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  h2 {
    margin: var(--space-6) 0 0;
    font-size: 1.625rem;
    line-height: 1.15;
    letter-spacing: -0.03em;
    font-weight: 800;
    text-wrap: balance;
  }

  .email {
    margin: 0.35rem 0 0;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .description {
    margin: var(--space-3) 0 0;
    font-size: 0.90625rem;
    line-height: 1.55;
    color: var(--color-text-secondary);
  }

  .action-stack {
    margin-top: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .panel-footer {
    margin-top: auto;
    padding-top: var(--space-8);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .text-link-button {
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-text-decor);
    text-underline-offset: 4px;
  }

  @media (hover: hover) and (pointer: fine) {
    .text-link-button:hover {
      text-decoration-color: var(--color-text);
    }
  }

  @media (min-width: 960px) {
    .panel {
      padding: 1.875rem var(--space-8) 4.5rem;
      border-top: 0;
      border-left: 1px solid var(--color-border);
    }
  }
</style>
