// Store de chunks no cliente: dados, iluminação, agendamento de remesh.

import {
  CHUNK_X, CHUNK_Y, CHUNK_Z, B, blockDef, isOpaque, isFluid,
  computeChunkLight, blockIndex, BIOMES,
} from '@marcocraft/shared';

export interface ClientChunk {
  cx: number; cz: number;
  blocks: Uint16Array;
  biomes: Uint8Array;
  sky: Uint8Array;
  blk: Uint8Array;
  meshDirty: boolean;
  lightDirty: boolean;
  /** Acabou de chegar: os vizinhos ainda não o viram iluminado. */
  fresh: boolean;
  /** Malhas que leram zero no preenchimento enquanto a luz estava pendente. */
  pendingLightMeshes?: Set<ClientChunk>;
}

export const chunkKey = (cx: number, cz: number): number => (cx + 32768) * 65536 + (cz + 32768);

const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;

/** A luz de `from` entra em `to`, seu vizinho em (dx, dz), por alguma célula da divisa. */
function brightens(from: ClientChunk, to: ClientChunk, dx: number, dz: number): boolean {
  for (let y = 0; y < CHUNK_Y; y++) for (let i = 0; i < 16; i++) {
    const a = blockIndex(dx ? (dx > 0 ? 15 : 0) : i, y, dz ? (dz > 0 ? 15 : 0) : i);
    const b = blockIndex(dx ? (dx > 0 ? 0 : 15) : i, y, dz ? (dz > 0 ? 0 : 15) : i);
    if ((from.sky[a] - 1 > to.sky[b] || from.blk[a] - 1 > to.blk[b]) && !isOpaque(to.blocks[b])) return true;
  }
  return false;
}

export class ClientWorld {
  chunks = new Map<number, ClientChunk>();
  /** fila de remesh (chunk keys) */
  remeshQueue: number[] = [];
  /** chunks aguardando luz inicial */
  relightQueue: number[] = [];

  get(cx: number, cz: number): ClientChunk | undefined { return this.chunks.get(chunkKey(cx, cz)); }

  addChunk(cx: number, cz: number, blocks: Uint16Array, biomes: Uint8Array): ClientChunk {
    const c: ClientChunk = {
      cx, cz, blocks, biomes,
      sky: new Uint8Array(CHUNK_X * CHUNK_Y * CHUNK_Z),
      blk: new Uint8Array(CHUNK_X * CHUNK_Y * CHUNK_Z),
      meshDirty: false, lightDirty: false, fresh: true,
    };
    this.chunks.set(chunkKey(cx, cz), c);
    this.markRelight(cx, cz);
    return c;
  }

