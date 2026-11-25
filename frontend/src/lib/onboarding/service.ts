import { apiRequest } from "$lib/api/client";
import { authClient } from "$lib/auth/client";
import type { SelectedUnit } from "./catalog";
import { saveOnboardingDraft } from "./storage";

/** Inscrição numa UC, tal como a API a devolve (`/me/enrollments`). */
interface EnrollmentDto {
  courseCode: string;
  acronym: string;
  name: string;
  curricularYear: number;
  className: string;
  isRetake: boolean;
}

/** Campos extra do utilizador Better Auth usados no perfil. */
interface ProfileUser {
  name: string;
  email: string;
  studentNumber?: string | null;
  courseId?: string | null;
  curricularYear?: number | null;
  isWorkingStudent?: boolean | null;
  onboardingCompleted?: boolean | null;
}

// O id das UCs no catálogo do frontend é "<curso>-<sigla>" (ex.: "ei-sir")
function toSelectedUnit(item: EnrollmentDto): SelectedUnit {
  return {
    unitId: `${item.courseCode}-${item.acronym}`.toLowerCase(),
    acronym: item.acronym,
    name: item.name,
    curricularYear: item.curricularYear,
    className: item.className,
    isRetake: item.isRetake,
  };
}

export async function fetchMyEnrollments(): Promise<SelectedUnit[]> {
  const response = await apiRequest<EnrollmentDto[]>("/me/enrollments");
  return response.data.map(toSelectedUnit);
}

export async function saveMyEnrollments(units: SelectedUnit[]): Promise<void> {
  await apiRequest<EnrollmentDto[]>("/me/enrollments", {
    method: "PUT",
    body: JSON.stringify({
      units: units.map((unit) => ({
        courseCode: unit.unitId.split("-")[0],
        acronym: unit.acronym,
        className: unit.className,
        isRetake: unit.isRetake,
      })),
    }),
  });
}

/** Depois do login: copia o perfil e as UCs guardados no servidor para o perfil local. */
export async function syncProfileFromServer(): Promise<void> {
  const [{ data: session }, units] = await Promise.all([
    authClient.getSession(),
    fetchMyEnrollments(),
  ]);
  const user = session?.user as ProfileUser | undefined;
  if (!user) return;

  saveOnboardingDraft({
    userName: user.name,
    email: user.email,
    ...(user.studentNumber ? { studentNumber: user.studentNumber } : {}),
    ...(user.courseId ? { courseId: user.courseId } : {}),
    ...(user.curricularYear ? { curricularYear: user.curricularYear } : {}),
    isWorkingStudent: Boolean(user.isWorkingStudent),
    completed: Boolean(user.onboardingCompleted) || units.length > 0,
    units,
  });
}
