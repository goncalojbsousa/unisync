import type { Binary } from "mongodb";

// foto de perfil de um utilizador (uma por conta)
// a imagem ja vem recortada e comprimida, por isso cabe no proprio documento
export interface AvatarDoc {
  /** id do utilizador do better auth */
  _id: string;
  data: Binary;
  updatedAt: Date;
}
