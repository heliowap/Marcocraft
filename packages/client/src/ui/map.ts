import { blockDef } from '@marcocraft/shared';

const SIZE = 256;
/** Ar e fluidos: o mapa mostra o que está embaixo deles. */
const SEE_THROUGH = new Set([0, 37, 38, 39, 40, 41, 42, 43, 44, 45]);

interface MapWorld { getBlock(x: number, y: number, z: number): number }

/** Mapa dos arredores (M). É uma foto do instante em que abre; o jogador continua no controle. */
export function createMap(world: MapWorld): { readonly isOpen: boolean; toggle(x: number, z: number): void; close(): void } {
  const canvas = document.createElement('canvas');
  canvas.id = 'mapview';
  canvas.width = canvas.height = SIZE;
  canvas.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;border:3px solid #444;image-rendering:pixelated;width:512px;height:512px;';

  function draw(centerX: number, centerZ: number): void {
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(SIZE, SIZE);
    for (let row = 0; row < SIZE; row++) {
      for (let col = 0; col < SIZE; col++) {
        const x = Math.floor(centerX) + col - SIZE / 2, z = Math.floor(centerZ) + row - SIZE / 2;
        let y = 200;
        while (y > 40 && SEE_THROUGH.has(world.getBlock(x, y, z))) y--;
        const hash = ((blockDef(world.getBlock(x, y, z))?.tiles?.[0] ?? 0) * 2654435761) >>> 0;
        const shade = Math.max(0.4, Math.min(1, y / 80));
        img.data.set([(hash >> 16 & 255) * shade, (hash >> 8 & 255) * shade, (hash & 255) * shade, 255], (row * SIZE + col) * 4);
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.fillStyle = '#f00';
    ctx.fillRect(126, 126, 4, 4);
  }

  return {
    get isOpen() { return canvas.isConnected; },
    toggle(x, z) {
      if (canvas.isConnected) { canvas.remove(); return; }
      draw(x, z);
      document.body.append(canvas);
    },
    close() { canvas.remove(); },
  };
}
