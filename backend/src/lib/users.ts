import { ObjectId } from "mongodb";
import { getDb } from "../db/mongo";

// dados basicos de um utilizador do better auth
export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  /** endereco da foto de perfil, ou null se nao tiver */
  image: string | null;
}

// resultado da pesquisa de utilizadores
export interface UserSearchResult extends UserSummary {
  studentNumber: string | null;
}

export interface RawUserDoc {
  _id?: ObjectId | string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  image?: string | null;
  studentNumber?: string | null;
}

export function getUserId(doc: Pick<RawUserDoc, "_id" | "id">): string {
  if (typeof doc.id === "string" && doc.id) return doc.id;
  if (doc._id instanceof ObjectId) return doc._id.toHexString();
  if (typeof doc._id === "string") return doc._id;
  return "";
}

// procura pelos dois formatos de id que o better auth pode usar
export function userIdFilter(ids: string[]) {
  const objectIds = ids.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
  return { $or: [{ id: { $in: ids } }, { _id: { $in: objectIds } }] };
}

export function toUserSummary(doc: RawUserDoc): UserSummary {
  return {
    id: getUserId(doc),
    name: doc.name?.trim() || "Estudante",
    email: doc.email ?? "",
    role: doc.role ?? "student",
    image: doc.image ?? null,
  };
}

// carrega varios utilizadores de uma vez (os que nao existirem sao ignorados)
export async function findUsersByIds(ids: string[]): Promise<UserSummary[]> {
  if (ids.length === 0) return [];

  const docs = (await getDb()
    .collection("user")
    .find(userIdFilter(ids), { projection: { id: 1, name: 1, email: 1, role: 1, image: 1 } })
    .toArray()) as RawUserDoc[];

  return docs.map(toUserSummary);
}

// letras com acento equivalentes, para "ines" encontrar "Inês"
const ACCENT_VARIANTS: Record<string, string> = {
  a: "[aáàâãäAÁÀÂÃÄ]",
  e: "[eéèêëEÉÈÊË]",
  i: "[iíìîïIÍÌÎÏ]",
  o: "[oóòôõöOÓÒÔÕÖ]",
  u: "[uúùûüUÚÙÛÜ]",
  c: "[cçCÇ]",
  n: "[nñNÑ]",
};

// converte o texto escrito num padrao que ignora acentos e trata os simbolos como texto normal
function toSearchPattern(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[aeioucn]/g, (letter) => ACCENT_VARIANTS[letter] ?? letter);
}

// pesquisa por nome (todas as palavras, por qualquer ordem) ou pelo inicio do numero de aluno
// sem texto devolve os primeiros por ordem alfabetica
export async function searchUsers(
  query: string,
  excludeUserId: string,
  limit: number
): Promise<UserSearchResult[]> {
  const words = query.trim().split(/\s+/).filter(Boolean).map(toSearchPattern);
  const matches =
    words.length === 0
      ? {}
      : {
          $or: [
            { $and: words.map((word) => ({ name: { $regex: word, $options: "i" } })) },
            { studentNumber: { $regex: `^${words.join("")}`, $options: "i" } },
          ],
        };

  const docs = (await getDb()
    .collection("user")
    .find(
      { $and: [matches, { $nor: [userIdFilter([excludeUserId])] }, { banned: { $ne: true } }] },
      { projection: { id: 1, name: 1, email: 1, role: 1, image: 1, studentNumber: 1 } }
    )
    .collation({ locale: "pt", strength: 1 })
    .sort({ name: 1, _id: 1 })
    .limit(limit)
    .toArray()) as RawUserDoc[];

  return docs.map((doc) => ({ ...toUserSummary(doc), studentNumber: doc.studentNumber ?? null }));
}

// fotos atuais de varios utilizadores (id -> endereco), so de quem tem foto
export async function findUserImages(ids: string[]): Promise<Map<string, string>> {
  const users = await findUsersByIds([...new Set(ids)]);
  return new Map(users.flatMap((user) => (user.image ? [[user.id, user.image]] : [])));
}

// muda a foto diretamente na colecao, porque o updateUser do better auth nao a deixa alterar
export async function setUserImage(userId: string, image: string | null): Promise<void> {
  await getDb()
    .collection("user")
    .updateOne(userIdFilter([userId]), { $set: { image, updatedAt: new Date() } });
}
