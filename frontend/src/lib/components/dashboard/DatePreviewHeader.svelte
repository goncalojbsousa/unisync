<script lang="ts">
  interface Props {
    day: string;
    month: string;
    title: string;
    meta: string;
  }

  let { day, month, title, meta }: Props = $props();
</script>

<div class="top">
  <div class="date-box">
    <span class="day">{day}</span>
    <span class="month">{month}</span>
  </div>

  <div class="info">
    <strong class="title">{title}</strong>
    <span class="meta">{meta}</span>
  </div>
</div>

<style>
  .top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .date-box {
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

  .day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .month {
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--color-primary);
    font-family: var(--font-mono);
    letter-spacing: var(--tracking-label);
  }

  .info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
  }
</style>
