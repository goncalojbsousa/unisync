import { badRequest } from "../../lib/errors";

export const MAX_AVATAR_BYTES = 512 * 1024;
export const MAX_AVATAR_SIDE = 1024;

// le a largura e a altura do cabecalho de um jpeg, ou null se nao for um jpeg valido
// um jpeg e uma lista de blocos: 0xff, tipo, tamanho (2 bytes) e dados
// as dimensoes estao no bloco sof (tipos c0 a cf, menos c4, c8 e cc)
export function readJpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null;

  let offset = 2;
  while (offset + 9 <= view.byteLength) {
    if (view.getUint8(offset) !== 0xff) return null;
    const type = view.getUint8(offset + 1);
    if (type >= 0xc0 && type <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(type)) {
      return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) };
    }
    offset += 2 + view.getUint16(offset + 2);
  }
  return null;
}

// o frontend envia sempre um jpeg quadrado, mas a api nao pode confiar nisso
export function validateAvatar(bytes: Uint8Array): void {
  if (bytes.byteLength > MAX_AVATAR_BYTES) {
    throw badRequest("AVATAR_TOO_LARGE", "A fotografia é demasiado grande.");
  }
  const size = readJpegSize(bytes);
  if (!size) {
    throw badRequest("INVALID_AVATAR", "O ficheiro não é uma fotografia JPEG válida.");
  }
  if (size.width === 0 || size.width !== size.height || size.width > MAX_AVATAR_SIDE) {
    throw badRequest(
      "INVALID_AVATAR_SIZE",
      `A fotografia tem de ser quadrada e ter no máximo ${MAX_AVATAR_SIDE} px de lado.`
    );
  }
}
