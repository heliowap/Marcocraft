// Gerenciador de chunks do servidor: geração (worker pool), cache, deltas,
// dirty tracking, persistência, acesso por coordenada de mundo.

import { Worker } from 'node:worker_threads';
import { cpus } from 'node:os';
import {
  CHUNK_X, CHUNK_Y, CHUNK_Z, GeneratedChunk, TerrainGen, blockIndex,
  compressChunk, decompressChunk, B, isFluid, blockDef, computeChunkLight,
  fluidUpdateQueue,
} from '@marcocraft/shared';
import { WorldDb } from './db.js';

export interface Chunk {
  cx: number; cz: number;
  blocks: Uint16Array;
  biomes: Uint8Array;
  heights: Uint8Array;
  dirty: boolean;          // modificado em relação ao gravado (precisa salvar)
  lightDirty: boolean;     // iluminação precisa recomputar
  sky?: Uint8Array;
  blk?: Uint8Array;
  lastUsed: number;        // tick do último acesso (para GC)
  fluids: Array<[number, number, number]>; // posições de fluido pendentes
  falls: Array<[number, number, number]>;  // posições de bloco com gravidade pendentes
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
    // GC: descarregar chunks não usados há >20s. Os alterados esperam a gravação geral: gravados
    // sozinhos, uma queda deixaria o bloco de um instante e os itens de outro.
    for (const [k, c] of this.map) if (t - c.lastUsed > 400 && !c.dirty) this.map.delete(k);
  }

  private pump(): void {
    while (this.queue.length > 0) {
      const [cx, cz] = this.queue[0];
      const k = this.key(cx, cz);
      if (this.genBusy.has(k)) { this.queue.shift(); continue; }
      const ready = this.get(cx, cz);
      if (ready) {
        this.queue.shift();
        this.finishGeneration(k, ready);
        continue;
      }
      if (this.fallbackSync) {
        this.queue.shift();
        this.genBusy.add(k);
        const g = this.gen.generate(cx, cz);
        this.onGenerated(cx, cz, g.blocks, g.biomes, g.heights);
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
    // Um acesso síncrono pode ter instalado e alterado o chunk enquanto o worker gerava.
    const chunk = this.get(cx, cz) ?? this.storeGenerated(cx, cz, { blocks, biomes, heights });
    this.finishGeneration(this.key(cx, cz), chunk);
  }

  private storeGenerated(cx: number, cz: number, { blocks, biomes, heights }: GeneratedChunk): Chunk {
    const saved = this.db.loadChunk(cx, cz);
    if (saved) {
      try {
        blocks = decompressChunk(saved, CHUNK_X * CHUNK_Y * CHUNK_Z);
      } catch { /* mantém gerado */ }
    }
    const chunk: Chunk = { cx, cz, blocks, biomes, heights, dirty: false, lightDirty: true, lastUsed: this.now, fluids: [], falls: [] };
    this.map.set(this.key(cx, cz), chunk);
    return chunk;
  }

  private finishGeneration(key: number, chunk: Chunk): void {
    const callbacks = this.pending.get(key);
    this.pending.delete(key);
    this.genBusy.delete(key);
    if (callbacks) for (const callback of callbacks) callback(chunk);
  }

  /** Está carregado? Só consulta: ao contrário de `get`, não adia o descarte. */
  has(cx: number, cz: number): boolean { return this.map.has(this.key(cx, cz)); }

  /** Retorna chunk carregado ou null. Conta como uso e adia o descarte. */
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

  /** Carrega ou gera o terreno quando ele é necessário no tick atual. */
  getSync(cx: number, cz: number): Chunk {
    return this.get(cx, cz) ?? this.storeGenerated(cx, cz, this.gen.generate(cx, cz));
  }

  getBlock(wx: number, wy: number, wz: number): number {
    if (wy < 0 || wy >= CHUNK_Y) return wy < 0 ? B.BEDROCK : B.AIR;
    const c = this.get(Math.floor(wx / CHUNK_X), Math.floor(wz / CHUNK_Z));
    if (!c) return B.AIR;
    return c.blocks[blockIndex(((wx % 16) + 16) % 16, wy, ((wz % 16) + 16) % 16)];
  }

  /** Drena filas de fluido e de blocos com gravidade (chamado a cada tick). */
  drainQueues(set: (x: number, y: number, z: number, id: number) => void, maxPerChunk = 32): void {
    for (const c of this.map.values()) {
      if (c.fluids.length > 0) {
        fluidUpdateQueue((x, y, z) => this.getBlock(x, y, z), set, c.fluids, maxPerChunk);
      }
      if (c.falls.length === 0) continue;
      let n = 0;
      while (c.falls.length > 0 && n < maxPerChunk) {
        const [x, y, z] = c.falls.shift()!;
        n++;
        const id = this.getBlock(x, y, z);
        if (!blockDef(id).falls || y <= 0) continue;
        const bd = blockDef(this.getBlock(x, y - 1, z));
        if (bd.solid && !bd.replaceable && !bd.fluid) continue;
        set(x, y, z, B.AIR);
        set(x, y - 1, z, id);
        c.falls.push([x, y - 1, z]);
      }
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
        if (blockDef(nid).falls) nc.falls.push([nx, Math.max(0, Math.min(255, ny)), nz]);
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

  /** Grava os chunks alterados. Chame a função devolvida só depois de confirmar a transação. */
  saveAll(): () => void {
    const saved = [...this.map.values()].filter(c => c.dirty);
    for (const c of saved) this.db.saveChunk(c.cx, c.cz, compressChunk(c.blocks));
    return () => { for (const c of saved) c.dirty = false; };
  }

  loadedCount(): number { return this.map.size; }

  /** Dependentes de um bloco recém-removido em (wx,wy,wz): acima e laterais sem outro suporte. */
  breakAttached(wx: number, wy: number, wz: number): Array<[number, number, number, number]> {
    const out: Array<[number, number, number, number]> = [];
    const solid = (x: number, y: number, z: number) => blockDef(this.getBlock(x, y, z)).solid;
    const wall = (id: number) => id === B.TORCH || id === B.LADDER;
    const attachable = (id: number) => {
      const d = blockDef(id);
      return wall(id) || id === B.CACTO || id === B.CANA || d.cropStage !== undefined || id === B.TALLGRASS ||
        id === B.FLOR_VIOLETA || id === B.FLOR_SOL || id === B.FLOR_LUA || d.isSapling;
    };
    const sideSupport = (x: number, y: number, z: number) =>
      solid(x + 1, y, z) || solid(x - 1, y, z) || solid(x, y, z + 1) || solid(x, y, z - 1);
    // acima: plantas só se apoiam embaixo; tocha/escada também valem lateral
    const a = this.getBlock(wx, wy + 1, wz);
    if (attachable(a) && !(wall(a) ? solid(wx, wy, wz) || sideSupport(wx, wy + 1, wz) : solid(wx, wy, wz))) {
      out.push([wx, wy + 1, wz, a]);
    }
    // laterais: tocha/escada pendurada na face removida
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = wx + dx, nz = wz + dz;
      const id = this.getBlock(nx, wy, nz);
      if (wall(id) && !solid(nx, wy - 1, nz) && !sideSupport(nx, wy, nz)) out.push([nx, wy, nz, id]);
    }
    return out;
  }
}
