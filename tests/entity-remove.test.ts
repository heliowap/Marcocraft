import { expect, it } from 'vitest';
import { B, MOB, Reader, S2C, mkStack } from '@marcocraft/shared';
import { EntityManager, makeEntity, makeItemDrop } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

it('avisa uma única vez quando um jogador sai, um item expira ou é recolhido e uma criatura some', () => {
  const server = new GameServer();
  server.cfg = { viewDistance: 2 } as typeof server.cfg;
  server.world = { request() {}, get: () => ({}), has: () => true, getBlock: () => B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const removed: number[] = [];
  const add = (id: number, name: string) => {
    const p = newPlayer(id, { readyState: 1, OPEN: 1, send(d: Uint8Array) {
      if (id === 1_000_001 && d[0] === S2C.ENTITY_REMOVE) removed.push(new Reader(d.subarray(1)).u32());
    } } as unknown as ServerPlayer['ws'], name);
    server.playerMap.set(id, p);
    return p;
  };
  const viewer = add(1_000_001, 'Ana'), other = add(1_000_002, 'Bia');
  const expired = makeItemDrop(3, 64, 0, mkStack(B.DIRT)), taken = makeItemDrop(4, 64, 0, mkStack(B.DIRT)), mob = makeEntity(MOB.VUVU, 5, 64, 0);
  for (const e of [expired, taken, mob]) server.ents.add(e);
  const snapshot = () => { server.tick++; (server as unknown as { sendSnapshots(): void }).sendSnapshots(); };
  snapshot();
  expect(viewer.knownEntities.size).toBe(4);
  expect(removed).toEqual([]);

  server.playerMap.delete(other.id);
  expired.removeAt = 0;
  server.ents.tick(server.tick);
  server.ents.entities.delete(mob.id);
  taken.dead = true;
  snapshot(); snapshot();
  server.ents.entities.delete(taken.id);
  snapshot();
  expect([...removed].sort((a, b) => a - b)).toEqual([other.id, expired.id, taken.id, mob.id].sort((a, b) => a - b));
  expect(viewer.knownEntities.size).toBe(0);
});

it('cada jogador só recebe a posição do que vê', () => {
  const server = new GameServer();
  server.cfg = { viewDistance: 2 } as typeof server.cfg;
  server.world = { request() {}, get: () => ({}), has: () => true, getBlock: () => B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const counts: number[] = [];
  const p = newPlayer(1_000_001, { readyState: 1, OPEN: 1, send(d: Uint8Array) {
    if (d[0] === S2C.ENTITY_DELTA) counts.push(new Reader(d.subarray(1)).u16());
  } } as unknown as ServerPlayer['ws'], 'Ana');
  server.playerMap.set(p.id, p);
  const snapshot = () => { server.tick++; (server as unknown as { sendSnapshots(): void }).sendSnapshots(); };
  const near = makeEntity(MOB.VUVU, p.x + 5, 64, p.z), far = makeEntity(MOB.VUVU, p.x + 500, 64, p.z);
  server.ents.add(far);
  snapshot();
  expect(counts).toEqual([]);
  server.ents.add(near);
  snapshot();
  expect(counts).toEqual([1]);
});
