import { getCollections } from "../../db/collections";
import { getActiveTermId } from "../../lib/academic";
import { notFound } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import type { RequestActor } from "../../plugins/auth.plugin";
import { listActorRooms } from "./chat.rooms";
import { requireRoomAccess } from "./chat.service";

// a contagem para aqui, a interface mostra "99+"
const MAX_UNREAD = 100;

// mensagens por ler em cada sala do utilizador (so as salas que tem alguma)
export async function countUnread(actor: RequestActor): Promise<Record<string, number>> {
  const { chatMessages, chatReads } = getCollections();
  const academicTermId = await getActiveTermId();
  const [rooms, directKeys, reads] = await Promise.all([
    listActorRooms(actor),
    chatMessages.distinct("roomKey", { academicTermId, participantIds: actor.id }),
    chatReads.find({ userId: actor.id, academicTermId }).toArray(),
  ]);
  const lastReadByRoom = new Map(reads.map((read) => [read.roomKey, read.lastReadId]));

  const counts = await Promise.all(
    [...rooms.map((room) => room.key), ...directKeys].map(async (roomKey) => {
      const lastReadId = lastReadByRoom.get(roomKey);
      const count = await chatMessages.countDocuments(
        {
          academicTermId,
          roomKey,
          authorId: { $ne: actor.id },
          ...(lastReadId ? { _id: { $gt: lastReadId } } : {}),
        },
        { limit: MAX_UNREAD }
      );
      return [roomKey, count] as const;
    })
  );
  return Object.fromEntries(counts.filter(([, count]) => count > 0));
}

// guarda ate que mensagem o utilizador leu; nunca volta para tras
export async function markRead(
  actor: RequestActor,
  roomKey: string,
  messageId: string
): Promise<void> {
  await requireRoomAccess(actor, roomKey);

  const { chatMessages, chatReads } = getCollections();
  const academicTermId = await getActiveTermId();
  const lastReadId = parseObjectId(messageId);
  const message =
    lastReadId && (await chatMessages.findOne({ _id: lastReadId, academicTermId, roomKey }));
  if (!message) throw notFound("Mensagem não encontrada.");

  await chatReads.updateOne(
    { userId: actor.id, academicTermId, roomKey },
    { $max: { lastReadId: message._id } },
    { upsert: true }
  );
}
