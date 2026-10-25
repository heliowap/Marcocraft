// Gerenciador de chunks do servidor: geração (worker pool), cache, deltas,
// dirty tracking, persistência, acesso por coordenada de mundo.

import { Worker } from 'node:worker_threads';
import { cpus } from 'node:os';
import {
  CHUNK_X, CHUNK_Y, CHUNK_Z, GeneratedChunk, TerrainGen, blockIndex,
  compressChunk, decompressChunk, B, isFluid, blockDef, computeChunkLight,
  fluidUpdateQueue,
} from '@blocaria/shared';
import { WorldDb } from './db.js';

export interface Chunk {
  cx: number; cz: number;
  blocks: Uint16Array;
  biomes: Uint8Array;
  heights: Uint8Array;
  dirty: boolean;          // modificado em relação ao gerado (precisa salvar)
  lightDirty: boolean;     // iluminação precisa recomputar
  sky?: Uint8Array;
  blk?: Uint8Array;
  lastUsed: number;        // tick do último acesso (para GC)
  fluids: Array<[number, number, number]>; // posições de fluido pendentes
}

type GenCallback = (c: Chunk) => void;

export class ChunkManager {
  readonly gen: TerrainGen;
  private map = new Map<number, Chunk>();
  private pending = new Map<number, GenCallback[]>();
  private workers: Worker[] = [];
  private workerIdle: Worker[] = [];
  private queue: Array<[number, number]> = [];
  private genBusy = new Set<number>();
  private fallbackSync = false;
  private now = 0;

  constructor(private seed: number, private db: WorldDb, workerFile: string | null) {
    this.gen = new TerrainGen(seed);
    const n = Math.max(1, Math.min(4, cpus().length - 1));
    if (workerFile) {
      for (let i = 0; i < n; i++) {
        try {
          const w = new Worker(workerFile, { workerData: { seed } });
          w.on('message', (msg: { cx: number; cz: number; blocks: Uint16Array; biomes: Uint8Array; heights: Uint8Array }) => {
            this.onGenerated(msg.cx, msg.cz, msg.blocks, msg.biomes, msg.heights);
            this.workerIdle.push(w);
            this.pump();
          });
          w.on('error', (e) => {
            console.error('gen worker error, usando geração síncrona:', e.message);
            this.fallbackSync = true;
          });
          this.workers.push(w);
          this.workerIdle.push(w);
        } catch (e) {
          console.error('falha ao criar gen worker, usando síncrono:', e);
          this.fallbackSync = true;
          break;
        }
      }
    } else this.fallbackSync = true;
  }

  private key(cx: number, cz: number): number { return (cx + 32768) * 65536 + (cz + 32768); }

  tick(t: number): void {
    this.now = t;
    this.pump();
    // GC: descarregar chunks não usados há >20s
    for (const [k, c] of this.map) {
      if (t - c.lastUsed > 400) {
        if (c.dirty) this.db.saveChunk(c.cx, c.cz, compressChunk(c.blocks));
        this.map.delete(k);
      }
    }
  }

  private pump(): void {
    while (this.queue.length > 0) {
      const [cx, cz] = this.queue[0];
      const k = this.key(cx, cz);
      if (this.genBusy.has(k)) { this.queue.shift(); continue; }
      if (this.fallbackSync) {
        this.queue.shift();
        this.genBusy.add(k);
        const g = this.gen.generate(cx, cz);
        this.onGenerated(cx, cz, g.blocks, g.biomes, g.heights);
        this.genBusy.delete(k);
        continue;
      }
      const w = this.workerIdle.pop();
      if (!w) return;
      this.queue.shift();
      this.genBusy.add(k);
      w.postMessage({ cx, cz });
    }
  }

