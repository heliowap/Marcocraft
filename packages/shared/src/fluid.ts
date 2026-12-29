// Simulação de fluidos: água e lava com níveis 0-7 (0 = fonte infinita).
// Água + lava = pedra. Roda no servidor; reage a mudanças de bloco.

import { B, isFluid, blockDef } from './blocks.js';
import { SEA_LEVEL } from './constants.js';

const DIRS4: ReadonlyArray<readonly [number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export type GetBlock = (x: number, y: number, z: number) => number;
export type SetBlock = (x: number, y: number, z: number, id: number) => void;

/**
 * Atualiza um fluido numa posição: espalha para lados e para baixo.
 * Retorna lista de posições alteradas para encadear updates (com limite).
 */
export function fluidTick(get: GetBlock, set: SetBlock, x: number, y: number, z: number): Array<[number, number, number]> {
  const changed: Array<[number, number, number]> = [];
  const id = get(x, y, z);
  const fluid = isFluid(id);
  if (!fluid) return changed;
  const level = blockDef(id).fluidLevel ?? 0;
  const isLava = fluid === 'lava';

  // reage com o fluido oposto: água+lava = pedra/pedregulho
  const reactsWith = (tid: number): number => {
    const f = isFluid(tid);
    if (!f || f === fluid) return 0;
    return fluid === 'water' ? B.COBBLE : B.STONE; // lava+água
  };

  // verificar contato com fluido oposto
  for (const [dx, dz] of DIRS4) {
    const n = get(x + dx, y, z + dz);
    const r = reactsWith(n);
    if (r) {
      set(x, y, z, B.COBBLE);
      changed.push([x, y, z]);
      return changed;
    }
  }
  const belowId = get(x, y - 1, z);
  {
    const r = reactsWith(belowId);
    if (r) {
      set(x, y - 1, z, isLava ? B.STONE : B.COBBLE);
      changed.push([x, y - 1, z]);
      return changed;
    }
  }

  const canFlow = (tid: number): boolean => {
    if (tid === B.AIR) return true;
    const d = blockDef(tid);
    return d.replaceable === true && !d.fluid;
  };

  // fonte infinita de água: 2+ fontes vizinhas + suporte sólido ou fonte abaixo -> vira fonte
  if (!isLava && level > 0 && level <= 6) {
    let sources = 0;
    for (const [dx, dz] of DIRS4) if (get(x + dx, y, z + dz) === B.WATER_0) sources++;
    if (sources >= 2 && (blockDef(belowId).solid || belowId === B.WATER_0)) {
      set(x, y, z, B.WATER_0);
      changed.push([x, y, z]);
      return changed;
    }
  }

  // fluxo para baixo tem prioridade (nível zera)
  if (y > 0 && canFlow(belowId)) {
    set(x, y - 1, z, (isLava ? B.LAVA_0 : B.WATER_0) + Math.min(7, level === 0 ? 1 : level));
    changed.push([x, y - 1, z]);
    return changed;
  }

  // fluxo lateral com nível+1
  if (level < 7) {
    const spread = Math.min(7, isLava ? level + 2 : level + 1);
    for (const [dx, dz] of DIRS4) {
      const nx = x + dx, nz = z + dz;
      const nid = get(nx, y, nz);
      const target = (isLava ? B.LAVA_0 : B.WATER_0) + spread;
      const nf = isFluid(nid);
      if (nf === fluid && (blockDef(nid).fluidLevel ?? 0) <= spread) continue;
      if (nf && nf !== fluid) continue;
      if (canFlow(nid) || (nf === fluid && (blockDef(nid).fluidLevel ?? 0) > spread)) {
        set(nx, y, nz, target);
        changed.push([nx, y, nz]);
      }
    }
  }

  // decaimento: se não tem suporte (fonte ao lado/acima/abaixo conectado), secar
  if (level > 0) {
    let supported = false;
    const above = get(x, y + 1, z);
    const af = isFluid(above);
    if (af === fluid) supported = true;
    for (const [dx, dz] of DIRS4) {
      const n = get(x + dx, y, z + dz);
      if (isFluid(n) === fluid && (blockDef(n).fluidLevel ?? 0) < level) supported = true;
    }
    if (!supported) {
      set(x, y, z, B.AIR);
      changed.push([x, y, z]);
    }
  }
  return changed;
}

/** Processa uma fila de posições de fluido com limite de updates por tick. */
export function fluidUpdateQueue(get: GetBlock, set: SetBlock, queue: Array<[number, number, number]>, maxUpdates: number): void {
  const seen = new Set<number>();
  let n = 0;
  const key = (x: number, y: number, z: number) => (y << 24) ^ ((x & 0xffff) << 8) ^ (z & 0xffff);
  while (queue.length > 0 && n < maxUpdates) {
    const [x, y, z] = queue.shift()!;
    const k = key(x, y, z);
    if (seen.has(k)) continue;
    seen.add(k);
    n++;
    const changed = fluidTick(get, set, x, y, z);
    for (const c of changed) queue.push(c);
  }
}
