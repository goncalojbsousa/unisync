<script lang="ts">
  import { formatWeekdayDate as shortDate } from "$lib/calendar/week";
  import type { ClassMember, ClassOverview } from "$lib/class/service";
  import DelegateElectionForm from "$lib/components/class/DelegateElectionForm.svelte";
  import DelegateElectionResults from "$lib/components/class/DelegateElectionResults.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import MonoLabel from "$lib/components/ui/MonoLabel.svelte";
  import type { ElectionItem } from "$lib/elections/service";
  import { getUserInitials } from "$lib/onboarding/catalog";
  import { getProposalTotalVotes, type ProposalItem } from "$lib/proposals/data";
  import { copyTextToClipboard } from "$lib/utils/clipboard";

  interface Props {
    delegate: ClassMember | null;
    overview?: ClassOverview | null;
    openProposals?: ProposalItem[];
    totalPending?: number;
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
    overview = null,
    openProposals = [],
    totalPending = 0,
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
  let copiedEmail = $state(false);

  const hasOpenElection = $derived(activeElection?.status === "open");
  const hasClosedElection = $derived(activeElection?.status === "closed");
  const featuredProposal = $derived(openProposals[0] ?? null);
  const featuredVotes = $derived(featuredProposal ? getProposalTotalVotes(featuredProposal) : 0);

  async function handleCopyEmail(email: string) {
    copiedEmail = await copyTextToClipboard(email);
    if (copiedEmail) {
      setTimeout(() => {
        copiedEmail = false;
      }, 2000);
    }
  }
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
      <span class="meta-label">{overview?.termLabel ?? "Representante"}</span>
    </div>

    <div class="delegate-header">
      <span class="delegate-avatar" aria-hidden="true">{getUserInitials(delegate.name)}</span>
      <div class="delegate-identity">
        <h2>{delegate.name}</h2>
        <p class="email">{delegate.email}</p>
      </div>
    </div>

    <p class="description">
      Representa a turma junto dos docentes e pode abrir votações para propor alterações de datas de
      avaliação.
    </p>

    <div class="contact-actions">
      <a class="contact-btn primary" href={`mailto:${delegate.email}`}>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect
            x="2"
            y="3.5"
            width="12"
            height="9"
            rx="1.5"
            stroke="currentColor"
            stroke-width="1.4"
          />
          <path
            d="M2.5 4.5L8 8.5L13.5 4.5"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>Enviar email</span>
      </a>
      <button type="button" class="contact-btn" onclick={() => handleCopyEmail(delegate.email)}>
        {copiedEmail ? "Email copiado" : "Copiar email"}
      </button>
    </div>

    {#if overview}
      <dl class="mandate-list" aria-label="Resumo do mandato">
        <div class="mandate-row">
          <dt>Turma</dt>
          <dd class="num">
            {overview.courseCode} · {overview.curricularYear}.º ano, {overview.baseClass}
          </dd>
        </div>
        <div class="mandate-row">
          <dt>Representados</dt>
          <dd class="num">
            {overview.membersCount} {overview.membersCount === 1 ? "estudante" : "estudantes"}
          </dd>
        </div>
        <div class="mandate-row">
          <dt>Avaliações pendentes</dt>
          <dd class="num" class:is-warn={totalPending > 0}>
            {totalPending === 0 ? "Tudo confirmado" : `${totalPending} por confirmar`}
          </dd>
        </div>
        <div class="mandate-row">
          <dt>Votações abertas</dt>
          <dd class="num">
            {openProposals.length === 0
              ? "Nenhuma ativa"
              : `${openProposals.length} ${openProposals.length === 1 ? "ativa" : "ativas"}`}
          </dd>
        </div>
      </dl>
    {/if}

    {#if featuredProposal}
      <section class="proposal-card" aria-label="Votação em curso">
        <div class="proposal-card-top">
          <MonoLabel tone="mid" dot>Votação em curso</MonoLabel>
          <span class="meta-label num">
            {featuredVotes}/{featuredProposal.eligibleVotersCount} votos
          </span>
        </div>
        <strong class="proposal-title">{featuredProposal.title}</strong>
        <p class="proposal-shift">
          {shortDate(featuredProposal.currentDate)} → {shortDate(featuredProposal.proposedDate)}
        </p>
        <a class="proposal-link" href="/avaliacoes">
          {openProposals.length > 1
            ? `Ver todas as ${openProposals.length} votações →`
            : "Participar na votação →"}
        </a>
      </section>
    {/if}

    <section class="duties" aria-label="Funções do delegado">
      <MonoLabel>Papel na turma</MonoLabel>
      <ul>
        <li>Abrir votações para propor alterações de datas de avaliação</li>
        <li>Articular pedidos e sobrecargas semanais com os docentes</li>
        <li>Acompanhar datas por confirmar nas UCs partilhadas</li>
      </ul>
    </section>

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
      <span class="meta-label">{overview?.termLabel ?? "Por eleger"}</span>
    </div>

    <h2 class="empty-heading">Ainda sem delegado</h2>
    <p class="description">
      Esta turma ainda não tem delegado eleito. Quando abrir a eleição, os estudantes podem
      candidatar-se e votar diretamente aqui.
    </p>

    {#if overview}
      <dl class="mandate-list" aria-label="Resumo da turma">
        <div class="mandate-row">
          <dt>Turma</dt>
          <dd class="num">
            {overview.courseCode} · {overview.curricularYear}.º ano, {overview.baseClass}
          </dd>
        </div>
        <div class="mandate-row">
          <dt>Eleitores elegíveis</dt>
          <dd class="num">
            {overview.membersCount} {overview.membersCount === 1 ? "estudante" : "estudantes"}
          </dd>
        </div>
      </dl>
    {/if}

    <section class="duties" aria-label="Funções do delegado">
      <MonoLabel>O que faz o delegado</MonoLabel>
      <ul>
        <li>Representa a turma na coordenação de avaliações com docentes</li>
        <li>Pode abrir votações formais para alterar datas sobrecarregadas</li>
        <li>Ajuda a manter o calendário colaborativo da turma atualizado</li>
      </ul>
    </section>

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

  .delegate-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-top: var(--space-6);
  }

  .delegate-avatar {
    width: 3rem;
    height: 3rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-primary);
    font-size: var(--text-sm);
    font-weight: 800;
    letter-spacing: 0.02em;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .delegate-identity {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  h2 {
    margin: 0;
    font-size: 1.45rem;
    line-height: 1.15;
    letter-spacing: -0.03em;
    font-weight: 800;
    text-wrap: balance;
  }

  .empty-heading {
    margin-top: var(--space-6);
  }

  .email {
    margin: 0.25rem 0 0;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .description {
    margin: var(--space-4) 0 0;
    font-size: 0.875rem;
    line-height: 1.55;
    color: var(--color-text-secondary);
  }

  .contact-actions {
    margin-top: var(--space-4);
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-2);
  }

  .contact-btn {
    height: 2.25rem;
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-xs);
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    text-decoration: none;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }

  .contact-btn.primary {
    background-color: var(--color-hero-bg);
    border-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .contact-btn svg {
    width: 0.9rem;
    height: 0.9rem;
    flex-shrink: 0;
  }

  .contact-btn:hover {
    border-color: var(--color-border-strong);
  }

  .contact-btn.primary:hover {
    opacity: 0.92;
  }

  .mandate-list {
    margin: var(--space-5) 0 0;
    padding: var(--space-4) 0 0;
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .mandate-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-3);
    font-size: var(--text-xs);
  }

  .mandate-row dt {
    color: var(--color-text-muted);
    font-weight: 500;
  }

  .mandate-row dd {
    margin: 0;
    color: var(--color-text);
    font-weight: 700;
    text-align: right;
  }

  .mandate-row dd.is-warn {
    color: var(--color-warning);
  }

  .proposal-card {
    margin-top: var(--space-5);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .proposal-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .proposal-title {
    font-size: var(--text-sm);
    font-weight: 750;
    color: var(--color-text);
    line-height: 1.35;
  }

  .proposal-shift {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .proposal-link {
    margin-top: 0.25rem;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
    text-decoration: underline;
    text-decoration-color: var(--color-text-decor);
    text-underline-offset: 4px;
  }

  .duties {
    margin-top: var(--space-5);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .duties ul {
    margin: 0;
    padding-left: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    font-size: var(--text-xs);
    line-height: 1.45;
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
    padding-top: var(--space-6);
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
    .text-link-button:hover,
    .proposal-link:hover {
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
