// Worker thread: gera chunks a partir da seed, fora do loop principal.
import { parentPort, workerData } from 'node:worker_threads';
import { TerrainGen, GeneratedChunk } from '@marcocraft/shared';

const gen = new TerrainGen(workerData.seed);

interface Job { cx: number; cz: number }

parentPort?.on('message', (job: Job) => {
  const g: GeneratedChunk = gen.generate(job.cx, job.cz);
  parentPort?.postMessage({
    cx: job.cx, cz: job.cz,
    blocks: g.blocks, biomes: g.biomes, heights: g.heights,
  }, [g.blocks.buffer as ArrayBuffer, g.biomes.buffer as ArrayBuffer, g.heights.buffer as ArrayBuffer]);
});
