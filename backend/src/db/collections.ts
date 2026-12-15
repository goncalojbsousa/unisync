import type { Db } from "mongodb";
import type {
  AcademicTermDoc,
  AssessmentDoc,
  AvatarDoc,
  ChatMessageDoc,
  ChatReadDoc,
  CourseDoc,
  CourseUnitDoc,
  DelegateElectionDoc,
  DelegateElectionVoteDoc,
  EnrollmentDoc,
  NotificationDoc,
  NotificationPrefsDoc,
  ProposalDoc,
  ProposalVoteDoc,
} from "./models";
import { getDb } from "./mongo";

// atalho para aceder a todas as colecoes, ja com o tipo de cada documento
// usa a base de dados principal se nao for passada outra
// as colecoes do better auth (user, session, account) sao geridas por ele
export function getCollections(db: Db = getDb()) {
  return {
    academicTerms: db.collection<AcademicTermDoc>("academic_terms"),
    courses: db.collection<CourseDoc>("courses"),
    courseUnits: db.collection<CourseUnitDoc>("course_units"),
    enrollments: db.collection<EnrollmentDoc>("enrollments"),
    assessments: db.collection<AssessmentDoc>("assessments"),
    proposals: db.collection<ProposalDoc>("proposals"),
    proposalVotes: db.collection<ProposalVoteDoc>("proposal_votes"),
    delegateElections: db.collection<DelegateElectionDoc>("delegate_elections"),
    delegateElectionVotes: db.collection<DelegateElectionVoteDoc>("delegate_election_votes"),
    notifications: db.collection<NotificationDoc>("notifications"),
    notificationPreferences: db.collection<NotificationPrefsDoc>("notification_preferences"),
    chatMessages: db.collection<ChatMessageDoc>("chat_messages"),
    chatReads: db.collection<ChatReadDoc>("chat_reads"),
    avatars: db.collection<AvatarDoc>("avatars"),
  };
}
