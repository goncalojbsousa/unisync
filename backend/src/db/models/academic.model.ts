import type { ObjectId } from "mongodb";

// papeis possiveis de um utilizador (guardados no campo role do better auth)
export type UserRole = "student" | "delegate" | "teacher" | "admin";

export type SemesterNumber = 1 | 2;

// semestre letivo, so um deve estar ativo de cada vez
export interface AcademicTermDoc {
  _id: ObjectId;
  /** ano letivo, por exemplo 2025/26 */
  academicYear: string;
  semester: SemesterNumber;
  startDate: Date;
  endDate: Date;
  totalWeeks: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// curso da instituicao, por exemplo engenharia informatica
export interface CourseDoc {
  _id: ObjectId;
  /** nome completo do curso */
  name: string;
  /** sigla do curso, por exemplo ei */
  code: string;
  /** escola a que o curso pertence */
  school: string;
  /** instituicao, por exemplo unipvc */
  institution: string;
  yearsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// unidade curricular (uc) de um curso
export interface CourseUnitDoc {
  _id: ObjectId;
  courseId: ObjectId;
  /** nome completo da uc */
  name: string;
  /** sigla da uc, por exemplo sir */
  acronym: string;
  curricularYear: number;
  semester: SemesterNumber;
  /** turmas disponiveis, por exemplo turma a, turma b e turma c */
  classes: string[];
  /** ids dos docentes da uc (utilizadores do better auth) */
  teacherIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

// inscricao de um aluno numa uc e turma, num semestre
export interface EnrollmentDoc {
  _id: ObjectId;
  /** id do utilizador no better auth */
  userId: string;
  courseUnitId: ObjectId;
  academicTermId: ObjectId;
  /** turma do aluno nesta uc, por exemplo turma a */
  className: string;
  /** true se a uc for de um ano abaixo do ano do aluno (cadeira em atraso) */
  isRetake: boolean;
  createdAt: Date;
  updatedAt: Date;
}
