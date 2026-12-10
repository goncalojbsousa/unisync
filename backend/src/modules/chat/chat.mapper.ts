import type { ChatMessageDoc } from "../../db/models";
import type { ChatMessagePayload } from "../../types/socket";

// a mensagem tem o mesmo formato na api rest e no socket.io
export function toChatMessageDto(
  doc: ChatMessageDoc,
  images: Map<string, string>
): ChatMessagePayload {
  return {
    id: doc._id.toHexString(),
    roomKey: doc.roomKey,
    authorId: doc.authorId,
    authorName: doc.authorName,
    authorRole: doc.authorRole,
    authorImage: images.get(doc.authorId) ?? null,
    content: doc.content,
    createdAt: doc.createdAt.toISOString(),
  };
}
