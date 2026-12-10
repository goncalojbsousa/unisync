import type { ObjectId } from "mongodb";
import type { UserRole } from "./academic.model";

// sala de conversa: de uma turma (curso, ano e turma), de uma uc ou entre duas pessoas
export type ChatRoomKind = "class" | "unit" | "direct";

// mensagem enviada numa sala de conversa
export interface ChatMessageDoc {
  _id: ObjectId;
  /** semestre da conversa, cada semestre comeca com as salas vazias */
  academicTermId: ObjectId;
  /** chave da sala, ver chat.rooms.ts e chat.direct.ts */
  roomKey: string;
  /** so nas conversas individuais: ids dos dois participantes */
  participantIds?: string[];
  authorId: string;
  /** nome e papel do autor no momento do envio */
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: Date;
}

// ate que mensagem um utilizador ja leu numa sala
export interface ChatReadDoc {
  _id: ObjectId;
  userId: string;
  academicTermId: ObjectId;
  roomKey: string;
  lastReadId: ObjectId;
}
