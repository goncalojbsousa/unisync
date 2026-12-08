<script lang="ts">
  import { onDestroy } from "svelte";
  import { invalidateAll } from "$app/navigation";
  import AvatarCropper from "$lib/components/profile/AvatarCropper.svelte";
  import Avatar from "$lib/components/ui/Avatar.svelte";
  import Button from "$lib/components/ui/Button.svelte";
  import DialogModal from "$lib/components/ui/DialogModal.svelte";
  import {
    AVATAR_ACCEPT,
    closePhoto,
    deleteAvatar,
    openPhoto,
    uploadAvatar,
  } from "$lib/profile/avatar";
  import { INITIAL_CROP } from "$lib/profile/crop";

  interface Props {
    userName: string;
    userImage: string | null;
  }

  let { userName, userImage }: Props = $props();

  let isOpen = $state(false);
  let photo = $state.raw<HTMLImageElement | null>(null);
  let crop = $state.raw(INITIAL_CROP);
  let pending = $state<"save" | "remove" | null>(null);
  let errorMessage = $state<string | null>(null);
  let fileInput = $state<HTMLInputElement | null>(null);

  function discardPhoto() {
    if (photo) closePhoto(photo);
    photo = null;
    crop = INITIAL_CROP;
  }

  onDestroy(discardPhoto);

  function close() {
    if (pending) return;
    isOpen = false;
    errorMessage = null;
    discardPhoto();
  }

  async function handleFileChange(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Limpa o campo para se poder escolher outra vez o mesmo ficheiro
    input.value = "";
    if (!file) return;

    errorMessage = null;
    try {
      const opened = await openPhoto(file);
      discardPhoto();
      if (isOpen) photo = opened;
      else closePhoto(opened);
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "Não foi possível abrir a fotografia.";
    }
  }

  /** Corre a alteração e recarrega a sessão, para a fotografia mudar em toda a aplicação. */
  async function run(action: "save" | "remove", request: () => Promise<void>) {
    pending = action;
    errorMessage = null;
    try {
      await request();
      await invalidateAll();
      pending = null;
      close();
    } catch (err) {
      console.error("[perfil] Erro ao alterar a fotografia:", err);
      errorMessage = err instanceof Error ? err.message : "Não foi possível alterar a fotografia.";
    } finally {
      pending = null;
    }
  }

  function handleSave() {
    const selected = photo;
    if (selected) void run("save", () => uploadAvatar(selected, crop));
  }
</script>

<button
  type="button"
  class="trigger"
  aria-label={userImage ? "Alterar fotografia de perfil" : "Adicionar fotografia de perfil"}
  onclick={() => {
    isOpen = true;
  }}
>
  <span class="av"><Avatar name={userName} image={userImage} /></span>
  <span class="badge" aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 5.5h2.2L5.8 4h4.4l1.1 1.5h2.2v7h-11z"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linejoin="round"
      />
      <circle cx="8" cy="8.8" r="1.9" stroke="currentColor" stroke-width="1.4" />
    </svg>
  </span>
</button>

<DialogModal open={isOpen} title="Fotografia de perfil" titleId="avatar-title" onClose={close}>
  <input
    class="file"
    type="file"
    accept={AVATAR_ACCEPT}
    aria-label="Escolher fotografia"
    tabindex="-1"
    bind:this={fileInput}
    onchange={handleFileChange}
  >

  {#if photo}
    <AvatarCropper {photo} bind:crop />
    <p class="hint">Arrasta para enquadrar. Em alguns sítios só aparece o círculo.</p>
  {:else}
    <span class="av preview" aria-hidden="true"><Avatar name={userName} image={userImage} /></span>
    <p class="hint">JPG, PNG ou WebP até 10 MB. Podes recortar antes de guardar.</p>
  {/if}

  {#if errorMessage}
    <p class="error" role="alert">{errorMessage}</p>
  {/if}

  <div class="actions">
    {#if photo}
      <Button variant="ghost" disabled={pending !== null} onclick={() => fileInput?.click()}>
        Escolher outra
      </Button>
      <Button variant="dark" loading={pending === "save"} onclick={handleSave}>Guardar</Button>
    {:else}
      {#if userImage}
        <Button
          variant="danger"
          loading={pending === "remove"}
          onclick={() => run("remove", deleteAvatar)}
        >
          Remover
        </Button>
      {/if}
      <Button variant="dark" disabled={pending !== null} onclick={() => fileInput?.click()}>
        Escolher fotografia
      </Button>
    {/if}
  </div>
</DialogModal>

<style>
  .trigger {
    position: relative;
    padding: 0;
    border: 0;
    border-radius: var(--radius-lg);
    background: none;
    flex-shrink: 0;
    transition: transform var(--transition-press);
  }

  .trigger:active {
    transform: var(--press-scale);
  }

  .av {
    width: 3.5rem;
    height: 3.5rem;
    border-radius: var(--radius-lg);
    background-color: var(--color-text);
    color: var(--color-primary);
    display: grid;
    place-items: center;
    font-family: var(--font-mono);
    font-size: 1.1875rem;
    font-weight: 700;
  }

  .badge {
    position: absolute;
    right: -0.375rem;
    bottom: -0.375rem;
    width: 1.5rem;
    height: 1.5rem;
    display: grid;
    place-items: center;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-pill);
    background-color: var(--color-surface);
    color: var(--color-text);
  }

  .badge svg {
    width: 0.875rem;
    height: 0.875rem;
  }

  .file {
    display: none;
  }

  .av.preview {
    width: 9rem;
    height: 9rem;
    margin: 0 auto;
    font-size: 2.5rem;
  }

  .hint {
    margin: var(--space-4) 0 0;
    text-align: center;
    font-size: 0.8125rem;
    color: var(--color-text-muted);
  }

  .error {
    margin: var(--space-3) 0 0;
    text-align: center;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-danger);
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    margin-top: var(--space-5);
  }

  @media (hover: hover) and (pointer: fine) {
    .trigger:hover .badge {
      background-color: var(--color-primary);
      border-color: var(--color-primary);
      color: var(--color-primary-text);
    }
  }

  @media (min-width: 960px) {
    .trigger .av {
      width: 4.5rem;
      height: 4.5rem;
      font-size: var(--text-xl);
    }
  }
</style>
