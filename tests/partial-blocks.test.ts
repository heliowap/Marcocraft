import { expect, it } from 'vitest';
import { B, CHUNK_Y, hasGround, itemDef, stepBody, type PhysicsBody, type WorldGetBlock } from '@blocaria/shared';
import { runMesh, type Job } from '../packages/client/src/meshworker.js';

const piece = (id: number): WorldGetBlock => (x, y, z) => {
  if (y === 0) return B.STONE;
  return x === 0 && y === 1 && z === 0 ? id : B.AIR;
};

function body(x: number, y: number, z: number, vx = 0): PhysicsBody {
  return {
    x, y, z, vx, vy: 0, vz: 0, width: 0.6, height: 1.8, onGround: false,
    flying: false, inWater: false, onLadder: false, noClip: false, wasInWater: false,
  };
}

it.each([B.SLAB_WOOD, B.SLAB_STONE])('laje %i sustenta o jogador a meia altura', id => {
  expect(itemDef(id)?.blockId).toBe(id);
  const get = piece(id);
  const player = body(0.5, 1.55, 0.5);
  stepBody(get, player, 0.05, 0, 0, false, false);
  expect(player.y).toBe(1.5);
  expect(player.onGround).toBe(true);
  expect(hasGround(get, 0.5, 1.5, 0.5, 0.6)).toBe(true);
  expect(hasGround(get, 0.5, 2, 0.5, 0.6)).toBe(false);
});

it.each([
  [B.STAIR_WOOD_N, 0.5, 0.15, 0.5, 0.85],
  [B.STAIR_WOOD_E, 0.85, 0.5, 0.15, 0.5],
  [B.STAIR_STONE_S, 0.5, 0.85, 0.5, 0.15],
  [B.STAIR_STONE_W, 0.15, 0.5, 0.85, 0.5],
])('escada %i tem apoio na altura certa em ambas as metades', (id, highX, highZ, lowX, lowZ) => {
  const get = piece(id);
  expect(hasGround(get, highX, 2, highZ, 0.6)).toBe(true);
  expect(hasGround(get, lowX, 2, lowZ, 0.6)).toBe(false);
  const player = body(lowX, 1.55, lowZ);
  stepBody(get, player, 0.05, 0, 0, false, false);
  expect(player.y).toBe(1.5);
  expect(player.onGround).toBe(true);
});

it('percorre a escada de meia em meia unidade sem saltar', () => {
  const get = piece(B.STAIR_WOOD_E);
  const player = body(-0.35, 1, 0.5, 4);
  const levels = new Set<number>();
  for (let tick = 0; tick < 12 && player.x < 0.8; tick++) {
    stepBody(get, player, 0.05, 4, 0, false, false);
    levels.add(player.y);
  }
  expect(player.x).toBeGreaterThanOrEqual(0.8);
  expect(levels).toEqual(new Set([1.5, 2]));
});

function mesh(...blocks: Array<[id: number, x: number]>): ReturnType<typeof runMesh>['opaque'] {
  const width = 18;
  const volume = width * width * CHUNK_Y;
  const job: Job = {
    cx: 0, cz: 0, blocks: new Uint16Array(volume), sky: new Uint8Array(volume).fill(15),
    blk: new Uint8Array(volume), biomes: new Uint8Array(width * width), bioCols: [],
  };
  for (const [id, x] of blocks) job.blocks[(16 * width + 6) * width + x + 1] = id;
  return runMesh(job).opaque;
}

it('renderiza o topo da laje a meia altura e elimina faces da junção', () => {
  const single = mesh([B.SLAB_STONE, 5]);
  expect(single.idx).toHaveLength(16 * 6);
  expect(Math.max(...single.pos.filter((_, index) => index % 3 === 1))).toBe(16.5);
  expect(mesh([B.SLAB_STONE, 5], [B.SLAB_WOOD, 6]).idx).toHaveLength(28 * 6);
});

it('renderiza o piso de cada degrau com a mesma orientação da colisão', () => {
  const { pos, idx } = mesh([B.STAIR_STONE_E, 5]);
  expect(idx).toHaveLength(22 * 6);
  for (const y of [16.5, 17]) {
    const topQuads: number[][] = [];
    for (let start = 0; start < pos.length; start += 12) {
      const quad = pos.slice(start, start + 12);
      if ([1, 4, 7, 10].every(index => quad[index] === y)) topQuads.push(quad);
    }
    expect(topQuads).toHaveLength(2);
    expect(topQuads.every(quad => [0, 3, 6, 9].every(index => y === 17 ? quad[index] >= 5.5 : quad[index] <= 5.5))).toBe(true);
  }
});
