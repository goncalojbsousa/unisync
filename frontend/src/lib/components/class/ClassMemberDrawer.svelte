<script lang="ts">
  import { ROLE_SUMMARY } from "$lib/admin/users";
  import type { UserRole } from "$lib/auth/roles";
  import type { ClassMember, ClassOverview } from "$lib/class/service";
  import Button from "$lib/components/ui/Button.svelte";
  import Drawer from "$lib/components/ui/Drawer.svelte";
  import Pill from "$lib/components/ui/Pill.svelte";
  import { getCourseLabel, getUserInitials } from "$lib/onboarding/catalog";
  import { copyTextToClipboard } from "$lib/utils/clipboard";

  interface Props {
    member: ClassMember | null;
    overview?: ClassOverview | null;
    onClose: () => void;
  }

  let { member, overview = null, onClose }: Props = $props();

  let copiedEmail = $state(false);

  $effect(() => {
    void member?.id;
    copiedEmail = false;
  });

  function resolveRole(role: string | undefined): UserRole {
    if (role === "delegate" || role === "teacher" || role === "admin") return role;
    return "student";
  }

  const roleKey = $derived(resolveRole(member?.role));
  const roleInfo = $derived(ROLE_SUMMARY[roleKey]);
  const courseName = $derived(
    member?.courseId ? getCourseLabel(member.courseId) : (overview?.courseName ?? "—")
  );
  const yearLabel = $derived(
    member?.curricularYear
      ? `${member.curricularYear}.º ano`
      : overview
        ? `${overview.curricularYear}.º ano`
        : "—"
  );
  const classLabel = $derived(member?.className ?? overview?.baseClass ?? "—");

  async function handleCopyEmail(email: string) {
    copiedEmail = await copyTextToClipboard(email);
    if (copiedEmail) {
      setTimeout(() => {
        copiedEmail = false;
      }, 2000);
    }
  }
</script>