  removeChunk(cx: number, cz: number): void {
    if (!this.chunks.delete(chunkKey(cx, cz))) return;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx || dz) this.markRemesh(cx + dx, cz + dz);
      }
    }
  }

  markRelight(cx: number, cz: number): void {
    const k = chunkKey(cx, cz);
    const c = this.chunks.get(k);
    if (!c || c.lightDirty) return;
    c.lightDirty = true;
    this.relightQueue.push(k);
  }

  markRemesh(cx: number, cz: number): void {
    const k = chunkKey(cx, cz);
    const c = this.chunks.get(k);
    if (c && !c.meshDirty) { c.meshDirty = true; this.remeshQueue.push(k); }
  }

  /** Luz de um ponto para o que é desenhado fora da malha, de 0,08 a 1,2. `day`: 0 noite, 1 dia. */
  brightness(x: number, y: number, z: number, day: number): number {
    const wx = Math.floor(x), wy = Math.floor(y), wz = Math.floor(z);
    return Math.min(1.2, 0.08 + this.skyAt(wx, wy, wz) / 15 * day + this.blkAt(wx, wy, wz) / 15 * 0.9);
  }

  getBlock(wx: number, wy: number, wz: number): number {
    if (wy < 0) return B.BEDROCK;
    if (wy >= CHUNK_Y) return B.AIR;
    const c = this.get(Math.floor(wx / 16), Math.floor(wz / 16));
    if (!c) return B.AIR;
    const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
    return c.blocks[blockIndex(lx, wy, lz)];
  }

  setBlock(wx: number, wy: number, wz: number, id: number): void {
    if (wy < 0 || wy >= CHUNK_Y) return;
    const cx = Math.floor(wx / 16), cz = Math.floor(wz / 16);
    const c = this.get(cx, cz);
    if (!c) return;
    const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
    c.blocks[blockIndex(lx, wy, lz)] = id;
    this.markRelight(cx, cz);
    if (lx === 0) this.markRelight(cx - 1, cz);
    if (lx === 15) this.markRelight(cx + 1, cz);
    if (lz === 0) this.markRelight(cx, cz - 1);
    if (lz === 15) this.markRelight(cx, cz + 1);
  }

  skyAt(wx: number, wy: number, wz: number): number {
    const c = this.get(Math.floor(wx / 16), Math.floor(wz / 16));
    if (!c || wy < 0 || wy >= CHUNK_Y) return 0;
    const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
    return c.sky[blockIndex(lx, wy, lz)];
  }
  blkAt(wx: number, wy: number, wz: number): number {
    const c = this.get(Math.floor(wx / 16), Math.floor(wz / 16));
    if (!c || wy < 0 || wy >= CHUNK_Y) return 0;
    const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
    return c.blk[blockIndex(lx, wy, lz)];
  }

  biomeAt(wx: number, wz: number): number {
    const c = this.get(Math.floor(wx / 16), Math.floor(wz / 16));
    if (!c) return 0;
    return c.biomes[(((wz % 16) + 16) % 16) * 16 + (((wx % 16) + 16) % 16)];
  }

  /** Recomputa luz de chunks pendentes (poucos por frame). */
  processRelight(maxPerFrame = 2): void {
    let n = 0;
    while (this.relightQueue.length > 0 && n < maxPerFrame) {
      const k = this.relightQueue.shift()!;
      const c = this.chunks.get(k);
      if (!c || !c.lightDirty) continue;
      const access = {
        getBlock: (x: number, y: number, z: number) => this.getBlock(x, y, z),
        getSky: (x: number, y: number, z: number) => {
          const nc = this.get(Math.floor(x / 16), Math.floor(z / 16));
          if (!nc || y < 0 || y >= CHUNK_Y || nc.lightDirty) return -1;
          return nc.sky[blockIndex(((x % 16) + 16) % 16, y, ((z % 16) + 16) % 16)];
        },
        getBlk: (x: number, y: number, z: number) => {
          const nc = this.get(Math.floor(x / 16), Math.floor(z / 16));
          if (!nc || y < 0 || y >= CHUNK_Y || nc.lightDirty) return -1;
          return nc.blk[blockIndex(((x % 16) + 16) % 16, y, ((z % 16) + 16) % 16)];
        },
      };
      const l = computeChunkLight(access, c.cx, c.cz);
      c.sky = l.sky; c.blk = l.blk; c.lightDirty = false;
      this.markRemesh(c.cx, c.cz);
      for (const sampledBy of c.pendingLightMeshes ?? []) {
        if (this.get(sampledBy.cx, sampledBy.cz) === sampledBy) this.markRemesh(sampledBy.cx, sampledBy.cz);
      }
      c.pendingLightMeshes = undefined;
      if (c.fresh) {
        c.fresh = false;
        for (const [dx, dz] of SIDES) {
          const n = this.get(c.cx + dx, c.cz + dz);
          if (!n || n.lightDirty) continue;
          // A malha dele muda de qualquer modo: a parede da divisa deixa de aparecer.
          if (brightens(c, n, dx, dz)) this.markRelight(n.cx, n.cz); else this.markRemesh(n.cx, n.cz);
        }
      }
      n++;
    }
  }

  /** Monta região padded 18x256x18 para o mesher. */
  buildPadded(cx: number, cz: number): { blocks: Uint16Array; sky: Uint8Array; blk: Uint8Array; biomes: Uint8Array } | null {
    const c = this.get(cx, cz);
    if (!c) return null;
    const blocks = new Uint16Array(18 * CHUNK_Y * 18);
    const sky = new Uint8Array(18 * CHUNK_Y * 18);
    const blk = new Uint8Array(18 * CHUNK_Y * 18);
    const biomes = new Uint8Array(18 * 18);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const nc = this.get(cx + dx, cz + dz);
      if (!nc) continue;
      const { lightDirty } = nc;
      if (lightDirty && nc !== c) (nc.pendingLightMeshes ??= new Set()).add(c);
      // Do vizinho entra só a fileira encostada.
      const x0 = dx < 0 ? 15 : 0, x1 = dx > 0 ? 0 : 15, z0 = dz < 0 ? 15 : 0, z1 = dz > 0 ? 0 : 15;
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        biomes[(z + dz * 16 + 1) * 18 + x + dx * 16 + 1] = nc.biomes[z * 16 + x];
      }
      for (let y = 0; y < CHUNK_Y; y++) for (let z = z0; z <= z1; z++) {
        let src = blockIndex(x0, y, z), dst = (y * 18 + z + dz * 16 + 1) * 18 + x0 + dx * 16 + 1;
        for (let x = x0; x <= x1; x++, src++, dst++) {
          blocks[dst] = nc.blocks[src];
          if (lightDirty) continue;
          sky[dst] = nc.sky[src];
          blk[dst] = nc.blk[src];
        }
      }
    }
    return { blocks, sky, blk, biomes };
  }
}

export const bioColorList = () => BIOMES.map(b => ({ g: b.grassColor, l: b.leafColor, w: b.waterColor }));
