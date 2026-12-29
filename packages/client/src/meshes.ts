// Malhas dos chunks: fila, workers e descarte de resultados antigos.

import type { Job } from './meshworker.js';
import type { Renderer } from './renderer.js';
import { ClientWorld, bioColorList, chunkKey } from './world.js';

const RELIGHTS_PER_FRAME = 2;
const JOBS_PER_FRAME = 3;

export interface MeshStats { meshJobs: number; meshMsSum: number; meshMsMax: number; meshStaleDropped: number }

export interface Meshes {
  /**
   * Uma vez por quadro: ilumina e envia aos workers uma parte do que mudou no mundo.
   * Verdadeiro quando outra chamada já teria o que fazer; com os workers ocupados, só depois de responderem.
   */
  update(): boolean;
  /** O chunk saiu do mundo: remove a malha e ignora a que estiver em preparo. */
  remove(cx: number, cz: number): void;
  /** Nada pendente: tudo o que o mundo pediu já está na cena. */
  readonly idle: boolean;
}

/** `stats` acumula as medidas dos workers. */
export function createMeshes(world: ClientWorld, renderer: Renderer, stats: MeshStats): Meshes {
  /** Última versão pedida de cada chunk; resultado com outra versão está velho. */
  const requested = new Map<number, number>();
  let version = 0;

  const workers = Array.from({ length: Math.min(4, navigator.hardwareConcurrency || 2) }, () => {
    const slot = { worker: new Worker(new URL('./meshworker.ts', import.meta.url), { type: 'module' }), busy: false, startedAt: 0 };
    slot.worker.onmessage = ({ data: { cx, cz, seq, opaque, cutout, trans, cross } }) => {
      slot.busy = false;
      const ms = performance.now() - slot.startedAt;
      stats.meshJobs++;
      stats.meshMsSum += ms;
      stats.meshMsMax = Math.max(stats.meshMsMax, ms);
      const key = chunkKey(cx, cz);
      if (!world.get(cx, cz) || seq !== requested.get(key)) { stats.meshStaleDropped++; return; }
      renderer.applyMesh(cx, cz, { opaque, cutout, trans, cross });
      requested.delete(key);
    };
    return slot;
  });

  const freeWorker = () => workers.find(w => !w.busy);

  /** Exige um worker livre. */
  function schedule(cx: number, cz: number): void {
    const chunk = world.get(cx, cz);
    if (!chunk?.meshDirty) return;
    const key = chunkKey(cx, cz);
    const slot = freeWorker()!;
    const padded = world.buildPadded(cx, cz);
    if (!padded) return;
    requested.set(key, ++version);
    chunk.meshDirty = false;
    slot.busy = true;
    slot.startedAt = performance.now();
    slot.worker.postMessage({ cx, cz, seq: version, ...padded, bioCols: bioColorList() } as Job, [
      padded.blocks.buffer, padded.sky.buffer, padded.blk.buffer, padded.biomes.buffer,
    ]);
  }

  return {
    get idle() { return !workers.some(w => w.busy) && !world.relightQueue.length && !world.remeshQueue.length; },
    update() {
      world.processRelight(RELIGHTS_PER_FRAME);
      const canSchedule = () => world.remeshQueue.length > 0 && !!freeWorker();
      for (let n = 0; n < JOBS_PER_FRAME && canSchedule(); n++) {
        const key = world.remeshQueue.shift()!;
        schedule(Math.floor(key / 65536) - 32768, (key % 65536) - 32768);
      }
      return world.relightQueue.length > 0 || canSchedule();
    },
    remove(cx, cz) {
      requested.delete(chunkKey(cx, cz));
      renderer.removeMesh(cx, cz);
    },
  };
}
