import type { Collection, Db } from "mongodb";
import type {
  AcademicTermDoc,
  AssessmentCommentDoc,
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

// nomes das colecoes no mongodb
// as colecoes do better auth (user, session, account) sao geridas por ele
export const COLLECTIONS = {
  academicTerms: "academic_terms",
  courses: "courses",
  courseUnits: "course_units",
  enrollments: "enrollments",
  assessments: "assessments",
  assessmentComments: "assessment_comments",
  proposals: "proposals",
  proposalVotes: "proposal_votes",
  delegateElections: "delegate_elections",
  delegateElectionVotes: "delegate_election_votes",
  notifications: "notifications",
  notificationPreferences: "notification_preferences",
  chatMessages: "chat_messages",
  chatReads: "chat_reads",
  avatars: "avatars",
} as const;

// colecoes ja tipadas com o modelo de cada documento
export interface UniSyncCollections {
  academicTerms: Collection<AcademicTermDoc>;
  courses: Collection<CourseDoc>;
  courseUnits: Collection<CourseUnitDoc>;
  enrollments: Collection<EnrollmentDoc>;
  assessments: Collection<AssessmentDoc>;
  assessmentComments: Collection<AssessmentCommentDoc>;
  proposals: Collection<ProposalDoc>;
  proposalVotes: Collection<ProposalVoteDoc>;
  delegateElections: Collection<DelegateElectionDoc>;
  delegateElectionVotes: Collection<DelegateElectionVoteDoc>;
  notifications: Collection<NotificationDoc>;
  notificationPreferences: Collection<NotificationPrefsDoc>;
  chatMessages: Collection<ChatMessageDoc>;
  chatReads: Collection<ChatReadDoc>;
  avatars: Collection<AvatarDoc>;
}

// atalho para aceder a todas as colecoes com tipos
// usa a base de dados principal se nao for passada outra
export function getCollections(db: Db = getDb()): UniSyncCollections {
  return {
    academicTerms: db.collection<AcademicTermDoc>(COLLECTIONS.academicTerms),
    courses: db.collection<CourseDoc>(COLLECTIONS.courses),
    courseUnits: db.collection<CourseUnitDoc>(COLLECTIONS.courseUnits),
    enrollments: db.collection<EnrollmentDoc>(COLLECTIONS.enrollments),
    assessments: db.collection<AssessmentDoc>(COLLECTIONS.assessments),
    assessmentComments: db.collection<AssessmentCommentDoc>(COLLECTIONS.assessmentComments),
    proposals: db.collection<ProposalDoc>(COLLECTIONS.proposals),
    proposalVotes: db.collection<ProposalVoteDoc>(COLLECTIONS.proposalVotes),
    delegateElections: db.collection<DelegateElectionDoc>(COLLECTIONS.delegateElections),
    delegateElectionVotes: db.collection<DelegateElectionVoteDoc>(
      COLLECTIONS.delegateElectionVotes
    ),
    notifications: db.collection<NotificationDoc>(COLLECTIONS.notifications),
    notificationPreferences: db.collection<NotificationPrefsDoc>(
      COLLECTIONS.notificationPreferences
    ),
    chatMessages: db.collection<ChatMessageDoc>(COLLECTIONS.chatMessages),
    chatReads: db.collection<ChatReadDoc>(COLLECTIONS.chatReads),
    avatars: db.collection<AvatarDoc>(COLLECTIONS.avatars),
  };
}
