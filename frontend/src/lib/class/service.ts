import { apiRequest } from "$lib/api/client";

export interface ClassMember {
  id: string;
  name: string;
  email: string;
  role: string;
  isCurrentUser: boolean;
}

export interface ClassUnitSummary {
  acronym: string;
  name: string;
  curricularYear: number;
  assessmentsCount: number;
  pendingCount: number;
}

export interface ClassOverview {
  courseCode: string;
  courseName: string;
  curricularYear: number;
  baseClass: string;
  termLabel: string;
  delegate: ClassMember | null;
  membersCount: number;
  members: ClassMember[];
  units: ClassUnitSummary[];
}

export async function fetchClassOverview(): Promise<ClassOverview> {
  const response = await apiRequest<ClassOverview>("/class/overview");
  return response.data;
}
