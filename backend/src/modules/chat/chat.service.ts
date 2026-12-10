import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { ChatMessageDoc, UserRole } from "../../db/models";
import { getActiveTermId } from "../../lib/academic";
import { badRequest, forbidden } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import { findUserImages } from "../../lib/users";
import type { RequestActor } from "../../plugins/auth.plugin";
import type { ChatMessagePayload } from "../../types/socket";
import { findDirectParticipants, listDirectConversations } from "./chat.direct";
import { toChatMessageDto } from "./chat.mapper";
import { type ChatRoom, listActorRooms } from "./chat.rooms";

export const MAX_MESSAGE_LENGTH = 2000;
const DEFAULT_PAGE_SIZE = 30;

export interface ConversationDto extends ChatRoom {
  lastMessage: ChatMessagePayload | null;
}

export interface MessagePageDto {
  /** mensagens da mais antiga para a mais recente */
  items: ChatMessagePayload[];
  hasMore: boolean;
}

export interface CreatedMessage {
  message: ChatMessagePayload;
  /** so nas conversas individuais: ids dos dois participantes */
  participantIds?: string[];
}

// da erro se o utilizador nao tiver acesso a sala (ou se ela nao existir)
// nas conversas individuais devolve tambem os participantes
export async function requireRoomAccess(
  actor: RequestActor,
  roomKey: string
): Promise<{ participantIds?: string[] }> {
  const participantIds = await findDirectParticipants(actor, roomKey);
  if (participantIds) return { participantIds };

  const rooms = await listActorRooms(actor);
  if (!rooms.some((room) => room.key === roomKey)) {
    throw forbidden("Não tens acesso a esta conversa.");
  }
  return {};
}

// salas do utilizador com a ultima mensagem de cada uma
export async function listConversations(actor: RequestActor): Promise<ConversationDto[]> {
  const { chatMessages } = getCollections();
  const [rooms, directs, academicTermId] = await Promise.all([
    listActorRooms(actor),
    listDirectConversations(actor),
    getActiveTermId(),
  ]);

  const groups = await Promise.all(
    rooms.map(async (room) => ({
      room,
      lastMessage: await chatMessages.findOne(
        { academicTermId, roomKey: room.key },
        { sort: { _id: -1 } }
      ),
    }))
  );

  const conversations = [...groups, ...directs];
  const images = await findUserImages(
    conversations.flatMap(({ lastMessage }) => (lastMessage ? [lastMessage.authorId] : []))
  );
  return conversations.map(({ room, lastMessage }) => ({
    ...room,
    lastMessage: lastMessage ? toChatMessageDto(lastMessage, images) : null,
  }));
}

// historico de uma sala, por paginas
// before e o id da mensagem mais antiga que o cliente ja tem
export async function listMessages(
  actor: RequestActor,
  roomKey: string,
  before?: string,
  limit = DEFAULT_PAGE_SIZE
): Promise<MessagePageDto> {
  await requireRoomAccess(actor, roomKey);

  const beforeId = before ? parseObjectId(before) : null;
  if (before && !beforeId) throw badRequest("INVALID_CURSOR", "Mensagem de referência inválida.");

  const academicTermId = await getActiveTermId();
  // pede mais uma mensagem do que o limite para saber se ha paginas anteriores
  const docs = await getCollections()
    .chatMessages.find({
      academicTermId,
      roomKey,
      ...(beforeId ? { _id: { $lt: beforeId } } : {}),
    })
    .sort({ _id: -1 })
    .limit(limit + 1)
    .toArray();

  const images = await findUserImages(docs.map((doc) => doc.authorId));
  return {
    items: docs
      .slice(0, limit)
      .reverse()
      .map((doc) => toChatMessageDto(doc, images)),
    hasMore: docs.length > limit,
  };
}

// valida e guarda uma mensagem nova
export async function createMessage(
  actor: RequestActor,
  roomKey: string,
  rawContent: string
): Promise<CreatedMessage> {
  const content = rawContent.trim();
  if (!content) throw badRequest("EMPTY_MESSAGE", "Escreve uma mensagem antes de enviar.");
  if (content.length > MAX_MESSAGE_LENGTH) {
    throw badRequest(
      "MESSAGE_TOO_LONG",
      `A mensagem não pode ter mais de ${MAX_MESSAGE_LENGTH} caracteres.`
    );
  }
  const { participantIds } = await requireRoomAccess(actor, roomKey);

  const doc: ChatMessageDoc = {
    _id: new ObjectId(),
    academicTermId: await getActiveTermId(),
    roomKey,
    ...(participantIds ? { participantIds } : {}),
    authorId: actor.id,
    authorName: actor.name,
    authorRole: actor.role as UserRole,
    content,
    createdAt: new Date(),
  };
  await getCollections().chatMessages.insertOne(doc);
  const images = await findUserImages([actor.id]);
  return { message: toChatMessageDto(doc, images), participantIds };
}