  private onGenerated(cx: number, cz: number, blocks: Uint16Array, biomes: Uint8Array, heights: Uint8Array): void {
    const k = this.key(cx, cz);
    // tenta carregar delta persistido
    const saved = this.db.loadChunk(cx, cz);
    let dirty = false;
    if (saved) {
      try {
        blocks = decompressChunk(saved, CHUNK_X * CHUNK_Y * CHUNK_Z);
        dirty = true;
      } catch { /* mantém gerado */ }
    }
    const c: Chunk = { cx, cz, blocks, biomes, heights, dirty, lightDirty: true, lastUsed: this.now, fluids: [] };
    this.map.set(k, c);
    const cbs = this.pending.get(k);
    this.pending.delete(k);
    this.genBusy.delete(k);
    if (cbs) for (const cb of cbs) cb(c);
  }

  /** Retorna chunk carregado ou null. */
  get(cx: number, cz: number): Chunk | null {
    const c = this.map.get(this.key(cx, cz));
    if (c) c.lastUsed = this.now;
    return c ?? null;
  }

  /** Solicita carregamento; cb chamado quando pronto. */
  request(cx: number, cz: number, cb?: GenCallback): void {
    const k = this.key(cx, cz);
    const c = this.map.get(k);
    if (c) { c.lastUsed = this.now; if (cb) cb(c); return; }
    if (cb) {
      const list = this.pending.get(k) ?? [];
      list.push(cb);
      this.pending.set(k, list);
    }
    if (!this.genBusy.has(k) && !this.queue.some(([qx, qz]) => qx === cx && qz === cz)) {
      this.queue.push([cx, cz]);
    }
    this.pump();
  }

  /** Gera sincronamente (para spawn inicial / comandos). */
  getSync(cx: number, cz: number): Chunk {
    const k = this.key(cx, cz);
    let c = this.map.get(k);
    if (c) { c.lastUsed = this.now; return c; }
    if (this.genBusy.has(k) || this.pending.has(k)) {
      // worker vai completar; mas precisamos agora: gera inline duplicado (barato o suficiente p/ spawn)
      const g = this.gen.generate(cx, cz);
      const saved = this.db.loadChunk(cx, cz);
      if (saved) { try { g.blocks = decompressChunk(saved, CHUNK_X * CHUNK_Y * CHUNK_Z); } catch { /* ignore */ } }
      c = { cx, cz, ...g, dirty: !!saved, lightDirty: true, lastUsed: this.now, fluids: [] };
      return c;
    }
    const g = this.gen.generate(cx, cz);
    let blocks = g.blocks; let dirty = false;
    const saved = this.db.loadChunk(cx, cz);
    if (saved) { try { blocks = decompressChunk(saved, CHUNK_X * CHUNK_Y * CHUNK_Z); dirty = true; } catch { /* ignore */ } }
    c = { cx, cz, blocks, biomes: g.biomes, heights: g.heights, dirty, lightDirty: true, lastUsed: this.now, fluids: [] };
    this.map.set(k, c);
    return c;
  }

  getBlock(wx: number, wy: number, wz: number): number {
    if (wy < 0 || wy >= CHUNK_Y) return wy < 0 ? B.BEDROCK : B.AIR;
    const c = this.get(Math.floor(wx / CHUNK_X), Math.floor(wz / CHUNK_Z));
    if (!c) return B.AIR;
    return c.blocks[blockIndex(((wx % 16) + 16) % 16, wy, ((wz % 16) + 16) % 16)];
  }

  /** Drena filas de fluido pendentes de cada chunk (chamado a cada tick). */
  drainFluids(set: (x: number, y: number, z: number, id: number) => void, maxPerChunk = 32): void {
    for (const c of this.map.values()) {
      if (c.fluids.length === 0) continue;
      fluidUpdateQueue((x, y, z) => this.getBlock(x, y, z), set, c.fluids, maxPerChunk);
    }
  }

