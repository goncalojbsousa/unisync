import { getCollections } from "../../db/collections";
import type { ChatMessageDoc, UserRole } from "../../db/models";
import { getActiveTermId } from "../../lib/academic";
import { notFound } from "../../lib/errors";
import { findUsersByIds, searchUsers, type UserSummary } from "../../lib/users";
import type { RequestActor } from "../../plugins/auth.plugin";
import type { ChatRoom } from "./chat.rooms";

// conversas individuais: qualquer utilizador pode escrever a qualquer outro
// so existem depois da primeira mensagem, por isso nao ha uma sala criada por cada pessoa

const MAX_CONTACTS = 20;

const ROLE_LABELS: Record<UserRole, string> = {
  student: "Estudante",
  delegate: "Delegado",
  teacher: "Docente",
  admin: "Admin",
};

export interface DirectConversation {
  room: ChatRoom;
  lastMessage: ChatMessageDoc;
}

export interface ContactDto extends ChatRoom {
  studentNumber: string | null;
}

// os ids vao ordenados para a chave ser igual para os dois participantes
export function directRoomKey(userIdA: string, userIdB: string): string {
  return `direct:${[userIdA, userIdB].sort().join(":")}`;
}

// devolve os dois participantes, ou null se a chave for invalida ou o utilizador nao fizer parte
function parseParticipants(actorId: string, roomKey: string): string[] | null {
  const [kind, first, second, ...rest] = roomKey.split(":");
  if (kind !== "direct" || !first || !second || first === second || rest.length > 0) return null;
  if (roomKey !== directRoomKey(first, second)) return null;
  return first === actorId || second === actorId ? [first, second] : null;
}

function toDirectRoom(
  actorId: string,
  user: Pick<UserSummary, "id" | "name" | "image" | "role">
): ChatRoom {
  return {
    key: directRoomKey(actorId, user.id),
    kind: "direct",
    title: user.name,
    subtitle: ROLE_LABELS[user.role as UserRole] ?? "",
    image: user.image,
  };
}

// pesquisa pessoas por nome ou numero de aluno para comecar uma conversa
export async function searchContacts(actor: RequestActor, query: string): Promise<ContactDto[]> {
  const users = await searchUsers(query, actor.id, MAX_CONTACTS);
  return users.map((user) => ({
    ...toDirectRoom(actor.id, user),
    studentNumber: user.studentNumber,
  }));
}

// conversa com uma pessoa especifica, para a abrir a partir de outra pagina
export async function getDirectRoom(actor: RequestActor, userId: string): Promise<ChatRoom> {
  const [user] = userId === actor.id ? [] : await findUsersByIds([userId]);
  if (!user) throw notFound("Utilizador não encontrado.");
  return toDirectRoom(actor.id, user);
}

// conversas individuais ja comecadas, com a ultima mensagem de cada uma
export async function listDirectConversations(actor: RequestActor): Promise<DirectConversation[]> {
  const academicTermId = await getActiveTermId();
  const lastMessages = await getCollections()
    .chatMessages.aggregate<{ last: ChatMessageDoc }>([
      { $match: { academicTermId, participantIds: actor.id } },
      { $sort: { _id: -1 } },
      { $group: { _id: "$roomKey", last: { $first: "$$ROOT" } } },
    ])
    .toArray();

  const otherIdOf = (doc: ChatMessageDoc) =>
    doc.participantIds?.find((id) => id !== actor.id) ?? "";
  const users = await findUsersByIds(lastMessages.map(({ last }) => otherIdOf(last)));

  return lastMessages.map(({ last }) => {
    const id = otherIdOf(last);
    const other = users.find((user) => user.id === id) ?? {
      id,
      name: "Conta removida",
      image: null,
      role: "",
    };
    return { room: toDirectRoom(actor.id, other), lastMessage: last };
  });
}

// devolve os participantes se o utilizador fizer parte da conversa, senao null
// a outra pessoa tem de existir, exceto se a conversa ja tiver comecado
export async function findDirectParticipants(
  actor: RequestActor,
  roomKey: string
): Promise<string[] | null> {
  const participantIds = parseParticipants(actor.id, roomKey);
  if (!participantIds) return null;

  const users = await findUsersByIds(participantIds.filter((id) => id !== actor.id));
  if (users.length > 0) return participantIds;

  const hasMessages = await getCollections().chatMessages.findOne(
    { academicTermId: await getActiveTermId(), roomKey },
    { projection: { _id: 1 } }
  );
  return hasMessages ? participantIds : null;
}
