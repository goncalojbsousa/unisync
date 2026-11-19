import { apiRequest } from "$lib/api/client";
import type { DashboardAssessment } from "$lib/dashboard/data";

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
      unitAcronym: assessment.unitAcronym,
      unitName: assessment.unitName,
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
