// Normalização de caixas voxel compartilhada pelo gerador procedural (model.ts)
// e pelo compilador de arte autoral (art.ts): o conteúdo é reescalado para
// preencher exatamente o porte declarado (width × height), com o mínimo de y
// no chão e o conteúdo centrado em x e z.

import type { ModelBox } from './types.js';

export const round = (v: number): number => Math.round(v * 10000) / 10000;

export function normalizeBoxes(boxes: ModelBox[], width: number, height: number): ModelBox[] {
  if (!boxes.length) return boxes;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const b of boxes) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
    minZ = Math.min(minZ, b.z - b.d / 2); maxZ = Math.max(maxZ, b.z + b.d / 2);
  }
  const bw = Math.max(1e-4, maxX - minX), bh = Math.max(1e-4, maxY - minY), bd = Math.max(1e-4, maxZ - minZ);
  const sx = width / bw, sy = height / bh, sz = (sx + sy) / 2;
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  return boxes.map(b => ({
    x: round((b.x - cx) * sx),
    y: round((b.y - minY) * sy),
    z: round((b.z - cz) * sz),
    w: Math.max(0.005, round(b.w * sx)),
    h: Math.max(0.005, round(b.h * sy)),
    d: Math.max(0.005, round(b.d * sz)),
    color: b.color,
    part: b.part,
    ...(b.floating ? { floating: true } : {}),
  }));
}
