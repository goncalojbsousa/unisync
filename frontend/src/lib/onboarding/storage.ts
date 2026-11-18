import { browser } from "$app/environment";
import { authClient } from "$lib/auth/client";
import type { SelectedUnit } from "./catalog";

const STORAGE_KEY = "unisync:onboarding:v1";

export interface OnboardingState {
  completed: boolean;
  userName: string;
  email: string;
  studentNumber: string;
  courseId: string;
  curricularYear: number;
  isWorkingStudent: boolean;
  units: SelectedUnit[];
}

export const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  completed: false,
  userName: "Inês Martins",
  email: "ines.martins@ipvc.pt",
  studentNumber: "202312345",
  courseId: "EI",
  curricularYear: 3,
  isWorkingStudent: false,
  units: [],
};

export function loadOnboardingState(): OnboardingState {
  if (!browser) return DEFAULT_ONBOARDING_STATE;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ONBOARDING_STATE;
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    return {
      ...DEFAULT_ONBOARDING_STATE,
      ...parsed,
      units: Array.isArray(parsed.units) ? parsed.units : [],
    };
  } catch {
    return DEFAULT_ONBOARDING_STATE;
  }
}

export function saveOnboardingDraft(partial: Partial<OnboardingState>): OnboardingState {
  const next = { ...loadOnboardingState(), ...partial };
  if (browser) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export async function finishOnboarding(
  data: Partial<Omit<OnboardingState, "completed">> &
    Pick<OnboardingState, "userName" | "studentNumber" | "courseId" | "curricularYear" | "units">
): Promise<void> {
  const finalState: OnboardingState = { ...loadOnboardingState(), ...data, completed: true };

  if (browser) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(finalState));
  }

  // Sincroniza com o Better Auth se existir sessão ativa (sem bloquear em modo offline/preview)
  try {
    await authClient.updateUser({
      courseId: data.courseId,
      curricularYear: data.curricularYear,
      onboardingCompleted: true,
    } as Parameters<typeof authClient.updateUser>[0]);
  } catch {
    // O estado local já garante que o onboarding só corre uma vez.
  }
}
