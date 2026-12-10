import { ObjectId } from "mongodb";
import { directRoomKey } from "../../modules/chat/chat.direct";
import { classRoomKey, unitRoomKey } from "../../modules/chat/chat.rooms";
import { getCollections } from "../collections";
import type { ChatMessageDoc, CourseUnitDoc } from "../models";
import { SAMPLE_CHAT_ROOMS, type SeedChatRoom, TEST_ACCOUNTS } from "./fixtures.data";

// Chave da sala de uma conversa de exemplo (null se faltar a UC ou um dos participantes)
function getSeedRoomKey(
  room: SeedChatRoom,
  participantIds: string[],
  unitByAcronym: Map<string, CourseUnitDoc>
): string | null {
  if (room.participants) {
    const [first, second] = participantIds;
    return first && second ? directRoomKey(first, second) : null;
  }
  // A sala da turma usa o curso e o ano de uma UC do 1.º ano
  const unit = unitByAcronym.get(room.unit ?? "AED");
  if (!unit) return null;
  return room.unit
    ? unitRoomKey(unit._id)
    : classRoomKey(unit.courseId, unit.curricularYear, "Turma A");
}

// Cria as conversas de exemplo (ignora as salas que já têm mensagens)
export async function seedChat(
  termId: ObjectId,
  unitByAcronym: Map<string, CourseUnitDoc>,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const { chatMessages } = getCollections();
  let insertedTotal = 0;

  for (const room of SAMPLE_CHAT_ROOMS) {
    const participantIds = (room.participants ?? []).flatMap(
      (email) => userIdByEmail.get(email) ?? []
    );
    const roomKey = getSeedRoomKey(room, participantIds, unitByAcronym);
    if (!roomKey) continue;

    const existing = await chatMessages.countDocuments({ academicTermId: termId, roomKey });
    if (existing > 0) continue;

    const docs = room.messages.flatMap((message): ChatMessageDoc[] => {
      const authorId = userIdByEmail.get(message.email);
      const account = TEST_ACCOUNTS.find((item) => item.email === message.email);
      if (!authorId || !account) return [];
      return [
        {
          _id: new ObjectId(),
          academicTermId: termId,
          roomKey,
          ...(room.participants ? { participantIds } : {}),
          authorId,
          authorName: account.name,
          authorRole: account.role,
          content: message.content,
          createdAt: new Date(now.getTime() - message.minutesAgo * 60_000),
        },
      ];
    });
    if (docs.length === 0) continue;

    await chatMessages.insertMany(docs);
    insertedTotal += docs.length;
  }

  if (insertedTotal > 0) {
    console.log(`[seed] ${insertedTotal} mensagens de exemplo criadas.`);
  }
}
