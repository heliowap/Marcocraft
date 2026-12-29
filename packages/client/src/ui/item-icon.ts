// Ícone de item nos slots: blocos em perspectiva, o resto plano.
// Ângulo e tamanho do bloco no slot: medidos em Crafting_Recipe_Book_(inventory).png (≈14 de largura em 16).

import { blockDef, itemDef, itemTile } from '@marcocraft/shared';
import { IN_MEMORY, tileCanvas, tileUrl } from '../atlas.js';

/** Pixels de desenho por px do ícone de 16. */
const DETAIL = 6;
const SIZE = 16 * DETAIL;
const HALF = 7.07 * DETAIL, DROP = HALF / 2, EDGE = 8.66 * DETAIL;
const TOP = (SIZE - 2 * DROP - EDGE) / 2;
/** Luz de cada face, sem fonte. */
const SHADE = { left: 0.2, right: 0.4 };

const urls = new Map<number, string>();

/** Oitavos ocupados pelo bloco (`BlockShape.mask`): todos no cubo, parte deles em laje e escada. */
function cells(mask: number): [x: number, y: number, z: number][] {
  const list: [number, number, number][] = [];
  // Do fundo para a frente: quem vê está em +x, +y, +z.
  for (const y of [0, 1]) for (const z of [0, 1]) for (const x of [0, 1]) if (mask & 1 << (x | z << 1 | y << 2)) list.push([x, y, z]);
  return list;
}

function drawBlock(tiles: readonly number[], mask: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d', IN_MEMORY)!;
  ctx.imageSmoothingEnabled = false;
  const top = tileCanvas(tiles[0]), side = tileCanvas(tiles[1] ?? tiles[0]);
  const at = (x: number, y: number, z: number) => [SIZE / 2 + (x - z) * HALF, TOP + (x + z) * DROP + (1 - y) * EDGE] as const;
  /** Desenha um quarto da textura (`u`, `v` em metades) no paralelogramo que começa em `from`. */
  const face = (image: HTMLCanvasElement, u: number, v: number, from: readonly [number, number], right: readonly [number, number], down: readonly [number, number], shade: number) => {
    ctx.setTransform((right[0] - from[0]) / 8, (right[1] - from[1]) / 8, (down[0] - from[0]) / 8, (down[1] - from[1]) / 8, from[0], from[1]);
    ctx.drawImage(image, u * 8, v * 8, 8, 8, 0, 0, 8, 8);
    if (!shade) return;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(0,0,0,${shade})`;
    ctx.fillRect(0, 0, 8, 8);
    ctx.globalCompositeOperation = 'source-over';
  };
  for (const [cx, cy, cz] of cells(mask)) {
    const x = cx / 2, y = cy / 2, z = cz / 2, X = x + 0.5, Y = y + 0.5, Z = z + 0.5;
    face(top, cx, cz, at(x, Y, z), at(X, Y, z), at(x, Y, Z), 0);
    face(side, cx, 1 - cy, at(x, Y, Z), at(X, Y, Z), at(x, y, Z), SHADE.left);
    face(side, 1 - cz, 1 - cy, at(X, Y, Z), at(X, Y, z), at(X, y, Z), SHADE.right);
  }
  return canvas.toDataURL();
}

export function itemIcon(id: number): HTMLImageElement {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  const block = itemDef(id)?.kind === 'block' ? blockDef(itemDef(id)!.blockId!) : undefined;
  if (block && !block.fluid && (block.shape || block.render === 'cube' || block.render === 'cutout' || block.render === 'translucent')) {
    let url = urls.get(id);
    if (!url) urls.set(id, url = drawBlock(block.tiles, block.shape?.mask ?? 0xff));
    img.src = url;
    img.className = 'block-icon';
  } else img.src = tileUrl(itemTile(id));
  return img;
}
