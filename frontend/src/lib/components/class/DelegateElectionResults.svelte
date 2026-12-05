<script lang="ts">
  import { type ElectionItem, formatPercentPt } from "$lib/elections/service";

  interface Props {
    election: ElectionItem;
  }

  let { election }: Props = $props();
</script>

<div class="results">
  <div class="results-header num">
    <span>Última eleição</span>
    <span> <b>{election.totalVotes}</b> / {election.eligibleVotersCount} votos </span>
  </div>
  {#each election.candidates as candidate (candidate.userId)}
    <div class="result-row">
      <div class="result-top">
        <strong>{candidate.name}</strong>
        <span class="num">
          {candidate.votes ?? 0} · {formatPercentPt(candidate.percent ?? 0)}
        </span>
      </div>
      <div class="progress-track" aria-hidden="true">
        <span
          class="progress-fill"
          class:secondary={candidate.userId !== election.winnerUserId}
          style={`width: ${Math.min(100, candidate.percent ?? 0)}%;`}
        ></span>
      </div>
    </div>
  {/each}
</div>

<style>
  .results {
    margin-top: var(--space-6);
    padding-top: var(--space-5);
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .results-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-2);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
  }

  .results-header b {
    color: var(--color-text);
  }

  .result-row {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .result-top {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
    font-size: var(--text-xs);
  }

  .result-top span {
    font-family: var(--font-mono);
    color: var(--color-text-muted);
  }

  .progress-track {
    height: 6px;
    border-radius: 2px;
    background-color: var(--color-border);
    overflow: hidden;
  }

  .progress-fill {
    display: block;
    height: 100%;
    border-radius: 2px;
    background-color: var(--color-primary);
    transition: width 300ms var(--ease-out);
  }

  .progress-fill.secondary {
    background-color: var(--color-text);
  }
</style>
