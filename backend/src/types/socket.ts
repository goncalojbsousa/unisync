// tipos dos eventos do socket.io, partilhados pelo servidor
import type { UserRole } from "../db/models";

// contagem de votos de uma proposta, sem dizer quem votou em que
export interface ProposalVotesPayload {
  proposalId: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
}

// evento leve para sincronizacao de avaliacoes em tempo real
export interface AssessmentEventPayload {
  assessmentId: string;
}

// evento leve para sincronizacao de propostas em tempo real
export interface ProposalEventPayload {
  proposalId: string;
  status?: string;
}

// evento leve para sincronizacao de eleicoes em tempo real
export interface ElectionEventPayload {
  electionId: string;
}

// notificacao enviada em tempo real para um utilizador especifico
export interface NotificationPayload {
  id: string;
  type: string;
  title: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

// mensagem do chat enviada em tempo real para quem esta na sala
export interface ChatMessagePayload {
  id: string;
  roomKey: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  /** foto atual do autor, ou null se nao tiver */
  authorImage: string | null;
  content: string;
  createdAt: string;
}

export interface ChatSendPayload {
  roomKey: string;
  content: string;
}

// resposta do servidor a um evento do chat: os dados ou uma mensagem de erro
export type ChatAck<T> = { ok: true; data: T } | { ok: false; message: string };

// eventos que o servidor envia aos clientes
export interface ServerToClientEvents {
  "system:pong": (payload: { timestamp: string }) => void;
  "assessment:created": (payload: AssessmentEventPayload) => void;
  "assessment:updated": (payload: AssessmentEventPayload) => void;
  "assessment:deleted": (payload: AssessmentEventPayload) => void;
  "proposal:created": (payload: ProposalEventPayload) => void;
  "proposal:votes": (payload: ProposalVotesPayload) => void;
  "proposal:closed": (payload: ProposalEventPayload) => void;
  "proposal:deleted": (payload: ProposalEventPayload) => void;
  "election:created": (payload: ElectionEventPayload) => void;
  "election:updated": (payload: ElectionEventPayload) => void;
  "election:closed": (payload: ElectionEventPayload) => void;
  "notification:new": (payload: NotificationPayload) => void;
  "chat:message": (payload: ChatMessagePayload) => void;
}

// eventos que os clientes enviam ao servidor
export interface ClientToServerEvents {
  "system:ping": () => void;
  "chat:join": (ack: (result: ChatAck<null>) => void) => void;
  "chat:send": (
    payload: ChatSendPayload,
    ack: (result: ChatAck<ChatMessagePayload>) => void
  ) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

// dados guardados em cada ligacao (o id do utilizador autenticado)
export interface SocketData {
  userId: string;
}
