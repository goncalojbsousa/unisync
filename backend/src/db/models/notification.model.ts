import type { ObjectId } from "mongodb";

// tipos de notificacao que um utilizador pode receber
export type NotificationType =
  | "proposal_vote"
  | "proposal_opened"
  | "proposal_closed"
  | "critical_week"
  | "assessment_created"
  | "assessment_contested"
  | "assessment_confirmed"
  | "assessment_official"
  | "election_opened"
  | "election_closed"
  | "onboarding_ready";

export interface NotificationPrefsDoc {
  _id: ObjectId;
  userId: string;
  newAssessments: boolean;
  classVotes: boolean;
  heavyWeeks: boolean;
  updatedAt: Date;
}

// aquilo a que a notificacao se refere, para abrir a pagina certa
export interface NotificationRelatedEntity {
  kind: "assessment" | "proposal" | "election" | "enrollment";
  id: string;
}

// notificacao enviada a um utilizador
export interface NotificationDoc {
  _id: ObjectId;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  /** texto e endereco do botao da notificacao, se tiver */
  actionLabel?: string;
  actionUrl?: string;
  relatedEntity?: NotificationRelatedEntity;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}
