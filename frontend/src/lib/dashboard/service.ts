import { apiRequest } from "$lib/api/client";
import type { AssessmentStatus, AssessmentType, DashboardAssessment } from "$lib/dashboard/data";

export async function fetchAssessments(): Promise<DashboardAssessment[]> {
  const response = await apiRequest<DashboardAssessment[]>("/assessments");
  return response.data;
}

export async function createAssessmentApi(
  assessment: DashboardAssessment
): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>("/assessments", {
    method: "POST",
    body: JSON.stringify({
      unitId: assessment.unitId,
      type: assessment.type,
      title: assessment.title,
      classScope: assessment.classScope,
      date: assessment.date,
      time: assessment.time,
      weight: assessment.weight,
      sourceKind: assessment.sourceKind,
      sourceValue: assessment.sourceValue,
    }),
  });
  return response.data;
}

export async function confirmAssessmentApi(id: string): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>(`/assessments/${id}/confirm`, {
    method: "POST",
  });
  return response.data;
}

export async function contestAssessmentApi(
  id: string,
  reason?: string
): Promise<DashboardAssessment> {
  const response = await apiRequest<DashboardAssessment>(`/assessments/${id}/contest`, {
    method: "POST",
    body: JSON.stringify({ reason }),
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
  patch: {
    type?: AssessmentType;
    title?: string;
    classScope?: string;
    date?: string;
    time?: string;
    weight?: number;
    status?: AssessmentStatus;
  }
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
