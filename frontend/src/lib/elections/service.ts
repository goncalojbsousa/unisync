import { apiRequest } from "$lib/api/client";
import { formatClockTime, MONTHS_LONG_PT } from "$lib/utils/dates";

export type ElectionStatus = "open" | "closed";

export interface ElectionCandidateItem {
  userId: string;
  name: string;
  studentNumber: string;
  image?: string | null;
  pitch: string;
  votes?: number;
  percent?: number;
}

export interface ElectionItem {
  id: string;
  courseCode: string;
  courseName: string;
  curricularYear: number;
  status: ElectionStatus;
  eligibleVotersCount: number;
  totalVotes: number;
  participationPercent: number;
  deadlineAt: string;
  candidates: ElectionCandidateItem[];
  winnerUserId?: string;
  closedAt?: string;
  myVote?: {
    candidateUserId: string;
    votedAt: string;
  };
  /** Só os alunos do curso e ano da eleição podem votar e candidatar-se. */
  canParticipate: boolean;
  createdAt: string;
}

export interface CreateElectionPayload {
  courseCode: string;
  curricularYear: number;
  /** Instante ISO em que a eleição fecha. */
  deadlineAt: string;
  candidates: Array<{
    userId: string;
    name: string;
    studentNumber: string;
    pitch: string;
  }>;
}

export async function fetchElections(): Promise<ElectionItem[]> {
  const response = await apiRequest<ElectionItem[]>("/elections");
  return response.data;
}

export async function createElectionApi(payload: CreateElectionPayload): Promise<ElectionItem> {
  const response = await apiRequest<ElectionItem>("/elections", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function addElectionCandidateApi(
  electionId: string,
  payload: { studentNumber: string; pitch: string }
): Promise<ElectionItem> {
  const response = await apiRequest<ElectionItem>(`/elections/${electionId}/candidates`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function voteElectionApi(
  electionId: string,
  candidateUserId: string
): Promise<ElectionItem> {
  const response = await apiRequest<ElectionItem>(`/elections/${electionId}/vote`, {
    method: "PUT",
    body: JSON.stringify({ candidateUserId }),
  });
  return response.data;
}

export async function closeElectionApi(electionId: string): Promise<ElectionItem> {
  const response = await apiRequest<ElectionItem>(`/elections/${electionId}/close`, {
    method: "POST",
  });
  return response.data;
}

/** "7 novembro 2025 · 18:00" */
export function formatElectionDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const month = MONTHS_LONG_PT[date.getMonth()];
  return `${date.getDate()} ${month} ${date.getFullYear()} · ${formatClockTime(date)}`;
}

/** "Faltam 2 dias" / "Termina hoje" / "Encerrada" */
export function formatElectionCountdown(iso: string, status: ElectionStatus): string {
  if (status === "closed") return "Encerrada";
  const diffMs = new Date(iso).getTime() - Date.now();
  if (diffMs <= 0) return "A encerrar";
  const hours = Math.ceil(diffMs / 3_600_000);
  if (hours < 24) return hours === 1 ? "Falta 1 hora" : `Faltam ${hours} horas`;
  const days = Math.ceil(hours / 24);
  return days === 1 ? "Falta 1 dia" : `Faltam ${days} dias`;
}

/** Formata percentagem em português (ex.: "54,8%"). */
export function formatPercentPt(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`;
}
