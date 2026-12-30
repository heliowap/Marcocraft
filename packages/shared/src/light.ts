// Iluminação voxel: luz do céu (0-15) + luz de bloco (0-15), propagada por BFS.
// Recalculada por chunk quando o chunk carrega ou quando um bloco muda.

import { CHUNK_VOLUME, CHUNK_X, CHUNK_Y, CHUNK_Z } from './constants.js';
import { BLOCKS } from './blocks.js';

export interface ChunkLight {
  sky: Uint8Array;   // CHUNK_VOLUME
  blk: Uint8Array;
}

/** Luz já calculada dos vizinhos, nesta ordem: oeste, leste, norte e sul. Sem luz conhecida, `undefined`. */
export type SideLights = ReadonlyArray<ChunkLight | undefined>;

const OPAQUE = Uint8Array.from(BLOCKS, b => b?.opaque ? 1 : 0);
const EMISSION = Uint8Array.from(BLOCKS, b => b?.light ?? 0);
const LAYER = CHUNK_X * CHUNK_Z;

/** Luz de um chunk inteiro. A dos vizinhos entra pelas divisas. */
export function computeChunkLight(blocks: Uint16Array, sides: SideLights = []): ChunkLight {
  const sky = new Uint8Array(CHUNK_VOLUME), blk = new Uint8Array(CHUNK_VOLUME);
  const skyQueue: number[] = [], blkQueue: number[] = [];

  // Acima do bloco mais alto é tudo céu aberto.
  let end = CHUNK_VOLUME;
  while (end > 0 && blocks[end - 1] === 0) end--;
  end = Math.ceil(end / LAYER) * LAYER;
  sky.fill(15, end);

  // Céu direto: cada coluna até o primeiro opaco, cuja camada fica em `roof`.
  const roof = new Int16Array(LAYER).fill(-1);
  for (let col = 0; col < LAYER; col++) {
    let i = end - LAYER + col;
    for (; i >= 0 && !OPAQUE[blocks[i]]; i -= LAYER) sky[i] = 15;
    if (i >= 0) roof[col] = (i - col) / LAYER;
  }
  // Só espalha a partir das células que têm uma coluna mais alta ao lado.
  for (let col = 0; col < LAYER; col++) {
    const x = col % CHUNK_X;
    const highest = Math.max(
      x > 0 ? roof[col - 1] : -1, x < CHUNK_X - 1 ? roof[col + 1] : -1,
      col >= CHUNK_X ? roof[col - CHUNK_X] : -1, col < LAYER - CHUNK_X ? roof[col + CHUNK_X] : -1);
    for (let y = roof[col] + 1; y < highest; y++) skyQueue.push(y * LAYER + col);
  }

  for (let i = 0; i < end; i++) {
    const light = EMISSION[blocks[i]];
    if (light) { blk[i] = light; blkQueue.push(i); }
  }

  const enter = (to: Uint8Array, queue: number[], i: number, light: number) => {
    if (light > to[i] && !OPAQUE[blocks[i]]) { to[i] = light; queue.push(i); }
  };
  for (let side = 0; side < 4; side++) {
    const from = sides[side];
    if (!from) continue;
    // Primeira célula da divisa aqui e no vizinho, e o passo ao longo dela.
    const [here, there, step] = [[0, CHUNK_X - 1, CHUNK_X], [CHUNK_X - 1, 0, CHUNK_X], [0, LAYER - CHUNK_X, 1], [LAYER - CHUNK_X, 0, 1]][side];
    for (let y = 0; y < CHUNK_Y; y++) for (let n = 0, at = y * LAYER; n < 16; n++, at += step) {
      enter(sky, skyQueue, at + here, from.sky[at + there] - 1);
      enter(blk, blkQueue, at + here, from.blk[at + there] - 1);
    }
  }

  spread(blocks, sky, skyQueue);
  spread(blocks, blk, blkQueue);
  return { sky, blk };
}

/** Propaga dentro do chunk, perdendo um nível por bloco. */
function spread(blocks: Uint16Array, light: Uint8Array, queue: number[]): void {
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head], next = light[i] - 1;
    if (next < 1) continue;
    const reach = (n: number) => {
      if (light[n] < next && !OPAQUE[blocks[n]]) { light[n] = next; queue.push(n); }
    };
    const col = i % LAYER, x = col % CHUNK_X;
    if (x < CHUNK_X - 1) reach(i + 1);
    if (x > 0) reach(i - 1);
    if (col < LAYER - CHUNK_X) reach(i + CHUNK_X);
    if (col >= CHUNK_X) reach(i - CHUNK_X);
    if (i < CHUNK_VOLUME - LAYER) reach(i + LAYER);
    if (i >= LAYER) reach(i - LAYER);
  }
}
