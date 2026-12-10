import type { Db } from "mongodb";
import { getCollections } from "./collections";
import { getDb } from "./mongo";

// cria os indices de todas as colecoes
// se um indice ja existir nao faz nada, por isso pode correr em cada arranque
// os indices unique impedem duplicados (por exemplo dois votos do mesmo aluno)
export async function ensureIndexes(db: Db = getDb()): Promise<void> {
  const c = getCollections(db);

  await Promise.all([
    // semestres letivos
    c.academicTerms.createIndex(
      { academicYear: 1, semester: 1 },
      { unique: true, name: "academic_terms_year_semester_uidx" }
    ),
    c.academicTerms.createIndex({ isActive: 1 }, { name: "academic_terms_active_idx" }),

    // cursos
    c.courses.createIndex(
      { institution: 1, code: 1 },
      { unique: true, name: "courses_institution_code_uidx" }
    ),

    // unidades curriculares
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

    // inscricoes: um aluno so pode estar uma vez em cada uc por semestre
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

    // avaliacoes
    c.assessments.createIndex(
      { academicTermId: 1, courseUnitId: 1, date: 1 },
      { name: "assessments_term_uc_date_idx" }
    ),
    c.assessments.createIndex(
      { academicTermId: 1, weekNumber: 1 },
      { name: "assessments_term_week_idx" }
    ),
    c.assessments.createIndex({ status: 1 }, { name: "assessments_status_idx" }),

    // comentarios das avaliacoes
    c.assessmentComments.createIndex(
      { assessmentId: 1, createdAt: 1 },
      { name: "assessment_comments_assessment_created_idx" }
    ),

    // propostas de mudanca de data
    c.proposals.createIndex(
      { academicTermId: 1, status: 1, deadlineAt: 1 },
      { name: "proposals_term_status_deadline_idx" }
    ),
    c.proposals.createIndex({ assessmentId: 1 }, { name: "proposals_assessment_idx" }),

    // votos nas propostas: um voto por aluno em cada proposta (pode ser alterado)
    c.proposalVotes.createIndex(
      { proposalId: 1, userId: 1 },
      { unique: true, name: "proposal_votes_proposal_user_uidx" }
    ),

    // eleicoes do delegado
    c.delegateElections.createIndex(
      { courseId: 1, academicTermId: 1, curricularYear: 1, status: 1 },
      { name: "delegate_elections_scope_status_idx" }
    ),

    // votos na eleicao do delegado: um voto por aluno
    c.delegateElectionVotes.createIndex(
      { electionId: 1, voterId: 1 },
      { unique: true, name: "delegate_election_votes_election_voter_uidx" }
    ),

    // notificacoes
    c.notifications.createIndex(
      { userId: 1, isRead: 1, createdAt: -1 },
      { name: "notifications_user_read_created_idx" }
    ),
    c.notifications.createIndex(
      { userId: 1, createdAt: -1 },
      { name: "notifications_user_created_idx" }
    ),
    c.notificationPreferences.createIndex(
      { userId: 1 },
      { unique: true, name: "notification_preferences_user_uidx" }
    ),

    // mensagens do chat: historico de uma sala, da mais recente para a mais antiga
    c.chatMessages.createIndex(
      { academicTermId: 1, roomKey: 1, _id: -1 },
      { name: "chat_messages_term_room_id_idx" }
    ),
    // conversas individuais de um utilizador (as outras mensagens nao tem participantes)
    c.chatMessages.createIndex(
      { participantIds: 1, academicTermId: 1, _id: -1 },
      {
        name: "chat_messages_participant_term_id_idx",
        partialFilterExpression: { participantIds: { $exists: true } },
      }
    ),
    // um registo de leitura por utilizador e sala
    c.chatReads.createIndex(
      { userId: 1, academicTermId: 1, roomKey: 1 },
      { unique: true, name: "chat_reads_user_term_room_uidx" }
    ),
  ]);
}
