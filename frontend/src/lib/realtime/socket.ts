import { io, type Socket } from "socket.io-client";
import { browser } from "$app/environment";
import { API_URL } from "$lib/config";
import type { AppNotification } from "$lib/notifications/service";

export interface AssessmentEventPayload {
  assessmentId: string;
}

export interface ProposalEventPayload {
  proposalId: string;
  status?: string;
}

export interface ProposalVotesUpdate {
  proposalId: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
}

export interface ElectionEventPayload {
  electionId: string;
}

export interface RealtimeServerEvents {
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

export type RealtimeEventName = keyof RealtimeServerEvents;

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
 * Subscreve um evento Socket.IO na ligação partilhada do browser.
 * Devolve a função de limpeza para usar no onMount / $effect.
 */
export function subscribeRealtimeEvent<E extends RealtimeEventName>(
  event: E,
  handler: RealtimeServerEvents[E]
): () => void {
  if (!browser) return () => {};

  const socket = acquireSocket();
  socket.on(event, handler as never);

  return () => {
    socket.off(event, handler as never);
    releaseSocket();
  };
}

/** Subscreve vários eventos Socket.IO em simultâneo na mesma ligação partilhada. */
export function subscribeRealtimeEvents(handlers: Partial<RealtimeServerEvents>): () => void {
  if (!browser) return () => {};

  const entries = Object.entries(handlers).filter(
    (entry): entry is [RealtimeEventName, RealtimeServerEvents[RealtimeEventName]] =>
      typeof entry[1] === "function"
  );
  if (entries.length === 0) return () => {};

  const socket = acquireSocket();
  for (const [event, listener] of entries) {
    socket.on(event, listener as never);
  }

  return () => {
    for (const [event, listener] of entries) {
      socket.off(event, listener as never);
    }
    releaseSocket();
  };
}

/** Atalho para reagir a qualquer criação, edição, confirmação ou remoção de avaliações. */
export function subscribeAssessmentChanges(onChange: () => void): () => void {
  const trigger = () => onChange();
  return subscribeRealtimeEvents({
    "assessment:created": trigger,
    "assessment:updated": trigger,
    "assessment:deleted": trigger,
  });
}

/** Atalho para reagir à abertura, fecho ou remoção de propostas (e votos ao vivo). */
export function subscribeProposalChanges(callbacks: {
  onVotes?: (update: ProposalVotesUpdate) => void;
  onLifecycleChange?: () => void;
}): () => void {
  const handlers: Partial<RealtimeServerEvents> = {};
  if (callbacks.onVotes) {
    handlers["proposal:votes"] = callbacks.onVotes;
  }
  if (callbacks.onLifecycleChange) {
    const trigger = () => callbacks.onLifecycleChange?.();
    handlers["proposal:created"] = trigger;
    handlers["proposal:closed"] = trigger;
    handlers["proposal:deleted"] = trigger;
  }
  return subscribeRealtimeEvents(handlers);
}

/** Atalho para reagir à abertura, candidatura, voto ou fecho de eleições. */
export function subscribeElectionChanges(callbacks: {
  onChange?: () => void;
  onClosed?: () => void;
}): () => void {
  const handlers: Partial<RealtimeServerEvents> = {};
  if (callbacks.onChange) {
    const trigger = () => callbacks.onChange?.();
    handlers["election:created"] = trigger;
    handlers["election:updated"] = trigger;
    handlers["election:closed"] = () => {
      callbacks.onChange?.();
      callbacks.onClosed?.();
    };
  } else if (callbacks.onClosed) {
    const trigger = () => callbacks.onClosed?.();
    handlers["election:closed"] = trigger;
  }
  return subscribeRealtimeEvents(handlers);
}
