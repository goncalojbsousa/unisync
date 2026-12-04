<script lang="ts">
  const studentAvatars = [
    { bg: "var(--color-load-low-bg)", fg: "var(--color-load-low-text)" },
    { bg: "var(--color-load-medium-bg)", fg: "var(--color-load-medium-text)" },
    { bg: "var(--color-load-high-bg)", fg: "var(--color-load-high-text)" },
  ] as const;

  const weekComparison = [
    { week: "Semana 9", status: "Sobrecarregada", testsLabel: "4 testes", filled: 4, tone: "high" },
    {
      week: "Semana 11",
      status: "Equilibrada",
      testsLabel: "1 teste",
      filled: 1,
      tone: "balanced",
    },
  ] as const;

  const votes = [
    { label: "A favor", count: 28, percent: 74, tone: "favor" },
    { label: "Contra", count: 6, percent: 16, tone: "against" },
    { label: "Abstenção", count: 4, percent: 10, tone: "abstain" },
  ] as const;

  const barSlots = [0, 1, 2, 3] as const;
</script>

<section
  class="preview-card"
  aria-label="Exemplo de proposta de alteração de avaliação em votação ao vivo"
>
  <div class="preview-header">
    <span class="live-badge">
      <span class="live-dot" aria-hidden="true"></span>
      Votação ao vivo
    </span>
    <span class="preview-meta">SIR · TURMA A</span>
  </div>

  <div class="collab-visual" aria-hidden="true">
    <div class="group-block">
      <div class="avatar-stack">
        {#each studentAvatars as student, index (index)}
          <svg class="avatar avatar-student" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <circle
              cx="20"
              cy="20"
              r="19"
              fill={student.bg}
              stroke="var(--color-hero-card)"
              stroke-width="2"
            />
            <circle cx="20" cy="15.5" r="5.5" fill={student.fg} />
            <path
              d="M10.5 31.5C11.8 25.8 15.5 23 20 23C24.5 23 28.2 25.8 29.5 31.5"
              fill={student.fg}
            />
          </svg>
        {/each}
      </div>
      <span class="group-caption">Turma · 42 alunos</span>
    </div>

    <svg class="sync-connector" viewBox="0 0 88 28" fill="none" aria-hidden="true">
      <path
        d="M4 14H22V7H36V21H52V7H66V14H80"
        stroke="var(--color-primary)"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M76 9.5L82 14L76 18.5"
        stroke="var(--color-primary)"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>

    <div class="group-block align-end">
      <svg class="avatar avatar-teacher" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <circle
          cx="22"
          cy="22"
          r="20.5"
          fill="var(--color-hero-bg)"
          stroke="var(--color-primary)"
          stroke-width="2"
        />
        <path d="M22 9L32 13.5L22 18L12 13.5L22 9Z" fill="var(--color-primary)" />
        <path
          d="M15.5 15.8V19.5C15.5 21.4 18.4 22.8 22 22.8C25.6 22.8 28.5 21.4 28.5 19.5V15.8"
          stroke="var(--color-primary)"
          stroke-width="1.6"
          stroke-linecap="round"
        />
        <path
          d="M12.5 34.5C13.9 28.8 17.5 26 22 26C26.5 26 30.1 28.8 31.5 34.5"
          fill="var(--color-hero-text)"
        />
      </svg>
      <span class="group-caption">Docente · Validação</span>
    </div>
  </div>

  <div class="proposal-summary">
    <p class="proposal-title">Mover o teste de SIR da semana 9 para a 11</p>

    <div class="shift-row">
      {#each weekComparison as item, index (item.week)}
        {#if index === 1}
          <span class="shift-arrow" aria-hidden="true">→</span>
        {/if}

        <div class="shift-pill" class:shift-pill-target={item.tone === "balanced"}>
          <div class="shift-top">
            <span class="shift-week">{item.week}</span>
            <span class="load-tag tag-{item.tone}">{item.status}</span>
          </div>
          <div class="load-bars" aria-hidden="true">
            {#each barSlots as slot (slot)}
              <span
                class="bar"
                class:bar-high={slot < item.filled && item.tone === "high"}
                class:bar-primary={slot < item.filled && item.tone === "balanced"}
              ></span>
            {/each}
          </div>
          <strong class="shift-count">{item.testsLabel}</strong>
        </div>
      {/each}
    </div>
  </div>

  <div class="votes-section">
    <div class="progress-track" aria-hidden="true">
      {#each votes as item (item.label)}
        <div class="progress-segment tone-{item.tone}" style="width: {item.percent}%"></div>
      {/each}
    </div>

    <div class="votes-legend">
      {#each votes as item (item.label)}
        <div class="legend-item">
          <span class="legend-dot tone-{item.tone}" aria-hidden="true"></span>
          <span>{item.label}</span>
          <strong class="legend-value">{item.count}</strong>
        </div>
      {/each}
    </div>
  </div>

  <div class="preview-footer-row">
    <p class="preview-footer">38 / 42 votos · Quórum atingido</p>
    <span class="quorum-pill">74% a favor</span>
  </div>
</section>

<style>
  .preview-card {
    background: linear-gradient(180deg, var(--color-hero-card) 0%, var(--color-hero-bg) 100%);
    border: 1px solid var(--color-hero-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .preview-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .live-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-bg);
    border: 1px solid var(--color-hero-border);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .live-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-primary);
  }

  .preview-meta {
    font-size: var(--text-xs);
    font-weight: 600;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-hero-muted);
  }

  .collab-visual {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    border: 1px solid var(--color-hero-border);
  }

  .group-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.4rem;
  }

  .group-block.align-end {
    align-items: flex-end;
  }

  .avatar-stack {
    display: flex;
    align-items: center;
  }

  .avatar {
    width: 2.35rem;
    height: 2.35rem;
    display: block;
    flex-shrink: 0;
  }

  .avatar-student + .avatar-student {
    margin-left: -0.65rem;
  }

  .avatar-teacher {
    width: 2.5rem;
    height: 2.5rem;
  }

  .group-caption {
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--color-hero-muted);
    white-space: nowrap;
  }

  .sync-connector {
    width: 4.75rem;
    height: 1.75rem;
    display: block;
  }

  .proposal-summary {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .proposal-title {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-hero-text);
    line-height: 1.4;
  }

  .shift-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: var(--space-3);
  }

  .shift-pill {
    border-radius: var(--radius-md);
    padding: 0.75rem 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    background-color: var(--color-hero-bg);
    border: 1px solid var(--color-hero-border);
  }

  .shift-pill-target {
    border-color: var(--color-primary);
  }

  .shift-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .shift-week {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-hero-text);
  }

  .load-tag {
    font-size: var(--text-2xs);
    font-weight: 700;
    padding: 0.125rem 0.4rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-card);
  }

  .tag-high {
    color: var(--color-load-high-border);
    border: 1px solid var(--color-load-high-border);
  }

  .tag-balanced {
    color: var(--color-primary);
    border: 1px solid var(--color-primary);
  }

  .load-bars {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.25rem;
  }

  .bar {
    height: 0.35rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-card);
    border: 1px solid var(--color-hero-border);
  }

  .bar-high {
    background-color: var(--color-load-high-border);
    border-color: var(--color-load-high-border);
  }

  .bar-primary {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
  }

  .shift-count {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-hero-muted);
  }

  .shift-arrow {
    color: var(--color-primary);
    font-weight: 800;
  }

  .votes-section {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .progress-track {
    height: 0.45rem;
    border-radius: var(--radius-pill);
    overflow: hidden;
    display: flex;
    gap: 3px;
    background-color: var(--color-hero-bg);
  }

  .progress-segment {
    border-radius: var(--radius-pill);
  }

  .votes-legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  .legend-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: var(--radius-pill);
  }

  .tone-favor {
    background-color: var(--color-primary);
  }

  .tone-against {
    background-color: var(--color-load-high-border);
  }

  .tone-abstain {
    background-color: var(--color-hero-border);
  }

  .legend-value {
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .preview-footer-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-hero-border);
  }

  .preview-footer {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-hero-muted);
  }

  .quorum-pill {
    padding: 0.25rem 0.65rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-hero-bg);
    border: 1px solid var(--color-primary);
    color: var(--color-primary);
    font-size: var(--text-2xs);
    font-weight: 700;
  }
</style>
