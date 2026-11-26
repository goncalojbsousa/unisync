import type { ObjectId } from "mongodb";

// tipos de avaliacao guardados na base de dados
export type AssessmentType =
  | "teste_escrito"
  | "teste_pratico"
  | "mini_teste"
  | "entrega_projeto"
  | "trabalho"
  | "apresentacao"
  | "exame"
  | "outro";

// estado da data: pending (so registada), confirmed (colegas confirmaram),
// official (docente confirmou) ou contested (alguem diz que esta errada)
export type AssessmentStatus = "pending" | "confirmed" | "official" | "contested";

// de onde veio a informacao da data
export type AssessmentSourceType =
  "moodle_link" | "slide_photo" | "said_in_class" | "official_teacher";

export interface AssessmentSource {
  type: AssessmentSourceType;
  label?: string;
  url?: string;
  note?: string;
}

// um aluno que confirmou a data
export interface AssessmentConfirmation {
  userId: string;
  confirmedAt: Date;
}

// um aluno que contestou a data, com o motivo se o escreveu
export interface AssessmentReport {
  userId: string;
  reason?: string;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface AssessmentDoc {
  _id: ObjectId;
  courseUnitId: ObjectId;
  academicTermId: ObjectId;
  /** all para todas as turmas, ou o nome da turma (por exemplo turma a) */
  classScope: string;
  type: AssessmentType;
  title: string;
  date: Date;
  /** hora de fim opcional no formato hh:mm */
  endTime?: string;
  /** true se a avaliacao tem hora marcada */
  hasTime: boolean;
  /** semana do semestre, de 1 a 15 */
  weekNumber: number;
  /** peso na nota final, em percentagem */
  weight: number;
  source: AssessmentSource;
  status: AssessmentStatus;
  /** id de quem registou a avaliacao */
  createdBy: string;
  /** docente que marcou a data como oficial */
  officialConfirmedBy?: string;
  officialConfirmedAt?: Date;
  confirmations: AssessmentConfirmation[];
  reports: AssessmentReport[];
  createdAt: Date;
  updatedAt: Date;
}

// comentario de um utilizador numa avaliacao
export interface AssessmentCommentDoc {
  _id: ObjectId;
  assessmentId: ObjectId;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}