{#if member}
  <Drawer
    open={true}
    kicker={roleKey === "delegate" ? "DELEGADO DA TURMA" : "DETALHES DO UTILIZADOR"}
    ariaLabel={`Informações de ${member.name}`}
    closeAriaLabel="Fechar informações do utilizador"
    subtleHeader={true}
    {onClose}
  >
    {#snippet header()}
      <div class="header-identity">
        <div class="avatar-box" aria-hidden="true">
          <span class="avatar-initials">{getUserInitials(member.name)}</span>
          <span class="avatar-tag">{member.courseId ?? overview?.courseCode ?? "IPVC"}</span>
        </div>

        <div class="header-copy">
          <div class="name-row">
            <h3 class="drawer-title">{member.name}</h3>
            {#if member.isCurrentUser}
              <Pill tone="mid">Tu</Pill>
            {/if}
          </div>
          <p class="drawer-sub">{member.email}</p>
        </div>
      </div>
    {/snippet}

    <div class="status-banner role-{roleKey}">
      <div class="status-title-row">
        <span class="status-dot" aria-hidden="true"></span>
        <strong class="status-title">{roleInfo.label}</strong>
      </div>
    </div>

    <section class="info-section" aria-label="Informação académica">
      <span class="section-kicker">INFORMAÇÃO ACADÉMICA</span>

      <dl class="details-list">
        <div class="detail-row">
          <span class="detail-icon icon-blue" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <rect
                x="2.5"
                y="3.5"
                width="13"
                height="11"
                rx="2"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <circle cx="6.5" cy="8.25" r="1.5" stroke="currentColor" stroke-width="1.3" />
              <path
                d="M10.25 7.5H13.25M10.25 10.25H12.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <div class="detail-copy">
            <dt class="detail-label">NÚMERO DE ALUNO</dt>
            <dd class="detail-value strong num">
              {member.studentNumber ? `N.º ${member.studentNumber}` : "Não indicado"}
            </dd>
            <dd class="detail-sub">{member.email}</dd>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon icon-amber" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M9 3L2.5 6.25L9 9.5L15.5 6.25L9 3Z"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linejoin="round"
              />
              <path
                d="M4.75 7.5V11.5C4.75 12.75 6.65 13.75 9 13.75C11.35 13.75 13.25 12.75 13.25 11.5V7.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <div class="detail-copy">
            <dt class="detail-label">CURSO E ANO</dt>
            <dd class="detail-value strong">{courseName}</dd>
            <dd class="detail-sub">{yearLabel} · {classLabel}</dd>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon icon-teal" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <circle cx="9" cy="6.25" r="2.25" stroke="currentColor" stroke-width="1.4" />
              <path
                d="M4.25 14.5C5 12.2 6.8 11 9 11C11.2 11 13 12.2 13.75 14.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <div class="detail-copy">
            <dt class="detail-label">ESTATUTO</dt>
            <dd class="detail-value strong">
              {member.isWorkingStudent ? "Trabalhador-estudante" : "Regime normal"}
            </dd>
            <dd class="detail-sub">
              {overview?.termLabel ?? "1.º semestre"}
            </dd>
          </div>
        </div>
      </dl>
    </section>

    <section class="units-card" aria-label="Unidades curriculares inscritas">
      <div class="units-card-head">
        <span class="section-kicker">UCS INSCRITAS</span>
        <span class="units-count num">
          {member.enrolledUnits.length} {member.enrolledUnits.length === 1 ? "UC" : "UCs"}
        </span>
      </div>
      {#if member.enrolledUnits.length > 0}
        <div class="uc-chips">
          {#each member.enrolledUnits as acronym (acronym)}
            <span class="uc-chip">{acronym}</span>
          {/each}
        </div>
      {:else}
        <p class="units-empty">Sem unidades curriculares registadas neste semestre.</p>
      {/if}
    </section>

    {#snippet footer()}
      {#if member.email}
        {@const memberEmail = member.email}
        <div class="drawer-actions">
          <Button
            size="sm"
            fullWidth
            onclick={() => {
              window.location.href = `mailto:${memberEmail}`;
            }}
          >
            <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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
          </Button>

          <Button variant="ghost" size="sm" fullWidth onclick={() => handleCopyEmail(memberEmail)}>
            <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect
                x="5.5"
                y="5.5"
                width="8"
                height="8"
                rx="1.5"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <path
                d="M10.5 5.5V3.75A1.25 1.25 0 0 0 9.25 2.5H3.75A1.25 1.25 0 0 0 2.5 3.75V9.25A1.25 1.25 0 0 0 3.75 10.5H5.5"
                stroke="currentColor"
                stroke-width="1.4"
              />
            </svg>
            <span>{copiedEmail ? "Email copiado" : "Copiar email"}</span>
          </Button>
        </div>
      {/if}
    {/snippet}
  </Drawer>
{/if}

<style>
  .header-identity {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .avatar-box {
    width: 3rem;
    height: 3rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1.05;
    flex-shrink: 0;
  }

  .avatar-initials {
    font-size: var(--text-sm);
    font-weight: 800;
  }

  .avatar-tag {
    font-size: 0.6rem;
    font-weight: 700;
    color: var(--color-primary);
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .header-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .name-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
  }

  .drawer-title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--color-text);
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .drawer-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .section-kicker,
  .detail-label {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .status-banner {
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    border-left: 3px solid var(--color-border-strong);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .status-banner.role-delegate {
    border-left-color: var(--color-success);
    color: var(--color-tint-green-text);
  }

  .status-banner.role-admin {
    border-left-color: var(--color-primary);
    color: var(--color-load-medium-text);
  }

  .status-banner.role-student,
  .status-banner.role-teacher {
    border-left-color: var(--color-info-dot);
    color: var(--color-tint-blue-text);
  }

  .status-title-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .status-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--radius-pill);
    background-color: currentColor;
    flex-shrink: 0;
  }

  .status-title {
    font-size: var(--text-xs);
    font-weight: 800;
  }

  .info-section {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .details-list {
    margin: 0;
    display: flex;
    flex-direction: column;
  }

  .detail-row {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: 0.65rem 0;
    border-bottom: 1px solid var(--color-border-hairline);
  }

  .detail-row:first-child {
    padding-top: 0;
  }

  .detail-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .detail-icon {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .detail-icon svg {
    width: 1rem;
    height: 1rem;
  }

  .icon-blue {
    background-color: var(--color-tint-blue-bg);
    color: var(--color-tint-blue-text);
  }

  .icon-amber {
    background-color: var(--color-tint-amber-bg);
    color: var(--color-tint-amber-text);
  }

  .icon-teal {
    background-color: var(--color-tint-teal-bg);
    color: var(--color-tint-teal-text);
  }

  .detail-copy {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .detail-value {
    margin: 0;
    font-size: 0.84rem;
    color: var(--color-text);
    word-break: break-word;
  }

  .detail-value.strong {
    font-weight: 700;
  }

  .detail-sub {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .units-card {
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .units-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .units-count {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .uc-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .uc-chip {
    padding: 0.22rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .units-empty {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .drawer-actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .btn-icon {
    width: 0.9rem;
    height: 0.9rem;
    flex-shrink: 0;
  }
</style>
