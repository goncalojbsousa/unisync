import type { Db } from "mongodb";
import { getCollections } from "./collections";
import { getDb } from "./mongo";

/**
 * Cria de forma idempotente todos os índices necessários para o UniSync.
 * Seguro para correr no arranque do servidor e no script de seed.
 */
export async function ensureIndexes(db: Db = getDb()): Promise<void> {
  const c = getCollections(db);

  await Promise.all([
    // Semestres letivos
    c.academicTerms.createIndex(
      { academicYear: 1, semester: 1 },
      { unique: true, name: "academic_terms_year_semester_uidx" }
    ),
    c.academicTerms.createIndex({ isActive: 1 }, { name: "academic_terms_active_idx" }),

    // Cursos
    c.courses.createIndex(
      { institution: 1, code: 1 },
      { unique: true, name: "courses_institution_code_uidx" }
    ),

    // Unidades Curriculares
    c.courseUnits.createIndex(
      { courseId: 1, acronym: 1 },
      { unique: true, name: "course_units_course_acronym_uidx" }
    ),
    c.courseUnits.createIndex(
      { courseId: 1, curricularYear: 1, semester: 1 },
      { name: "course_units_course_year_semester_idx" }
    ),
    c.courseUnits.createIndex(
      { name: "text", acronym: "text" },
      { name: "course_units_search_text_idx" }
    ),

    // Inscrições (1 por estudante + UC + semestre)
    c.enrollments.createIndex(
      { userId: 1, courseUnitId: 1, academicTermId: 1 },
      { unique: true, name: "enrollments_user_uc_term_uidx" }
    ),
    c.enrollments.createIndex(
      { courseUnitId: 1, academicTermId: 1, className: 1 },
      { name: "enrollments_uc_term_class_idx" }
    ),
    c.enrollments.createIndex(
      { userId: 1, academicTermId: 1 },
      { name: "enrollments_user_term_idx" }
    ),

    // Avaliações
    c.assessments.createIndex(
      { academicTermId: 1, courseUnitId: 1, date: 1 },
      { name: "assessments_term_uc_date_idx" }
    ),
    c.assessments.createIndex(
      { academicTermId: 1, weekNumber: 1 },
      { name: "assessments_term_week_idx" }
    ),
    c.assessments.createIndex({ status: 1 }, { name: "assessments_status_idx" }),

    // Comentários de avaliações
    c.assessmentComments.createIndex(
      { assessmentId: 1, createdAt: 1 },
      { name: "assessment_comments_assessment_created_idx" }
    ),

    // Propostas de alteração de data
    c.proposals.createIndex(
      { academicTermId: 1, status: 1, deadlineAt: 1 },
      { name: "proposals_term_status_deadline_idx" }
    ),
    c.proposals.createIndex({ assessmentId: 1 }, { name: "proposals_assessment_idx" }),

    // Votos em propostas (1 voto por estudante por proposta, atualizável)
    c.proposalVotes.createIndex(
      { proposalId: 1, userId: 1 },
      { unique: true, name: "proposal_votes_proposal_user_uidx" }
    ),

    // Eleições do delegado
    c.delegateElections.createIndex(
      { courseId: 1, academicTermId: 1, curricularYear: 1, status: 1 },
      { name: "delegate_elections_scope_status_idx" }
    ),

    // Votos na eleição do delegado (uma pessoa, um voto)
    c.delegateElectionVotes.createIndex(
      { electionId: 1, voterId: 1 },
      { unique: true, name: "delegate_election_votes_election_voter_uidx" }
    ),

    // Notificações
    c.notifications.createIndex(
      { userId: 1, isRead: 1, createdAt: -1 },
      { name: "notifications_user_read_created_idx" }
    ),
    c.notifications.createIndex(
      { userId: 1, createdAt: -1 },
      { name: "notifications_user_created_idx" }
    ),
  ]);
}
