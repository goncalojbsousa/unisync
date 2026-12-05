// tipos dos eventos do socket.io, partilhados pelo servidor

// contagem de votos de uma proposta, sem dizer quem votou em que
export interface ProposalVotesPayload {
  proposalId: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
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

// eventos que o servidor envia aos clientes
export interface ServerToClientEvents {
  "system:pong": (payload: { timestamp: string }) => void;
  "proposal:votes": (payload: ProposalVotesPayload) => void;
  "notification:new": (payload: NotificationPayload) => void;
}

// eventos que os clientes enviam ao servidor
export interface ClientToServerEvents {
  "system:ping": () => void;
}

export interface InterServerEvents {
  ping: () => void;
}

// dados guardados em cada ligacao (o id do utilizador autenticado)
export interface SocketData {
  userId: string;
}
