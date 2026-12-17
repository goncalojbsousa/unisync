import { io, type Socket } from "socket.io-client";
import { browser } from "$app/environment";
import { API_URL } from "$lib/config";
import type { AppNotification } from "$lib/notifications/service";

interface AssessmentEventPayload {
  assessmentId: string;
}

interface ProposalEventPayload {
  proposalId: string;
  status?: string;
}

export interface ProposalVotesUpdate {
  proposalId: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
}

interface ElectionEventPayload {
  electionId: string;
}

interface RealtimeServerEvents {
  "assessment:created": (payload: AssessmentEventPayload) => void;
  "assessment:updated": (payload: AssessmentEventPayload) => void;
  "assessment:deleted": (payload: AssessmentEventPayload) => void;
  "proposal:created": (payload: ProposalEventPayload) => void;
  "proposal:votes": (payload: ProposalVotesUpdate) => void;
  "proposal:closed": (payload: ProposalEventPayload) => void;
  "proposal:deleted": (payload: ProposalEventPayload) => void;
  "election:created": (payload: ElectionEventPayload) => void;
  "election:updated": (payload: ElectionEventPayload) => void;
  "election:closed": (payload: ElectionEventPayload) => void;
  "notification:new": (payload: AppNotification) => void;
}

type RealtimeEventName = keyof RealtimeServerEvents;

let sharedSocket: Socket<RealtimeServerEvents> | null = null;
let activeSubscribers = 0;

function acquireSocket(): Socket<RealtimeServerEvents> {
  if (!sharedSocket) {
    sharedSocket = io(API_URL, { path: "/socket.io/", withCredentials: true });
  }
  activeSubscribers += 1;
  return sharedSocket;
}

function releaseSocket(): void {
  activeSubscribers = Math.max(0, activeSubscribers - 1);
  if (activeSubscribers === 0 && sharedSocket) {
    sharedSocket.disconnect();
    sharedSocket = null;
  }
}

/**
 * Subscreve eventos Socket.IO na ligação partilhada do browser.
 * Devolve a função de limpeza para usar no onMount / $effect.
 */
export function subscribeRealtimeEvents(handlers: Partial<RealtimeServerEvents>): () => void {
  if (!browser) return () => {};

  const entries = Object.entries(handlers) as [RealtimeEventName, never][];
  const socket = acquireSocket();
  for (const [event, handler] of entries) socket.on(event, handler);

  return () => {
    for (const [event, handler] of entries) socket.off(event, handler);
    releaseSocket();
  };
}

/** Atalho para reagir a qualquer criação, edição, confirmação ou remoção de avaliações. */
export function subscribeAssessmentChanges(onChange: () => void): () => void {
  return subscribeRealtimeEvents({
    "assessment:created": onChange,
    "assessment:updated": onChange,
    "assessment:deleted": onChange,
  });
}

/** Atalho para reagir aos votos ao vivo e à abertura, fecho ou remoção de propostas. */
export function subscribeProposalChanges(callbacks: {
  onVotes: (update: ProposalVotesUpdate) => void;
  onLifecycleChange: () => void;
}): () => void {
  return subscribeRealtimeEvents({
    "proposal:votes": callbacks.onVotes,
    "proposal:created": callbacks.onLifecycleChange,
    "proposal:closed": callbacks.onLifecycleChange,
    "proposal:deleted": callbacks.onLifecycleChange,
  });
}
