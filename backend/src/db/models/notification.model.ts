import type { ObjectId } from "mongodb";

export type NotificationType =
  | "proposal_vote"
  | "proposal_opened"
  | "proposal_closed"
  | "critical_week"
  | "assessment_contested"
  | "assessment_confirmed"
  | "assessment_official"
  | "election_opened"
  | "election_closed"
  | "onboarding_ready";

export interface NotificationRelatedEntity {
  kind: "assessment" | "proposal" | "election" | "enrollment";
  id: string;
}

export interface NotificationDoc {
  _id: ObjectId;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
  relatedEntity?: NotificationRelatedEntity;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}
