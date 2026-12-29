// Desenhos próprios das partículas de combate e das rachaduras, em tiles livres do atlas.

import { COLS, TILE } from './atlas-layout.js';
import { mulberry } from '@marcocraft/shared';

const FIRST = 4000;
export const CRACK_STAGES = 10;
export const SWEEP_FRAMES = 6;
export const EFFECT_TILE = { critical: FIRST, heart: FIRST + 1, sweep: FIRST + 2, crack: FIRST + 2 + SWEEP_FRAMES } as const;

const SPARK = ['...#....', '...#....', '.#.#.#..', '..###...', '#######.', '..###...', '.#.#.#..', '...#....'];
const HEART = ['........', '.##.##..', '#######.', '#######.', '.#####..', '..###...', '...#....', '........'];

/** Pixels da rachadura na ordem em que aparecem: cada estágio mostra os anteriores e mais alguns. */
function crackPixels(): [number, number][] {
  const random = mulberry(9176);
  const pixels: [number, number][] = [];
  const seen = new Set<number>();
  const branches = Array.from({ length: 9 }, (_, i) => ({
    x: 7.5 + (random() - 0.5) * 3, y: 7.5 + (random() - 0.5) * 3, angle: (i / 9) * Math.PI * 2 + random() * 0.5,
  }));
  for (let round = 0; round < 26; round++) {
    for (const branch of branches.slice(0, 3 + Math.floor(round / 3))) {
      branch.angle += (random() - 0.5) * 1.3;
      branch.x += Math.cos(branch.angle) * 0.8;
      branch.y += Math.sin(branch.angle) * 0.8;
      const x = Math.floor(branch.x), y = Math.floor(branch.y);
      if (x < 0 || y < 0 || x >= TILE || y >= TILE) {
        // Um ramo que chega à borda recomeça de um ponto já rachado.
        const [nx, ny] = pixels[Math.floor(random() * pixels.length)];
        Object.assign(branch, { x: nx + 0.5, y: ny + 0.5, angle: random() * Math.PI * 2 });
      } else if (!seen.has(y * TILE + x)) {
        seen.add(y * TILE + x);
        pixels.push([x, y]);
      }
    }
  }
  return pixels;
}

/** Chame uma vez, antes de criar a textura do atlas. */
export function paintEffects(ctx: CanvasRenderingContext2D): void {
  const at = (tile: number) => {
    const x = (tile % COLS) * TILE, y = Math.floor(tile / COLS) * TILE;
    ctx.clearRect(x, y, TILE, TILE);
    return (px: number, py: number, w = 1) => ctx.fillRect(x + px, y + py, w, w);
  };
  for (const [tile, rows] of [[EFFECT_TILE.critical, SPARK], [EFFECT_TILE.heart, HEART]] as const) {
    const dot = at(tile);
    ctx.fillStyle = '#fff';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') dot(x * 2, y * 2, 2); }));
  }
  for (let frame = 0; frame < SWEEP_FRAMES; frame++) {
    const dot = at(EFFECT_TILE.sweep + frame);
    ctx.fillStyle = '#fff';
    // O arco corre da esquerda para a direita e afina no fim.
    const head = (frame + 1.5) / SWEEP_FRAMES * 1.25, tail = head - 0.62;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const radius = Math.hypot(x - 7.5, (y - 12) * 1.5);
      const along = Math.atan2(12 - y, x - 7.5);
      const t = 1 - along / Math.PI;
      const width = 2.4 * Math.sin(Math.max(0, Math.min(1, (t - tail) / (head - tail))) * Math.PI);
      if (y <= 12 && radius <= 8 && radius >= 8 - width) dot(x, y);
    }
  }
  const pixels = crackPixels();
  for (let stage = 0; stage < CRACK_STAGES; stage++) {
    const dot = at(EFFECT_TILE.crack + stage);
    ctx.fillStyle = 'rgba(12,10,10,0.62)';
    for (const [x, y] of pixels.slice(0, Math.ceil(pixels.length * (stage + 1) / CRACK_STAGES))) dot(x, y);
  }
}
