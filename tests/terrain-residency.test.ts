import { expect, it, vi } from 'vitest';
import { B, blockIndex, CHUNK_VOLUME, MAX_HEALTH, MOB, mkStack } from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';
import { ChunkManager } from '../packages/server/src/chunks';
import { EntityManager, makeEntity, makeItemDrop } from '../packages/server/src/entities';
import { newPlayer, KEY, type ServerPlayer } from '../packages/server/src/player';

it.each([0, 1, 2])('atravessa terreno visível após expiração com desnível de %i bloco(s)', drop => {
  const server = new GameServer();
  const saved = new Map<number, Uint8Array>();
  server.db.saveChunk = (cx, _cz, bytes) => { saved.set(cx, bytes); };
  server.db.loadChunk = cx => saved.get(cx) ?? null;
  const world = server.world = new ChunkManager(1337, server.db, null);
  server.ents = new EntityManager(world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Caminhante');
  p.yaw = -Math.PI / 2;
  p.z = p.body.z = 8.5;
  p.x = p.body.x = 8.5;
  const damage = vi.spyOn(server, 'damagePlayer');
  const tick = () => {
    world.tick(++server.tick);
    (server as unknown as { tickPlayer(player: ServerPlayer): void }).tickPlayer(p);
  };
  try {
    for (const cx of [0, 1]) {
      const chunk = world.getSync(cx, 0);
      chunk.blocks.fill(B.AIR);
      for (let x = 0; x < 16; x++) {
        chunk.blocks[blockIndex(x, 79 - cx * drop, 8)] = B.STONE;
        chunk.blocks[blockIndex(x, 50, 8)] = B.LAVA_0;
        chunk.blocks[blockIndex(x, 49, 8)] = B.STONE;
      }
      chunk.dirty = true;
      p.sentChunks.add((cx + 32768) * 65536 + 32768);
    }
    world.saveAll()();
    for (let i = 0; i < 420; i++) tick();
    expect(world.get(1, 0)).toBeNull();
    p.keys = KEY.FWD;
    let lowest = p.y;
    for (let i = 0; i < 80; i++) { tick(); lowest = Math.min(lowest, p.y); }
    expect(lowest).toBeCloseTo(80 - drop);
    expect(p.x).toBeGreaterThan(20);
    expect(damage).not.toHaveBeenCalled();
    expect(p.health).toBe(MAX_HEALTH);
  } finally { world.dispose(); }
});

it('não prevê queda nem perde a mira quando o terreno do cliente ainda está em trânsito', async () => {
  const { ClientPlayer } = await import('../packages/client/src/player');
  const { ClientWorld } = await import('../packages/client/src/world');
  const world = new ClientWorld();
  const net = { sendInput: vi.fn() };
  const input = { down: (action: string) => action === 'forward' };
  const player = new ClientPlayer(world, net as unknown as ConstructorParameters<typeof ClientPlayer>[1],
    input as ConstructorParameters<typeof ClientPlayer>[2]);
  Object.assign(player.body, { x: 15.65, z: 8.5, y: 80 });
  player.yaw = -Math.PI / 2;
  for (let cx = 0; cx <= 1; cx++) {
    for (let i = 0; i < 12; i++) player.tick(.05);
    expect(player.body.y).toBe(80);
    expect(player.body.x).toBe(15.65);
    const blocks = new Uint16Array(CHUNK_VOLUME);
    for (let x = 0; x < 16; x++) blocks[blockIndex(x, 79, 8)] = B.STONE;
    world.addChunk(cx, 0, blocks, new Uint8Array(256));
  }
  expect(net.sendInput).toHaveBeenCalledTimes(24);
  player.yaw = .25;
  player.reconcile(16.5, 80, 8.5, 0, 0, 0, 23);
  expect(player.yaw).toBe(.25);
  expect(player.body.x).toBeGreaterThan(16.5);
  expect(player.body.y).toBe(80);
});

it('item solto e criatura domesticada longe de todos não mantêm o terreno; perto de alguém, ele volta antes deles', () => {
  const server = new GameServer();
  server.db.loadChunk = () => null;
  const world = server.world = new ChunkManager(1337, server.db, null);
  const ents = server.ents = new EntityManager(world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Dona');
  server.playerMap.set(p.id, p);
  p.x = p.body.x = 1000;
  const top = world.getSync(0, 0).heights[8 * 16 + 8] + 1;
  const item = makeItemDrop(8.5, top, 8.5, mkStack(B.DIRT)), pet = makeEntity(MOB.LUVAR, 8.5, top, 8.5);
  pet.tameOwner = 'Dona';
  ents.add(item); ents.add(pet);
  const left = item.removeAt! - server.tick;
  const tick = (n: number) => { for (let i = 0; i < n; i++) { world.tick(++server.tick); ents.tick(server.tick); } };
  try {
    tick(500);
    expect(world.has(0, 0)).toBe(false);
    expect([item.x, item.y, pet.x, pet.y, item.removeAt! - server.tick]).toEqual([8.5, top, 8.5, top, left]);
    p.x = p.body.x = 60;
    tick(500);
    expect(world.has(0, 0)).toBe(true);
    expect(item.y).toBeGreaterThan(top - 4);
    expect(pet.y).toBeGreaterThan(top - 20);
    expect(item.removeAt! - server.tick).toBe(left - 500);
    p.x = p.body.x = 1000;
    tick(500);
    expect(world.loadedCount()).toBe(0);
  } finally { world.dispose(); }
});
