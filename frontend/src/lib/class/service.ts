import { apiRequest } from "$lib/api/client";

export interface ClassMember {
  id: string;
  name: string;
  email: string;
  role: string;
  image: string | null;
  isCurrentUser: boolean;
  studentNumber: string | null;
  courseId: string | null;
  curricularYear: number | null;
  isWorkingStudent: boolean;
  className: string | null;
  enrolledUnits: string[];
}

export interface ClassUnitSummary {
  acronym: string;
  name: string;
  curricularYear: number;
  assessmentsCount: number;
  pendingCount: number;
}

export interface ClassCourseOption {
  code: string;
  name: string;
  years: number[];
  classes: string[];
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
  availableCourses?: ClassCourseOption[];
}

export interface ClassOverviewFilter {
  courseCode?: string;
  curricularYear?: number;
  className?: string;
}

export async function fetchClassOverview(filter?: ClassOverviewFilter): Promise<ClassOverview> {
  const params = new URLSearchParams();
  if (filter?.courseCode) params.set("courseCode", filter.courseCode);
  if (filter?.curricularYear) params.set("curricularYear", String(filter.curricularYear));
  if (filter?.className) params.set("className", filter.className);
  const query = params.toString();
  const response = await apiRequest<ClassOverview>(
    query ? `/class/overview?${query}` : "/class/overview"
  );
  return response.data;
}
