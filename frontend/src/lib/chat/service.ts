import { apiRequest } from "$lib/api/client";
import type { UserRole } from "$lib/auth/roles";

/** Limite de caracteres por mensagem (igual ao da API). */
export const MAX_MESSAGE_LENGTH = 2000;

export interface ChatMessage {
  id: string;
  roomKey: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorImage: string | null;
  content: string;
  createdAt: string;
}

export interface Conversation {
  key: string;
  kind: "class" | "unit" | "direct";
  title: string;
  subtitle: string;
  /** Só nas conversas individuais: fotografia da outra pessoa. */
  image?: string | null;
  lastMessage: ChatMessage | null;
}

/** Pessoa encontrada na pesquisa, já no formato de uma conversa por começar. */
export interface Contact extends Conversation {
  studentNumber: string | null;
}

export interface MessagePage {
  /** Mensagens da mais antiga para a mais recente. */
  items: ChatMessage[];
  hasMore: boolean;
}

export async function fetchConversations(): Promise<Conversation[]> {
  const response = await apiRequest<Conversation[]>("/chat/rooms");
  return response.data;
}

/** Parâmetro do endereço com o id da pessoa cuja conversa deve abrir. */
export const DIRECT_CHAT_PARAM = "com";

/** Endereço que abre a conversa individual com uma pessoa (ex.: a partir da lista da turma). */
export function directChatHref(userId: string): string {
  return `/conversas?${DIRECT_CHAT_PARAM}=${encodeURIComponent(userId)}`;
}

/** Pesquisa pessoas por nome ou número de aluno. */
export async function searchContacts(query: string): Promise<Contact[]> {
  const response = await apiRequest<Omit<Contact, "lastMessage">[]>(
    `/chat/contacts?q=${encodeURIComponent(query)}`
  );
  return response.data.map((contact) => ({ ...contact, lastMessage: null }));
}

/** Conversa individual com uma pessoa, mesmo que ainda não tenha mensagens. */
export async function fetchDirectConversation(userId: string): Promise<Conversation> {
  const response = await apiRequest<Omit<Conversation, "lastMessage">>(
    `/chat/contacts/${encodeURIComponent(userId)}`
  );
  return { ...response.data, lastMessage: null };
}

/** Página do histórico; `before` é o id da mensagem mais antiga já carregada. */
export async function fetchMessages(roomKey: string, before?: string): Promise<MessagePage> {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  const response = await apiRequest<MessagePage>(
    `/chat/rooms/${encodeURIComponent(roomKey)}/messages${query}`
  );
  return response.data;
}

/** Mensagens por ler em cada conversa (só as que têm alguma). */
export async function fetchUnreadCounts(): Promise<Record<string, number>> {
  const response = await apiRequest<Record<string, number>>("/chat/unread");
  return response.data;
}

export async function markRoomRead(roomKey: string, messageId: string): Promise<void> {
  await apiRequest(`/chat/rooms/${encodeURIComponent(roomKey)}/read`, {
    method: "PUT",
    body: JSON.stringify({ messageId }),
  });
}
