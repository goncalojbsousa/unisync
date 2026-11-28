import type { ObjectId } from "mongodb";

// ainda nao ha rotas para as notificacoes, so o modelo

// tipos de notificacao que um utilizador pode receber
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
