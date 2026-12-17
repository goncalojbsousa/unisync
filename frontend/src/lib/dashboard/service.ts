import { apiRequest } from "$lib/api/client";
import type { AssessmentPatch, DashboardAssessment, NewAssessment } from "$lib/dashboard/data";
import type { WeekLoad } from "$lib/teacher/load";

export async function fetchAssessments(): Promise<DashboardAssessment[]> {
  const response = await apiRequest<DashboardAssessment[]>("/assessments");
  return response.data;
}

/** Carga semanal dos alunos de uma avaliação, uma entrada por semana do semestre. */
export async function fetchClassLoad(assessmentId: string): Promise<WeekLoad[]> {
  const response = await apiRequest<WeekLoad[]>(`/assessments/${assessmentId}/class-load`);
  return response.data;
}

export async function createAssessmentApi(assessment: NewAssessment): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>("/assessments", {
    method: "POST",
    body: JSON.stringify(assessment),
  });
  return response.data;
}

export async function confirmAssessmentApi(id: string): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>(`/assessments/${id}/confirm`, {
    method: "POST",
  });
  return response.data;
}

export async function contestAssessmentApi(id: string): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>(`/assessments/${id}/contest`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  return response.data;
}

export async function setAssessmentOfficialApi(
  id: string,
  schedule?: { date?: string; time?: string }
): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>(`/assessments/${id}/official`, {
    method: "POST",
    body: JSON.stringify(schedule ?? {}),
  });
  return response.data;
}

export async function updateAssessmentApi(
  id: string,
  patch: AssessmentPatch
): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>(`/assessments/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return response.data;
}

export async function deleteAssessmentApi(id: string): Promise<void> {
  await apiRequest<{ deleted: boolean }>(`/assessments/${id}`, {
    method: "DELETE",
  });
}
