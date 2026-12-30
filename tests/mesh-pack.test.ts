import { expect, it } from 'vitest';
import { B, CHUNK_Y } from '@marcocraft/shared';
import { POSITION_SCALE, packGeometry } from '../packages/client/src/mesh-pack.js';
import { runMesh, type Job } from '../packages/client/src/meshworker.js';
import { ClientWorld } from '../packages/client/src/world.js';

const bioCols = Array.from({ length: 32 }, () => ({ g: [.5, .8, .3], l: [.3, .6, .2], w: [.2, .4, .9] }));

it('o empacotamento guarda posição, textura, cor, luz e oclusão de todo tipo de bloco', () => {
  const world = new ClientWorld(), blocks = new Uint16Array(16 * 16 * CHUNK_Y);
  const kinds = Object.values(B);
  // Um bloco de cada, separados por ar, com chão embaixo.
  kinds.forEach((id, i) => { const x = i % 8 * 2, z = (i >> 3) % 8 * 2, y = 4 + (i >> 6) * 3; blocks[(y * 16 + z) * 16 + x] = id; blocks[((y - 1) * 16 + z) * 16 + x] ||= B.STONE; });
  blocks.fill(B.GLASS, 255 * 256);
  world.addChunk(0, 0, blocks, new Uint8Array(256));
  world.processRelight(1);
  const meshes = runMesh({ cx: 0, cz: 0, bioCols, ...world.buildPadded(0, 0)! } as Job);
  for (const [name, raw] of Object.entries(meshes)) {
    const g = packGeometry(raw);
    expect(raw.count, name).toBeGreaterThan(0);
    let place = 0, uv = 0, tint = 0;
    for (let i = 0; i < raw.count; i++) {
      for (let k = 0; k < 3; k++) {
        place = Math.max(place, Math.abs(g.place[i * 4 + k] / POSITION_SCALE - raw.pos[i * 3 + k]));
        tint = Math.max(tint, Math.abs(g.tint[i * 4 + k] / 255 - raw.col[i * 3 + k]));
      }
      for (let k = 0; k < 2; k++) uv = Math.max(uv, Math.abs(g.uv[i * 2 + k] / 65535 - raw.uv[i * 2 + k]));
      if (g.place[i * 4 + 3] !== raw.ao[i]) throw new Error('oclusão');
      if (g.tint[i * 4 + 3] !== raw.light[i * 2] * 16 + raw.light[i * 2 + 1]) throw new Error('luz');
    }
    expect(place, name).toBeLessThanOrEqual(.5 / POSITION_SCALE + 1e-9);
    expect(uv, name).toBeLessThan(1e-5);
    expect(tint, name).toBeLessThan(.0021);
    expect([...g.idx]).toEqual(raw.idx);
  }
});

it('a luz de um chunk novo entra no vizinho, e quem não muda não é recalculado', () => {
  const flat = (hole = false) => {
    const blocks = new Uint16Array(16 * 16 * CHUNK_Y).fill(B.STONE, 0, 64 * 256);
    // Túnel de ponta a ponta em z=8; com `hole`, aberto para o céu.
    for (let x = 0; x < 16; x++) blocks[(40 * 16 + 8) * 16 + x] = B.AIR;
    if (hole) for (let y = 40; y < 64; y++) blocks[(y * 16 + 8) * 16 + 2] = B.AIR;
    return blocks;
  };
  const world = new ClientWorld(), biomes = new Uint8Array(256);
  world.addChunk(0, 0, flat(), biomes);
  world.processRelight(9);
  expect(world.skyAt(15, 40, 8)).toBe(0);
  world.addChunk(1, 0, flat(true), biomes);
  world.processRelight(9);
  expect(world.skyAt(15, 40, 8)).toBe(12);
  const settled = world.get(0, 0)!.sky;
  world.remeshQueue.length = 0;
  world.get(0, 0)!.meshDirty = false;
  world.addChunk(-1, 0, new Uint16Array(16 * 16 * CHUNK_Y).fill(B.STONE, 0, 64 * 256), biomes);
  world.processRelight(9);
  expect(world.get(0, 0)!.sky).toBe(settled);
  expect(world.get(0, 0)!.meshDirty).toBe(true);
});
