import type { UserRole } from "$lib/auth/roles";
import type { ChatMessage, Conversation, MessagePage } from "$lib/chat/service";

/** Mensagens seguidas do mesmo autor dentro deste intervalo partilham o cabeçalho. */
const GROUP_WINDOW_MS = 5 * 60_000;

export const CHAT_ROLES: Record<
  UserRole,
  { label: string; tone: "grey" | "calm" | "blue" | "mid" }
> = {
  student: { label: "Estudante", tone: "grey" },
  delegate: { label: "Delegado", tone: "calm" },
  teacher: { label: "Docente", tone: "blue" },
  admin: { label: "Admin", tone: "mid" },
};

export interface MessageRow {
  message: ChatMessage;
  /** Texto do separador de dia, quando a mensagem é a primeira desse dia. */
  dayLabel: string | null;
  /** Primeira de um grupo de mensagens seguidas do mesmo autor. */
  isFirst: boolean;
}

export function formatMessageTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

function daysAgo(iso: string): number {
  const midnight = (date: Date) => new Date(date).setHours(0, 0, 0, 0);
  return Math.round((midnight(new Date()) - midnight(new Date(iso))) / 86_400_000);
}

export function formatDayLabel(iso: string): string {
  const days = daysAgo(iso);
  if (days === 0) return "Hoje";
  if (days === 1) return "Ontem";
  return new Date(iso).toLocaleDateString("pt-PT", { day: "numeric", month: "long" });
}

/** Data curta para a lista de conversas: hora se for hoje, senão o dia. */
export function formatListDate(iso: string): string {
  const days = daysAgo(iso);
  if (days === 0) return formatMessageTime(iso);
  if (days === 1) return "Ontem";
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit" });
}

/** Prepara as mensagens para o ecrã: separadores de dia e agrupamento por autor. */
export function buildMessageRows(messages: ChatMessage[]): MessageRow[] {
  return messages.map((message, index) => {
    const previous = messages[index - 1];
    const isNewDay =
      !previous ||
      new Date(previous.createdAt).toDateString() !== new Date(message.createdAt).toDateString();
    const isSameGroup =
      !isNewDay &&
      previous.authorId === message.authorId &&
      previous.authorRole === message.authorRole &&
      Date.parse(message.createdAt) - Date.parse(previous.createdAt) < GROUP_WINDOW_MS;

    return {
      message,
      dayLabel: isNewDay ? formatDayLabel(message.createdAt) : null,
      isFirst: !isSameGroup,
    };
  });
}

/** Conversas com atividade mais recente primeiro; as que não têm mensagens ficam no fim. */
export function sortByActivity(conversations: Conversation[]): Conversation[] {
  const dateOf = (item: Conversation) => item.lastMessage?.createdAt ?? "";
  return [...conversations].sort(
    (a, b) => dateOf(b).localeCompare(dateOf(a)) || a.title.localeCompare(b.title, "pt")
  );
}

/** Junta a página mais recente às mensagens que chegaram enquanto ela era pedida. */
export function mergeLatestPage(page: MessagePage, current: ChatMessage[]): ChatMessage[] {
  const ids = new Set(page.items.map((item) => item.id));
  const lastDate = page.items.at(-1)?.createdAt ?? "";
  const newer = current.filter((item) => !ids.has(item.id) && item.createdAt >= lastDate);
  return [...page.items, ...newer];
}
