<script lang="ts">
  import { tick } from "svelte";
  import { type Contact, type Conversation, searchContacts } from "$lib/chat/service";
  import ConversationAvatar from "$lib/components/chat/ConversationAvatar.svelte";
  import DialogModal from "$lib/components/ui/DialogModal.svelte";
  import PageStatusState from "$lib/components/ui/PageStatusState.svelte";
  import TextInput from "$lib/components/ui/TextInput.svelte";

  interface Props {
    open: boolean;
    onClose: () => void;
    onSelect: (contact: Conversation) => void;
  }

  let { open, onClose, onSelect }: Props = $props();

  const SEARCH_ID = "direct-search";

  const SEARCH_DELAY_MS = 200;

  let contacts = $state<Contact[]>([]);
  let loadState = $state<"loading" | "ready" | "error">("loading");
  let query = $state("");
  let lastSearch = 0;

  async function search(text: string) {
    lastSearch += 1;
    const current = lastSearch;
    try {
      const found = await searchContacts(text);
      // Ignora respostas de pesquisas antigas
      if (current !== lastSearch) return;
      contacts = found;
      loadState = "ready";
    } catch (err) {
      if (current !== lastSearch) return;
      console.error("[chat] Erro ao pesquisar pessoas:", err);
      loadState = "error";
    }
  }

  function retry() {
    loadState = "loading";
    void search(query.trim());
  }

  $effect(() => {
    if (!open) return;
    query = "";
    contacts = [];
    loadState = "loading";
    void tick().then(() => document.getElementById(SEARCH_ID)?.focus());
  });

  // Espera que o utilizador pare de escrever antes de pesquisar
  $effect(() => {
    if (!open) return;
    const text = query.trim();
    const timer = setTimeout(() => void search(text), text ? SEARCH_DELAY_MS : 0);
    return () => clearTimeout(timer);
  });
</script>

<DialogModal {open} title="Nova mensagem" titleId="new-direct-title" {onClose}>
  <TextInput
    id={SEARCH_ID}
    label="Para quem?"
    placeholder="Nome ou número de aluno"
    autocomplete="off"
    bind:value={query}
  />
  <div class="results">
    {#if loadState !== "ready"}
      <PageStatusState
        loading={loadState === "loading"}
        error={loadState === "error" ? "Não foi possível pesquisar." : null}
        loadingLabel="A carregar pessoas…"
        onRetry={retry}
      />
    {:else}
      <ul>
        {#each contacts as contact (contact.key)}
          <li>
            <button type="button" class="contact" onclick={() => onSelect(contact)}>
              <ConversationAvatar conversation={contact} />
              <span class="identity">
                <strong>{contact.title}</strong>
                <span class="details num">
                  {[contact.subtitle, contact.studentNumber].filter(Boolean).join(" · ")}
                </span>
              </span>
            </button>
          </li>
        {:else}
          <li class="empty" role="status">Ninguém encontrado com esse nome ou número.</li>
        {/each}
      </ul>
    {/if}
  </div>
</DialogModal>

<style>
  .results {
    height: 20rem;
    max-height: 50vh;
    margin: var(--space-3) calc(var(--space-5) * -1) calc(var(--space-5) * -1);
    overflow-y: auto;
    border-top: 1px solid var(--color-border-subtle);
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .contact {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-5);
    border: 0;
    border-bottom: 1px solid var(--color-border-subtle);
    background-color: transparent;
    text-align: left;
    transition: background-color var(--transition-fast);
  }

  .contact:focus-visible {
    box-shadow: inset 0 0 0 2px var(--color-primary);
  }

  .identity {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  strong {
    font-size: 0.90625rem;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .details {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .empty {
    padding: var(--space-4) var(--space-5);
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  @media (hover: hover) and (pointer: fine) {
    .contact:hover {
      background-color: var(--color-bg-subtle);
    }
  }
</style>
