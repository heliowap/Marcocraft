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
  /** Malhas que leram zero no preenchimento enquanto a luz estava pendente. */
  pendingLightMeshes?: Set<ClientChunk>;
}

export const chunkKey = (cx: number, cz: number): number => (cx + 32768) * 65536 + (cz + 32768);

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
      meshDirty: false, lightDirty: false,
    };
    this.chunks.set(chunkKey(cx, cz), c);
    this.markRelight(cx, cz);
    this.markRelight(cx - 1, cz); this.markRelight(cx + 1, cz);
    this.markRelight(cx, cz - 1); this.markRelight(cx, cz + 1);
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
    for (let lz = -1; lz <= 16; lz++) {
      for (let lx = -1; lx <= 16; lx++) {
        const nc = this.get(cx + Math.floor(lx / 16), cz + Math.floor(lz / 16));
        const lx16 = ((lx % 16) + 16) % 16, lz16 = ((lz % 16) + 16) % 16;
        biomes[(lz + 1) * 18 + (lx + 1)] = nc ? nc.biomes[lz16 * 16 + lx16] : 0;
        if (!nc) continue;
        const lightDirty = nc.lightDirty;
        if (lightDirty && nc !== c) (nc.pendingLightMeshes ??= new Set()).add(c);
        for (let y = 0; y < CHUNK_Y; y++) {
          const src = blockIndex(lx16, y, lz16);
          const dst = ((y) * 18 + (lz + 1)) * 18 + (lx + 1);
          blocks[dst] = nc.blocks[src];
          sky[dst] = lightDirty ? 0 : nc.sky[src];
          blk[dst] = lightDirty ? 0 : nc.blk[src];
        }
      }
    }
    return { blocks, sky, blk, biomes };
  }
}

export const bioColorList = () => BIOMES.map(b => ({ g: b.grassColor, l: b.leafColor, w: b.waterColor }));