  setBlock(wx: number, wy: number, wz: number, id: number): boolean {
    if (wy < 0 || wy >= CHUNK_Y) return false;
    const cx = Math.floor(wx / CHUNK_X), cz = Math.floor(wz / CHUNK_Z);
    const c = this.get(cx, cz);
    if (!c) return false;
    const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
    const i = blockIndex(lx, wy, lz);
    if (c.blocks[i] === id) return false;
    c.blocks[i] = id;
    c.dirty = true;
    c.lightDirty = true;
    // agenda update de fluido adjacente
    const nbs: Array<[number, number, number]> = [[wx, wy, wz], [wx + 1, wy, wz], [wx - 1, wy, wz], [wx, wy, wz + 1], [wx, wy, wz - 1], [wx, wy + 1, wz], [wx, wy - 1, wz]];
    for (const [nx, ny, nz] of nbs) {
      const nc = this.get(Math.floor(nx / CHUNK_X), Math.floor(nz / CHUNK_Z));
      if (nc) {
        const nid = nc.blocks[blockIndex(((nx % 16) + 16) % 16, Math.max(0, Math.min(255, ny)), ((nz % 16) + 16) % 16)];
        if (isFluid(nid)) nc.fluids.push([nx, Math.max(0, Math.min(255, ny)), nz]);
      }
    }
    return true;
  }

  biomeAt(wx: number, wz: number): number {
    const c = this.get(Math.floor(wx / CHUNK_X), Math.floor(wz / CHUNK_Z));
    if (!c) return 0;
    return c.biomes[(((wz % 16) + 16) % 16) * 16 + (((wx % 16) + 16) % 16)];
  }

  /** Luz para spawn de mobs: recompute se dirty. */
  lightAt(wx: number, wy: number, wz: number): { sky: number; blk: number } {
    const cx = Math.floor(wx / CHUNK_X), cz = Math.floor(wz / CHUNK_Z);
    const c = this.get(cx, cz);
    if (!c || wy < 0 || wy >= CHUNK_Y) return { sky: 15, blk: 0 };
    if (c.lightDirty || !c.sky || !c.blk) {
      const access = {
        getBlock: (x: number, y: number, z: number) => this.getBlock(x, y, z),
        getSky: () => -1, getBlk: () => -1,
      };
      const l = computeChunkLight(access, cx, cz);
      c.sky = l.sky; c.blk = l.blk; c.lightDirty = false;
    }
    const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
    const i = blockIndex(lx, wy, lz);
    return { sky: c.sky[i], blk: c.blk[i] };
  }

  dispose(): void {
    for (const w of this.workers) void w.terminate();
    this.workers = [];
    this.workerIdle = [];
    this.queue = [];
  }

  saveAll(): void {
    for (const c of this.map.values()) {
      if (c.dirty) {
        this.db.saveChunk(c.cx, c.cz, compressChunk(c.blocks));
        c.dirty = false;
      }
    }
  }

  loadedCount(): number { return this.map.size; }

  /** Blocos "de suporte" para quebrar itens pendurados (tocha, plantas). */
  breakAttached(wx: number, wy: number, wz: number): Array<[number, number, number, number]> {
    const out: Array<[number, number, number, number]> = [];
    const below = this.getBlock(wx, wy - 1, wz);
    const me = this.getBlock(wx, wy, wz);
    const d = blockDef(me);
    // cacto/cana quebram em cadeia
    if (me === B.CACTO || me === B.CANA || d.cropStage !== undefined || me === B.TALLGRASS ||
        me === B.FLOR_VIOLETA || me === B.FLOR_SOL || me === B.FLOR_LUA || me === B.TORCH ||
        me === B.LADDER || d.isSapling) {
      // se o suporte (abaixo) se foi, quebra
      if (!blockDef(below).solid && me !== B.TORCH && me !== B.LADDER) out.push([wx, wy, wz, me]);
      if ((me === B.TORCH || me === B.LADDER) && !blockDef(below).solid) out.push([wx, wy, wz, me]);
    }
    return out;
  }
}
