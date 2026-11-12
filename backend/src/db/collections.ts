import type { Collection, Db } from "mongodb";
import type {
  AcademicTermDoc,
  AssessmentCommentDoc,
  AssessmentDoc,
  CourseDoc,
  CourseUnitDoc,
  DelegateElectionDoc,
  DelegateElectionVoteDoc,
  EnrollmentDoc,
  NotificationDoc,
  ProposalDoc,
  ProposalVoteDoc,
} from "./models";
import { getDb } from "./mongo";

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
} as const;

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
}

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
  };
}
