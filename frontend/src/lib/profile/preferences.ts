import { browser } from "$app/environment";

const STORAGE_KEY = "unisync:notification-prefs:v1";

export type NotificationPrefId = "newAssessments" | "classVotes" | "heavyWeeks";

export interface NotificationPref {
  id: NotificationPrefId;
  code: string;
  title: string;
  description: string;
}

export const NOTIFICATION_PREFS: readonly NotificationPref[] = [
  {
    id: "newAssessments",
    code: "A·01",
    title: "Novas avaliações nas minhas UCs",
    description: "Quando um colega ou docente adiciona uma data.",
  },
  {
    id: "classVotes",
    code: "A·02",
    title: "Votações da turma",
    description: "Quando abre uma votação e um dia antes de fechar.",
  },
  {
    id: "heavyWeeks",
    code: "A·03",
    title: "Semanas sobrecarregadas",
    description: "Quando uma semana chega a 4 ou mais avaliações.",
  },
];

export type NotificationPrefsState = Record<NotificationPrefId, boolean>;

const DEFAULT_PREFS: NotificationPrefsState = {
  newAssessments: true,
  classVotes: true,
  heavyWeeks: false,
};

export function loadNotificationPrefs(): NotificationPrefsState {
  if (!browser) return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw
      ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<NotificationPrefsState>) }
      : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveNotificationPrefs(prefs: NotificationPrefsState): void {
  if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}
