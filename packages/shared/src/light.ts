// Iluminação voxel: luz do céu (0-15) + luz de bloco (0-15), propagada por BFS.
// Recalculada por chunk quando o chunk carrega ou quando um bloco muda.

import { CHUNK_X, CHUNK_Y, CHUNK_Z } from './constants.js';
import { blockDef, isOpaque, lightEmission } from './blocks.js';
import { blockIndex } from './terrain.js';

export interface LightAccess {
  /** Bloco em coordenadas de mundo; B.AIR se fora de chunk carregado. */
  getBlock(wx: number, wy: number, wz: number): number;
  /** Luz do céu já computada num vizinho (para semear na borda); -1 se desconhecida. */
  getSky(wx: number, wy: number, wz: number): number;
  getBlk(wx: number, wy: number, wz: number): number;
}

export interface ChunkLight {
  sky: Uint8Array;   // CHUNK_VOLUME
  blk: Uint8Array;
}

const DIRS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
];

/**
 * Computa sky+block light de um chunk inteiro.
 * `margin` é lido via access para deixar a luz vazar/vizinhar além das bordas.
 */
export function computeChunkLight(access: LightAccess, cx: number, cz: number): ChunkLight {
  const sky = new Uint8Array(CHUNK_X * CHUNK_Y * CHUNK_Z);
  const blk = new Uint8Array(CHUNK_X * CHUNK_Y * CHUNK_Z);
  const baseX = cx * CHUNK_X, baseZ = cz * CHUNK_Z;
  const getB = access.getBlock;

  // Fila BFS: [wx, wy, wz, level]
  const qSky: number[] = [];
  const qBlk: number[] = [];

  // 1) Luz do céu: coluna de cima até o primeiro opaco = 15.
  //    Continua atenuando abaixo do opaco.
  for (let lz = 0; lz < CHUNK_Z; lz++) {
    for (let lx = 0; lx < CHUNK_X; lx++) {
      const wx = baseX + lx, wz = baseZ + lz;
      let level = 15;
      let started = false;
      for (let y = CHUNK_Y - 1; y >= 0; y--) {
        const id = getB(wx, y, wz);
        const i = blockIndex(lx, y, lz);
        if (isOpaque(id)) {
          level = 0;
          started = true;
          continue;
        }
        if (level > 0 || !started) {
          sky[i] = level;
          if (level > 1) qSky.push(wx, y, wz, level);
          if (started) level = Math.max(0, level - 1);
        }
      }
    }
  }

  // 2) Luz de bloco: fontes
  for (let lz = 0; lz < CHUNK_Z; lz++) {
    for (let lx = 0; lx < CHUNK_X; lx++) {
      const wx = baseX + lx, wz = baseZ + lz;
      for (let y = 0; y < CHUNK_Y; y++) {
        const id = getB(wx, y, wz);
        const e = lightEmission(id);
        if (e > 0) {
          const i = blockIndex(lx, y, lz);
          if (e > blk[i]) { blk[i] = e; qBlk.push(wx, y, wz, e); }
        }
      }
    }
  }

  // 3) Semear a partir de vizinhos já iluminados nas bordas (evita costuras)
  for (let lz = 0; lz < CHUNK_Z; lz++) {
    for (let lx = 0; lx < CHUNK_X; lx++) {
      const wx = baseX + lx, wz = baseZ + lz;
      for (let y = 0; y < CHUNK_Y; y += 1) {
        // só amostra a cada 4 em y para baratear; BFS completa o resto
        if (y % 4 !== 0 && y !== CHUNK_Y - 1) continue;
        for (const [dx, dy, dz] of DIRS) {
          const nwx = wx + dx, nwy = y + dy, nwz = wz + dz;
          const nlx = nwx - baseX, nlz = nwz - baseZ;
          if (nlx >= 0 && nlx < CHUNK_X && nlz >= 0 && nlz < CHUNK_Z && nwy >= 0 && nwy < CHUNK_Y) continue;
          const ns = access.getSky(nwx, nwy, nwz);
          const nb = access.getBlk(nwx, nwy, nwz);
          const i = blockIndex(lx, y, lz);
          const id = getB(wx, y, wz);
          if (ns > 1 && !isOpaque(id) && ns - 1 > sky[i]) { sky[i] = ns - 1; qSky.push(wx, y, wz, ns - 1); }
          if (nb > 1 && !isOpaque(id) && nb - 1 > blk[i]) { blk[i] = nb - 1; qBlk.push(wx, y, wz, nb - 1); }
        }
      }
    }
  }

  // 4) Propagação BFS dentro do chunk (não escreve fora)
  const spread = (q: number[], buf: Uint8Array) => {
    let head = 0;
    while (head < q.length) {
      const wx = q[head], wy = q[head + 1], wz = q[head + 2], l = q[head + 3];
      head += 4;
      if (l <= 1) continue;
      for (const [dx, dy, dz] of DIRS) {
        const nwx = wx + dx, nwy = wy + dy, nwz = wz + dz;
        if (nwy < 0 || nwy >= CHUNK_Y) continue;
        const nlx = nwx - baseX, nlz = nwz - baseZ;
        if (nlx < 0 || nlx >= CHUNK_X || nlz < 0 || nlz >= CHUNK_Z) continue;
        const nid = getB(nwx, nwy, nwz);
        if (isOpaque(nid)) continue;
        const ni = blockIndex(nlx, nwy, nlz);
        const nl = l - 1;
        if (nl > buf[ni]) {
          buf[ni] = nl;
          q.push(nwx, nwy, nwz, nl);
        }
      }
    }
  };
  spread(qSky, sky);
  spread(qBlk, blk);
  return { sky, blk };
}

/**
 * Atualização local quando um bloco muda: recompute do chunk inteiro afetado
 * (o cliente chama isso para o chunk e para vizinhos na borda).
 */
export function relightBlock(access: LightAccess, cx: number, cz: number): ChunkLight {
  return computeChunkLight(access, cx, cz);
}
