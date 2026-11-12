import type { ObjectId } from "mongodb";

export type UserRole = "student" | "delegate" | "teacher" | "admin";

export type SemesterNumber = 1 | 2;

export interface AcademicTermDoc {
  _id: ObjectId;
  /** Ex.: "2025/26" */
  academicYear: string;
  semester: SemesterNumber;
  startDate: Date;
  endDate: Date;
  totalWeeks: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseDoc {
  _id: ObjectId;
  /** Ex.: "Engenharia Informática" */
  name: string;
  /** Ex.: "EI" */
  code: string;
  /** Ex.: "Escola Superior de Tecnologia e Gestão" */
  school: string;
  /** Ex.: "UNIPVC" */
  institution: string;
  yearsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseUnitDoc {
  _id: ObjectId;
  courseId: ObjectId;
  /** Ex.: "Sistemas de Informação em Rede" */
  name: string;
  /** Ex.: "SIR" */
  acronym: string;
  curricularYear: number;
  semester: SemesterNumber;
  /** Turmas disponíveis, ex.: ["Turma A", "Turma B", "Turma C"] */
  classes: string[];
  /** IDs de utilizadores (Better Auth) com papel docente */
  teacherIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface EnrollmentDoc {
  _id: ObjectId;
  userId: string;
  courseUnitId: ObjectId;
  academicTermId: ObjectId;
  /** Ex.: "Turma A" */
  className: string;
  /** Indica se é uma UC em atraso relativamente ao ano curricular do estudante */
  isRetake: boolean;
  createdAt: Date;
  updatedAt: Date;
}
