<script lang="ts">
import { onMount } from "svelte";
import { api } from "$lib/api/client";
import type { HealthStatus } from "$lib/types/api";
import { getSocket } from "$lib/ws/socket";

let health = $state<HealthStatus | null>(null);
let apiError = $state<string | null>(null);
let wsStatus = $state<"disconnected" | "connected">("disconnected");
let lastPong = $state<string | null>(null);

onMount(() => {
  void api
    .health()
    .then((res) => {
      health = res.data;
    })
    .catch((err) => {
      apiError = err instanceof Error ? err.message : "Erro ao contactar a API";
    });

  const socket = getSocket();
  if (!socket) return;

  const onConnect = () => {
    wsStatus = "connected";
    socket.emit("system:ping");
  };
  const onDisconnect = () => {
    wsStatus = "disconnected";
  };
  const onPong = (payload: { timestamp: string }) => {
    lastPong = payload.timestamp;
  };

  socket.on("connect", onConnect);
  socket.on("disconnect", onDisconnect);
  socket.on("system:pong", onPong);
  socket.connect();

  return () => {
    socket.off("connect", onConnect);
    socket.off("disconnect", onDisconnect);
    socket.off("system:pong", onPong);
    socket.disconnect();
  };
});
</script>

<main class="container">
  <section class="card">
    <p class="eyebrow">Base do Projeto</p>
    <h1>UniSync</h1>
    <p class="subtitle">
      Estrutura base pronta: Svelte 5, API REST (Bun + Elysia + Better Auth), MongoDB e Socket.IO.
    </p>

    <div class="status-grid">
      <div class="status-item">
        <span class="label">API REST</span>
        {#if health}
          <strong class="ok">Online ({health.status})</strong>
        {:else if apiError}
          <strong class="err">Offline</strong>
          <small>{apiError}</small>
        {:else}
          <strong>A verificar...</strong>
        {/if}
      </div>

      <div class="status-item">
        <span class="label">MongoDB</span>
        <strong>{health?.services.database ?? "—"}</strong>
      </div>

      <div class="status-item">
        <span class="label">Socket.IO</span>
        <strong class={wsStatus === "connected" ? "ok" : "err"}>{wsStatus}</strong>
        {#if lastPong}
          <small>Último pong: {new Date(lastPong).toLocaleTimeString("pt-PT")}</small>
        {/if}
      </div>
    </div>

    <div class="auth-links">
      <a class="link-primary" href="/login">Ir para Login</a>
      <a class="link-secondary" href="/registo">Ir para Registo</a>
    </div>
  </section>
</main>

<style>
  .container {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 1.5rem;
  }

  .card {
    width: 100%;
    max-width: 42rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: 2rem;
  }

  .eyebrow {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-primary);
  }

  h1 {
    margin: 0.25rem 0 0.5rem;
    font-size: 2rem;
  }

  .subtitle {
    margin: 0 0 1.5rem;
    color: var(--color-text-muted);
  }

  .status-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: 1rem;
  }

  .status-item {
    border: 1px solid var(--color-border);
    border-radius: 0.5rem;
    padding: 0.875rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .label {
    font-size: 0.75rem;
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .ok {
    color: var(--color-success);
  }

  .err {
    color: var(--color-danger);
  }

  small {
    color: var(--color-text-muted);
    font-size: 0.75rem;
  }

  .auth-links {
    margin-top: 1.5rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .link-primary,
  .link-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.625rem 1.125rem;
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: 700;
  }

  .link-primary {
    background-color: var(--color-primary);
    color: var(--color-primary-text);
    border: 1.5px solid var(--color-primary-border);
  }

  .link-secondary {
    background-color: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-border);
  }
</style>
