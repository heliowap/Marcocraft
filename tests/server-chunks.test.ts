import { expect, it, vi } from 'vitest';
import { B, type GeneratedChunk } from '@marcocraft/shared';
import { ChunkManager } from '../packages/server/src/chunks.js';
import type { WorldDb } from '../packages/server/src/db.js';
import { EntityManager } from '../packages/server/src/entities.js';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player.js';
import { GameServer } from '../packages/server/src/server.js';

const workerJobs = vi.hoisted(() => [] as Array<(generated: GeneratedChunk) => void>);
vi.mock('node:worker_threads', async () => {
  const { EventEmitter } = await import('node:events');
  return {
    Worker: class extends EventEmitter {
      postMessage({ cx, cz }: { cx: number; cz: number }) {
        workerJobs.push(generated => this.emit('message', { cx, cz, ...generated }));
      }
      terminate() {}
    },
  };
});

function createWorld(worker: string | null = null): ChunkManager {
  const stored = new Map<string, Uint8Array>();
  const db = {
    saveChunk(cx: number, cz: number, value: Uint8Array) { stored.set(`${cx},${cz}`, value); },
    loadChunk(cx: number, cz: number) { return stored.get(`${cx},${cz}`) ?? null; },
  } as WorldDb;
  return new ChunkManager(1337, db, worker);
}

it('preserva as edições síncronas quando a geração anterior do worker termina', () => {
  const world = createWorld('worker simulado');
  const callback = vi.fn();
  world.request(1, 0, callback);
  const generated = world.gen.generate(1, 0);
  const chunk = world.getSync(1, 0);
  expect(world.setBlock(16, 220, 0, B.OBSIDIANA)).toBe(true);
  world.tick(15);
  workerJobs.shift()!(generated);

  expect(callback).toHaveBeenCalledOnce();
  expect(callback).toHaveBeenCalledWith(chunk);
  expect(chunk.lastUsed).toBe(15);
  expect(world.getBlock(16, 220, 0)).toBe(B.OBSIDIANA);
  world.dispose();
});

it('recarrega o piso expirado antes de simular a queda do jogador', () => {
  const world = createWorld();
  world.getSync(1, 0);
  expect(world.setBlock(16, 220, 0, B.OBSIDIANA)).toBe(true);
  world.tick(400);
  expect(world.get(1, 0)).not.toBeNull();
  // Alterado, ele fica até a gravação geral, para o disco nunca misturar instantes.
  world.tick(801);
  expect(world.get(1, 0)).not.toBeNull();
  world.saveAll()();
  world.tick(1202);
  expect(world.get(1, 0)).toBeNull();

  const server = new GameServer();
  server.world = world;
  server.ents = new EntityManager(world, server);
  const player = newPlayer(1, {} as ServerPlayer['ws'], 'Teste');
  Object.assign(player, { x: 16.5, y: 221, z: 0.5 });
  Object.assign(player.body, { x: player.x, y: player.y, z: player.z });
  (server as unknown as { tickPlayer(player: ServerPlayer): void }).tickPlayer(player);

  expect(player.y).toBe(221);
  expect(player.body.onGround).toBe(true);
  expect(world.getBlock(16, 220, 0)).toBe(B.OBSIDIANA);
});
