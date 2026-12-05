<script lang="ts">
  import { onMount } from "svelte";
  import ProfileSection from "$lib/components/profile/ProfileSection.svelte";
  import Switch from "$lib/components/ui/Switch.svelte";
  import { fetchNotificationPrefsApi, saveNotificationPrefsApi } from "$lib/notifications/service";
  import {
    loadNotificationPrefs,
    NOTIFICATION_PREFS,
    type NotificationPrefId,
    type NotificationPrefsState,
    saveNotificationPrefs,
  } from "$lib/profile/preferences";

  let prefs = $state<NotificationPrefsState>(loadNotificationPrefs());

  onMount(async () => {
    prefs = loadNotificationPrefs();
    try {
      const serverPrefs = await fetchNotificationPrefsApi();
      prefs = serverPrefs;
      saveNotificationPrefs(serverPrefs);
    } catch (err) {
      console.error("[perfil] Erro ao carregar preferências de avisos:", err);
    }
  });

  function toggle(id: NotificationPrefId, checked: boolean) {
    const next = { ...prefs, [id]: checked };
    prefs = next;
    saveNotificationPrefs(next);
    void saveNotificationPrefsApi(next).catch((err) => {
      console.error("[perfil] Erro ao guardar preferências de avisos:", err);
    });
  }
</script>

<ProfileSection
  label="02 · Preferências"
  title="Avisos"
  description="Escolhe que notificações recebes sobre novas datas, votações e semanas sobrecarregadas."
>
  <div class="prefs">
    {#each NOTIFICATION_PREFS as pref (pref.id)}
      <div class="pref">
        <div class="pref-top">
          <span>{pref.code}</span>
          <Switch
            checked={prefs[pref.id]}
            label={pref.title}
            onchange={(checked) => toggle(pref.id, checked)}
          />
        </div>
        <h3>{pref.title}</h3>
        <p>{pref.description}</p>
      </div>
    {/each}
  </div>
</ProfileSection>

<style>
  .prefs {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    border-top: 1px solid var(--color-rule);
  }

  .pref {
    padding: var(--space-5) 0;
    border-bottom: 1px solid var(--color-border);
  }

  .pref-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .pref-top span {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  h3 {
    margin: 1.125rem 0 0;
    font-size: 1.0625rem;
    line-height: 1.3;
    letter-spacing: -0.015em;
    font-weight: 750;
  }

  p {
    margin: var(--space-2) 0 0;
    font-size: 0.90625rem;
    line-height: 1.55;
    color: var(--color-text-muted);
  }

  @media (min-width: 960px) {
    .prefs {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .pref {
      padding: var(--space-6) var(--space-8) var(--space-2) 0;
      border-bottom: 0;
    }

    .pref + .pref {
      padding-left: var(--space-8);
      border-left: 1px solid var(--color-border);
    }
  }
</style>
