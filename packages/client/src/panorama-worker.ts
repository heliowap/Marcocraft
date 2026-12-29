// Gera os chunks do panorama fora da thread da página.
import { TerrainGen } from '@marcocraft/shared';

export interface PanoramaJob { seed: number; chunks: [cx: number, cz: number][] }

onmessage = ({ data: { seed, chunks } }: MessageEvent<PanoramaJob>) => {
  const gen = new TerrainGen(seed);
  for (const [cx, cz] of chunks) {
    const { blocks, biomes } = gen.generate(cx, cz);
    postMessage({ cx, cz, blocks, biomes }, { transfer: [blocks.buffer, biomes.buffer] });
  }
  close();
};
