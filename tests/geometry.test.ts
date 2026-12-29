import { describe, expect, it } from 'vitest';
import { B, CHUNK_X, CHUNK_Y } from '@marcocraft/shared';
import { runMesh, type Job } from '../packages/client/src/meshworker';

const width = CHUNK_X + 2;
const origin = [5, 16, 5] as const;
const lightTint = [0.3, 0.6, 0.9];

function makeJob(): Job {
  const volume = width * width * CHUNK_Y;
  return {
    cx: 0, cz: 0,
    blocks: new Uint16Array(volume),
    sky: new Uint8Array(volume).fill(15),
    blk: new Uint8Array(volume),
    biomes: new Uint8Array(width * width),
    bioCols: [
      { g: [1, 1, 1], l: [1, 1, 1], w: [1, 1, 1] },
      { g: lightTint, l: lightTint, w: lightTint },
    ],
  };
}

function put(job: Job, id: number, [x, y, z]: readonly number[] = origin): void {
  job.blocks[(y * width + z + 1) * width + x + 1] = id;
}

describe('malhas de blocos', () => {
  it.each([['pedra', B.STONE], ['vidro', B.GLASS], ['água', B.WATER_0]] as const)(
    'orienta as seis faces de %s para fora',
    (_, id) => {
      const job = makeJob();
      put(job, id);
      const output = runMesh(job);
      const { pos, idx } = id === B.STONE ? output.opaque : output.trans;
      expect(idx).toHaveLength(36);
      for (let i = 0; i < idx.length; i += 3) {
        const [a, b, c] = idx.slice(i, i + 3).map(vertex => pos.slice(vertex * 3, vertex * 3 + 3));
        const ab = b.map((value, axis) => value - a[axis]);
        const ac = c.map((value, axis) => value - a[axis]);
        const normal = ab.map((_, axis) => {
          const j = (axis + 1) % 3, k = (axis + 2) % 3;
          return ab[j] * ac[k] - ab[k] * ac[j];
        });
        const direction = a.map((value, axis) => value - origin[axis] - 0.5);
        expect(normal.reduce((dot, component, axis) => dot + component * direction[axis], 0)).toBeGreaterThan(0);
      }
    },
  );

  it('emite faces de folhas no lote recortado e aplica o bioma no capim', () => {
    const job = makeJob();
    const [x, y, z] = origin;
    put(job, B.LEAVES_TRAU);
    put(job, B.TALLGRASS, [x + 1, y, z]);
    job.biomes[(z + 1) * width + x + 1] = 1;
    job.biomes[(z + 1) * width + x + 2] = 1;
    const { opaque, cutout, cross } = runMesh(job);
    expect(opaque.count).toBe(0);
    expect(cutout.count).toBe(24);
    expect(cutout.col.slice(0, 3)).toEqual(lightTint);
    expect(cross.col.slice(0, 3)).toEqual(lightTint);
  });

  it('emite somente a faixa exposta entre níveis vizinhos de água', () => {
    const job = makeJob();
    const [x, y, z] = origin;
    put(job, B.WATER_0);
    put(job, B.WATER_4, [x + 1, y, z]);
    const { pos } = runMesh(job).trans;
    const sharedFaces: number[][] = [];
    for (let i = 0; i < pos.length; i += 12) {
      const quad = pos.slice(i, i + 12);
      if ([0, 3, 6, 9].every(index => quad[index] === x + 1)) sharedFaces.push(quad);
    }
    expect(sharedFaces).toHaveLength(1);
    const heights = sharedFaces[0].filter((_, index) => index % 3 === 1);
    expect(Math.min(...heights)).toBeCloseTo(y + 0.45);
    expect(Math.max(...heights)).toBe(y + 1);
  });
});
