import type { ObjectId } from "mongodb";

export type AssessmentType =
  | "teste_escrito"
  | "teste_pratico"
  | "mini_teste"
  | "entrega_projeto"
  | "trabalho"
  | "apresentacao"
  | "exame"
  | "outro";

export type AssessmentStatus = "pending" | "confirmed" | "official" | "contested";

export type AssessmentSourceType =
  "moodle_link" | "slide_photo" | "said_in_class" | "official_teacher";

export interface AssessmentSource {
  type: AssessmentSourceType;
  label?: string;
  url?: string;
  note?: string;
}

export interface AssessmentConfirmation {
  userId: string;
  confirmedAt: Date;
}

export interface AssessmentReport {
  userId: string;
  reason: string;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface AssessmentDoc {
  _id: ObjectId;
  courseUnitId: ObjectId;
  academicTermId: ObjectId;
  /** "all" para todas as turmas ou o nome específico (ex.: "Turma A") */
  classScope: string;
  type: AssessmentType;
  title: string;
  date: Date;
  /** Hora de fim opcional em formato "HH:mm" (ex.: "12:00") */
  endTime?: string;
  /** Indica se foi definida hora específica */
  hasTime: boolean;
  /** Semana do semestre (1..15) */
  weekNumber: number;
  /** Peso na nota final em percentagem (0..100) */
  weight: number;
  source: AssessmentSource;
  status: AssessmentStatus;
  createdBy: string;
  officialConfirmedBy?: string;
  officialConfirmedAt?: Date;
  confirmations: AssessmentConfirmation[];
  reports: AssessmentReport[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AssessmentCommentDoc {
  _id: ObjectId;
  assessmentId: ObjectId;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}
