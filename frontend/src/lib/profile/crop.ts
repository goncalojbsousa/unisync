/** Posição da fotografia dentro da moldura de recorte. */
export interface CropPosition {
  /** 1 = a fotografia preenche a moldura; valores maiores aproximam. */
  zoom: number;
  /** Deslocamento do centro da fotografia, em frações do lado da moldura. */
  x: number;
  y: number;
}

export interface ImageSize {
  width: number;
  height: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const INITIAL_CROP: CropPosition = { zoom: MIN_ZOOM, x: 0, y: 0 };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Tamanho da fotografia em relação ao lado da moldura (o lado menor mede `zoom`). */
export function getDisplaySize(image: ImageSize, zoom: number): ImageSize {
  const shortest = Math.min(image.width, image.height);
  return { width: (image.width / shortest) * zoom, height: (image.height / shortest) * zoom };
}

/** Limita o zoom e o deslocamento para a moldura nunca ficar com espaço vazio. */
export function clampCrop(image: ImageSize, crop: CropPosition): CropPosition {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM);
  const display = getDisplaySize(image, zoom);
  const maxX = (display.width - 1) / 2;
  const maxY = (display.height - 1) / 2;
  return { zoom, x: clamp(crop.x, -maxX, maxX), y: clamp(crop.y, -maxY, maxY) };
}

/** Quadrado da fotografia original que está visível na moldura, em píxeis. */
export function getSourceSquare(image: ImageSize, crop: CropPosition) {
  const side = Math.min(image.width, image.height) / crop.zoom;
  return {
    side,
    x: image.width / 2 - (0.5 + crop.x) * side,
    y: image.height / 2 - (0.5 + crop.y) * side,
  };
}
