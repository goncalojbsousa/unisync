import { apiRequest } from "$lib/api/client";
import { type CropPosition, getSourceSquare } from "$lib/profile/crop";

export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_FILE_MB = 10;
/** Lado mínimo da fotografia original, para não ficar desfocada. */
const MIN_SIDE_PX = 128;
/** Lado da fotografia guardada, em píxeis. */
const OUTPUT_SIDE_PX = 320;
const OUTPUT_QUALITY = 0.86;

/** Valida o ficheiro escolhido e abre-o como imagem. Lança um erro com a mensagem a mostrar. */
export async function openPhoto(file: File): Promise<HTMLImageElement> {
  if (!AVATAR_ACCEPT.split(",").includes(file.type)) {
    throw new Error("Escolhe uma fotografia em JPG, PNG ou WebP.");
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    throw new Error(`A fotografia não pode ter mais de ${MAX_FILE_MB} MB.`);
  }

  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
  } catch {
    closePhoto(image);
    throw new Error("Não foi possível abrir esta fotografia. Experimenta outro ficheiro.");
  }
  if (Math.min(image.naturalWidth, image.naturalHeight) < MIN_SIDE_PX) {
    closePhoto(image);
    throw new Error(`A fotografia tem de ter pelo menos ${MIN_SIDE_PX} × ${MIN_SIDE_PX} píxeis.`);
  }
  return image;
}

/** Liberta a memória usada pela fotografia aberta. */
export function closePhoto(image: HTMLImageElement): void {
  URL.revokeObjectURL(image.src);
}

/** Desenha só a parte visível na moldura. O novo JPEG não leva os metadados (ex.: localização). */
async function cropPhoto(image: HTMLImageElement, crop: CropPosition): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIDE_PX;
  canvas.height = OUTPUT_SIDE_PX;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("O browser não conseguiu preparar a fotografia.");

  // O JPEG não tem transparência: sem fundo, um PNG transparente ficava preto
  context.fillStyle = "white";
  context.fillRect(0, 0, OUTPUT_SIDE_PX, OUTPUT_SIDE_PX);
  context.imageSmoothingQuality = "high";

  const source = getSourceSquare({ width: image.naturalWidth, height: image.naturalHeight }, crop);
  context.drawImage(
    image,
    source.x,
    source.y,
    source.side,
    source.side,
    0,
    0,
    OUTPUT_SIDE_PX,
    OUTPUT_SIDE_PX
  );

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", OUTPUT_QUALITY);
  });
  if (!blob) throw new Error("O browser não conseguiu preparar a fotografia.");
  return blob;
}

export async function uploadAvatar(image: HTMLImageElement, crop: CropPosition): Promise<void> {
  const body = new FormData();
  body.append("file", await cropPhoto(image, crop), "avatar.jpg");
  await apiRequest("/me/avatar", { method: "PUT", body });
}

export async function deleteAvatar(): Promise<void> {
  await apiRequest("/me/avatar", { method: "DELETE" });
}
