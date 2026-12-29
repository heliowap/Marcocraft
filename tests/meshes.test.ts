import { afterEach, expect, test, vi } from 'vitest';
import { createMeshes } from '../packages/client/src/meshes.js';
import { chunkKey } from '../packages/client/src/world.js';

afterEach(() => vi.unstubAllGlobals());

test('com todos os workers ocupados não há o que fazer no quadro, e a fila espera na mesma ordem', () => {
  const workers: { onmessage?: (e: unknown) => void; postMessage: ReturnType<typeof vi.fn> }[] = [];
  vi.stubGlobal('Worker', class { postMessage = vi.fn(); constructor() { workers.push(this); } });
  vi.stubGlobal('navigator', { hardwareConcurrency: 2 });
  const chunks = new Map([0, 1, 2, 3, 4].map(cx => [cx, { meshDirty: true }]));
  const buffers = { blocks: new Uint16Array(1), sky: new Uint8Array(1), blk: new Uint8Array(1), biomes: new Uint8Array(1) };
  const world = {
    relightQueue: [] as number[], remeshQueue: [...chunks.keys()].map(cx => chunkKey(cx, 0)),
    processRelight() {}, get: (cx: number) => chunks.get(cx), buildPadded: vi.fn(() => buffers),
  };
  const applyMesh = vi.fn();
  const stats = { meshJobs: 0, meshMsSum: 0, meshMsMax: 0, meshStaleDropped: 0 };
  const meshes = createMeshes(world as never, { applyMesh } as never, stats);

  expect(meshes.update()).toBe(false);
  expect(world.buildPadded).toHaveBeenCalledTimes(2);
  expect(world.remeshQueue).toEqual([2, 3, 4].map(cx => chunkKey(cx, 0)));
  expect(meshes.idle).toBe(false);

  const { cx, cz, seq } = workers[0].postMessage.mock.calls[0][0];
  workers[0].onmessage!({ data: { cx, cz, seq } });
  expect(applyMesh).toHaveBeenCalledOnce();
  expect(meshes.update()).toBe(false);
  expect(world.remeshQueue).toEqual([3, 4].map(cx => chunkKey(cx, 0)));
});

test('continua no mesmo quadro enquanto houver luz a calcular', () => {
  vi.stubGlobal('Worker', class {});
  vi.stubGlobal('navigator', { hardwareConcurrency: 1 });
  const world = { relightQueue: [1, 2, 3], remeshQueue: [], processRelight(n: number) { this.relightQueue.splice(0, n); } };
  const meshes = createMeshes(world as never, {} as never, {} as never);
  expect([meshes.update(), meshes.update()]).toEqual([true, false]);
});
