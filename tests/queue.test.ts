import { expect, it } from 'vitest';
import { ClientWorld, chunkKey } from '../packages/client/src/world';

it('agrupa alterações de iluminação e preserva a malha mais recente na fila', () => {
  const world = new ClientWorld();
  const chunk = world.addChunk(0, 0, new Uint16Array(65536), new Uint8Array(256));
  for (let i = 0; i < 100; i++) world.markRelight(0, 0);
  expect(world.relightQueue).toHaveLength(1);
  world.processRelight();
  world.markRelight(0, 0);
  world.processRelight();
  expect(chunk.meshDirty).toBe(true);
  expect(world.remeshQueue).toHaveLength(1);
  expect(world.relightQueue).toHaveLength(0);
});

it('reagenda malhas que amostraram a borda de um chunk com luz pendente', () => {
  const world = new ClientWorld();
  const west = world.addChunk(0, 0, new Uint16Array(65536), new Uint8Array(256));
  world.addChunk(1, 0, new Uint16Array(65536), new Uint8Array(256));
  world.processRelight(1);
  world.remeshQueue.shift();
  west.meshDirty = false;
  const edge = (255 * 18 + 1) * 18 + 17;
  expect(world.buildPadded(0, 0)?.sky[edge]).toBe(0);
  expect(world.buildPadded(0, 0)?.sky[edge]).toBe(0);

  world.processRelight(1);

  expect(world.buildPadded(0, 0)?.sky[edge]).toBe(15);
  expect(world.remeshQueue).toEqual([chunkKey(1, 0), chunkKey(0, 0)]);
  expect(world.relightQueue).toHaveLength(0);
});

it('reagenda as malhas adjacentes, incluindo diagonais, ao descarregar um chunk', () => {
  const world = new ClientWorld();
  const neighbors = [[0, -1], [1, 1]];
  world.addChunk(0, 0, new Uint16Array(65536), new Uint8Array(256));
  for (const [x, z] of [...neighbors, [2, 0]]) {
    world.addChunk(x, z, new Uint16Array(65536), new Uint8Array(256));
  }
  world.processRelight(4);
  world.remeshQueue.length = 0;
  for (const c of world.chunks.values()) c.meshDirty = false;

  world.removeChunk(0, 0);
  world.removeChunk(0, 0);

  expect(world.remeshQueue).toEqual(neighbors.map(([x, z]) => chunkKey(x, z)));
  expect(world.relightQueue).toHaveLength(0);
});
