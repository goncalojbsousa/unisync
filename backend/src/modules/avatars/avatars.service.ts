import { Binary } from "mongodb";
import { getCollections } from "../../db/collections";
import { notFound } from "../../lib/errors";
import { setUserImage } from "../../lib/users";
import { validateAvatar } from "./avatars.validation";

// guarda (ou substitui) a foto e devolve o endereco dela
// o endereco muda em cada envio (?v=), assim o browser pode guardar a imagem em cache
export async function saveAvatar(userId: string, file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  validateAvatar(bytes);

  const updatedAt = new Date();
  await getCollections().avatars.updateOne(
    { _id: userId },
    { $set: { data: new Binary(bytes), updatedAt } },
    { upsert: true }
  );

  const image = `/api/v1/avatars/${userId}?v=${updatedAt.getTime()}`;
  await setUserImage(userId, image);
  return image;
}

export async function removeAvatar(userId: string): Promise<void> {
  await setUserImage(userId, null);
  await getCollections().avatars.deleteOne({ _id: userId });
}

export async function getAvatar(userId: string): Promise<Uint8Array<ArrayBuffer>> {
  const doc = await getCollections().avatars.findOne({ _id: userId });
  if (!doc) throw notFound("Este utilizador não tem fotografia.");
  return new Uint8Array(doc.data.value());
}
