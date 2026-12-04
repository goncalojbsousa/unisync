<script lang="ts">
  interface Props {
    day: string;
    month: string;
    title: string;
    meta: string;
    currentWeek: number;
    currentShortDate: string;
    proposedWeek: number;
    proposedShortDate: string;
    quorumPercent: string;
    deadlineShortDate: string;
    deadlineTime: string;
  }

  let {
    day,
    month,
    title,
    meta,
    currentWeek,
    currentShortDate,
    proposedWeek,
    proposedShortDate,
    quorumPercent,
    deadlineShortDate,
    deadlineTime,
  }: Props = $props();
</script>

<div class="live-card">
  <div class="live-card-top">
    <div class="live-date-box">
      <span class="live-day">{day}</span>
      <span class="live-month">{month}</span>
    </div>

    <div class="live-info">
      <strong class="live-title">{title}</strong>
      <span class="live-meta">{meta}</span>
    </div>
  </div>

  <div class="move-strip">
    <div class="move-step">
      <span class="move-kicker">ATUAL · SEM. {currentWeek}</span>
      <strong class="move-date">{currentShortDate}</strong>
    </div>
    <span class="move-arrow" aria-hidden="true">→</span>
    <div class="move-step is-target">
      <span class="move-kicker">PROPOSTA · SEM. {proposedWeek}</span>
      <strong class="move-date">{proposedShortDate}</strong>
    </div>
  </div>

  <div class="live-card-status">
    <span class="open-pill">Votação aberta</span>
    <span class="status-text">
      Quórum {quorumPercent || "50"}% · até {deadlineShortDate}, {deadlineTime || "18:00"}
    </span>
  </div>
</div>

<div class="notice-card">
  <svg class="notice-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.6" />
    <path d="M10 9.2V13.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    <circle cx="10" cy="6.6" r="0.95" fill="currentColor" />
  </svg>
  <div class="notice-copy">
    <strong>A alteração da data depende do docente.</strong>
    <p>Após atingir quórum e aprovação, a proposta é submetida para validação.</p>
  </div>
</div>

<style>
  .live-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    overflow: hidden;
  }

  .live-card-top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .live-date-box {
    width: 3.1rem;
    padding: 0.45rem 0.35rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    flex-shrink: 0;
  }

  .live-day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .live-month {
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-primary);
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .live-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .live-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .live-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
  }

  .move-strip {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-card);
    border: 1px solid var(--color-border-subtle);
  }

  .move-step {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .move-kicker {
    font-size: var(--text-2xs);
    font-weight: 700;
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
    color: var(--color-text-muted);
  }

  .move-date {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .move-step.is-target .move-date {
    color: var(--color-warning);
  }

  .move-arrow {
    font-size: var(--text-sm);
    font-weight: 800;
    color: var(--color-text-muted);
  }

  .live-card-status {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
    flex-wrap: wrap;
  }

  .open-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: var(--text-2xs);
    font-weight: 700;
  }

  .status-text {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .notice-card {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .notice-icon {
    width: 1.15rem;
    height: 1.15rem;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .notice-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    font-size: var(--text-xs);
    line-height: 1.4;
  }

  .notice-copy p {
    margin: 0;
    opacity: 0.9;
  }
</style>
