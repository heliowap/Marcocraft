import { expect, it, vi } from 'vitest';
import { B, NETHER_X, type WorldGetBlock } from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';
import { EntityManager } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';

function fixture(getBlock: WorldGetBlock) {
  const server = new GameServer();
  const loaded = new Set<string>();
  const edits = new Map<string, number>();
  server.world = {
    get: (x: number, z: number) => loaded.has(`${x},${z}`) ? {} : null,
    getSync: (x: number, z: number) => loaded.add(`${x},${z}`),
    getBlock: (x: number, y: number, z: number) => edits.get(`${x},${y},${z}`) ?? getBlock(x, y, z),
    setBlock: (x: number, y: number, z: number, id: number) => edits.set(`${x},${y},${z}`, id),
  } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const ws = { OPEN: 1, readyState: 1, send() {} } as unknown as ServerPlayer['ws'];
  const p = newPlayer(1, ws, 'Jogador');
  const internal = server as unknown as {
    tickPlayer(p: ServerPlayer): void;
    tickSurvival(p: ServerPlayer, dt: number): void;
    teleportPortal(p: ServerPlayer): void;
  };
  return { server, p, loaded, internal };
}

it.each([false, true])('só aplica dano de uma queda longa sem água (água=%s)', water => {
  const { server, p, internal } = fixture((_x, y) => y < 60 ? B.STONE : water && y < 63 ? B.WATER_0 : B.AIR);
  p.body.y = p.y = 72;
  const hurt = vi.spyOn(server, 'damagePlayer');
  for (let i = 0; i < 100; i++) { server.tick++; internal.tickPlayer(p); }
  const falls = hurt.mock.calls.filter(([, , cause]) => cause === 'queda');
  expect(falls).toHaveLength(water ? 0 : 1);
  expect(p.y).toBeCloseTo(60);
  expect(p.fallStartY).toBeUndefined();
});

it('sufoca ao ficar embutido em pedra e não ao tocar a borda ou o vidro', () => {
  let block: number = B.STONE;
  const { server, p, internal } = fixture((_x, y) => y === 61 ? block : B.AIR);
  const hurt = vi.spyOn(server, 'damagePlayer');
  p.body.y = p.y = 60.37;
  internal.tickSurvival(p, 0.05);
  p.body.y = p.y = 60;
  block = B.GLASS;
  internal.tickSurvival(p, 0.05);
  expect(hurt).not.toHaveBeenCalled();
  block = B.STONE;
  internal.tickSurvival(p, 0.05);
  expect(hurt).toHaveBeenCalledTimes(1);
  expect(hurt).toHaveBeenCalledWith(p, 1, 'sufocamento');
});

it('respawn sem cama usa a altura do chão e /tp carrega a área e zera a queda', () => {
  const { server, p, loaded, internal } = fixture((_x, y) => y < 60 ? B.STONE : B.AIR);
  server.spawn = { x: 8.5, y: 60, z: 8.5 };
  p.bedX = 40; p.bedY = 70; p.bedZ = 40;
  p.fallStartY = 140;
  p.body.vy = p.vy = -20;
  p.dead = true;
  server.respawn(p);
  expect([p.x, p.y, p.z, p.vy, p.body.vy]).toEqual([8.5, 60, 8.5, 0, 0]);
  expect(p.fallStartY).toBeUndefined();
  expect(server.teleportPlayer(p, 1e30, 70, 0)).toBe(false);
  expect(server.teleportPlayer(p, 16, 56, 8.5)).toBe(false);
  p.fallStartY = 140;
  expect(server.teleportPlayer(p, 16, 60, 8.5)).toBe(true);
  expect(loaded.has('0,0') && loaded.has('1,0')).toBe(true);
  internal.tickPlayer(p);
  expect(p.y).toBe(60);
  expect(p.health).toBe(20);
});

it('portal usa a parte de baixo de um portal existente e zera a queda', () => {
  const { p, internal } = fixture((x, y, z) => x === NETHER_X + 1 && z === 0
    ? y === 35 ? B.OBSIDIANA : y >= 36 && y <= 38 ? B.PORTAL : B.AIR
    : y < 31 ? B.STONE : B.AIR);
  p.body.y = p.y = 64;
  p.fallStartY = 100;
  internal.teleportPortal(p);
  expect([p.x, p.y, p.z]).toEqual([NETHER_X + 1.5, 36, 0.5]);
  expect(p.portalT).toBe(-60);
  expect(p.fallStartY).toBeUndefined();
});
