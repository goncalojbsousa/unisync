<script lang="ts">
  import {
    type CropPosition,
    clampCrop,
    getDisplaySize,
    MAX_ZOOM,
    MIN_ZOOM,
  } from "$lib/profile/crop";

  interface Props {
    photo: HTMLImageElement;
    crop: CropPosition;
  }

  let { photo, crop = $bindable() }: Props = $props();

  const KEY_STEP = 0.04;
  const KEY_MOVES: Record<string, [number, number]> = {
    ArrowLeft: [-KEY_STEP, 0],
    ArrowRight: [KEY_STEP, 0],
    ArrowUp: [0, -KEY_STEP],
    ArrowDown: [0, KEY_STEP],
  };

  let frame = $state<HTMLDivElement | null>(null);
  let isDragging = $state(false);
  let lastPoint = { x: 0, y: 0 };

  const size = $derived({ width: photo.naturalWidth, height: photo.naturalHeight });
  const display = $derived(getDisplaySize(size, crop.zoom));

  function move(dx: number, dy: number) {
    crop = clampCrop(size, { ...crop, x: crop.x + dx, y: crop.y + dy });
  }

  function setZoom(zoom: number) {
    // Mantém no centro da moldura o mesmo ponto da fotografia
    const ratio = zoom / crop.zoom;
    crop = clampCrop(size, { zoom, x: crop.x * ratio, y: crop.y * ratio });
  }

  function handlePointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    frame?.setPointerCapture(event.pointerId);
    lastPoint = { x: event.clientX, y: event.clientY };
    isDragging = true;
  }

  function handlePointerMove(event: PointerEvent) {
    if (!isDragging || !event.isPrimary || !frame) return;
    const side = frame.clientWidth;
    move((event.clientX - lastPoint.x) / side, (event.clientY - lastPoint.y) / side);
    lastPoint = { x: event.clientX, y: event.clientY };
  }

  function handleKeydown(event: KeyboardEvent) {
    const step = KEY_MOVES[event.key];
    if (!step) return;
    event.preventDefault();
    move(...step);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<!-- biome-ignore lint/a11y/noNoninteractiveElementInteractions: a moldura move-se com o rato e com as setas -->
<!-- biome-ignore lint/a11y/useSemanticElements: a moldura move-se com o rato e com as setas -->
<div
  class="frame"
  class:dragging={isDragging}
  bind:this={frame}
  role="group"
  tabindex={0}
  aria-label="Recorte da fotografia. Usa as setas para a mover."
  onpointerdown={handlePointerDown}
  onpointermove={handlePointerMove}
  onlostpointercapture={() => {
    isDragging = false;
  }}
  onkeydown={handleKeydown}
>
  <img
    src={photo.src}
    alt=""
    draggable="false"
    style:width={`${display.width * 100}%`}
    style:height={`${display.height * 100}%`}
    style:left={`${(0.5 + crop.x - display.width / 2) * 100}%`}
    style:top={`${(0.5 + crop.y - display.height / 2) * 100}%`}
  >
  <span class="guide" aria-hidden="true"></span>
</div>

<label class="zoom">
  <span>Zoom</span>
  <input
    type="range"
    min={MIN_ZOOM}
    max={MAX_ZOOM}
    step="0.01"
    value={crop.zoom}
    oninput={(event) => setZoom(event.currentTarget.valueAsNumber)}
  >
</label>

<style>
  .frame {
    position: relative;
    width: min(100%, 18rem);
    aspect-ratio: 1;
    margin: 0 auto;
    overflow: hidden;
    border-radius: var(--radius-lg);
    background-color: var(--color-surface-muted);
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .frame.dragging {
    cursor: grabbing;
  }

  .frame:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  img {
    position: absolute;
    max-width: none;
    pointer-events: none;
  }

  /* Zona visível onde o avatar é redondo (turma, conversas) */
  .guide {
    position: absolute;
    inset: 0;
    border-radius: var(--radius-pill);
    box-shadow: 0 0 0 999px var(--color-backdrop);
    pointer-events: none;
  }

  .zoom {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: min(100%, 18rem);
    margin: var(--space-4) auto 0;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .zoom input {
    flex: 1;
    min-width: 0;
    accent-color: var(--color-primary);
  }
</style>
