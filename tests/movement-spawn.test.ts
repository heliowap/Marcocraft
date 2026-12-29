import { expect, it } from 'vitest';
import { B, TerrainGen, blockIndex, isCollidable, isFluid, moveRelative } from '@marcocraft/shared';
import { GameServer, findInitialSpawn } from '../packages/server/src/server';
import { EntityManager } from '../packages/server/src/entities';
import { GM, KEY, newPlayer } from '../packages/server/src/player';
import { ClientPlayer } from '../packages/client/src/player';
import type { ServerPlayer } from '../packages/server/src/player';

it.each([0, 45, 90, 135, 180, 225, 270, 315])('alinha frente e direita a %i° no servidor e no cliente', degrees => {
  const yaw = degrees * Math.PI / 180;
  const world = { get: () => ({}), getBlock: () => B.AIR };
  const server = new GameServer();
  server.world = world as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const player = newPlayer(1, {} as ServerPlayer['ws'], 'Teste');
  player.gamemode = GM.CRIATIVO;
  player.body.flying = true;
  player.yaw = yaw;
  player.keys = KEY.FWD | KEY.RIGHT;
  const authority = server as unknown as { tickPlayer(p: ServerPlayer): void };
  authority.tickPlayer(player);

  const input = { down: (name: string) => name === 'forward' || name === 'right' };
  const client = new ClientPlayer(world as ConstructorParameters<typeof ClientPlayer>[0],
    {} as ConstructorParameters<typeof ClientPlayer>[1], input as ConstructorParameters<typeof ClientPlayer>[2]);
  client.body.flying = true;
  client.yaw = yaw;
  const [lookX, , lookZ] = client.lookDir();
  const expectedX = (lookX - lookZ) / Math.SQRT2;
  const expectedZ = (lookZ + lookX) / Math.SQRT2;
  const serverSpeed = Math.hypot(player.vx, player.vz);
  expect(player.vx / serverSpeed).toBeCloseTo(expectedX);
  expect(player.vz / serverSpeed).toBeCloseTo(expectedZ);

  client.tick(0.05, false);
  const vx = client.body.vx, vz = client.body.vz;
  expect(vx / Math.hypot(vx, vz)).toBeCloseTo(expectedX);
  expect(vz / Math.hypot(vx, vz)).toBeCloseTo(expectedZ);
  client.pending.push({ seq: 1, dt: 0.05, keys: KEY.FWD | KEY.RIGHT, yaw, pitch: 0 });
  client.reconcile(10, 80, 10, 0, 0, 0, 0);
  expect(client.body.vx).toBeCloseTo(vx);
  expect(client.body.vz).toBeCloseTo(vz);
});

it('normaliza diagonais, preserva as quatro direções e cancela teclas opostas', () => {
  expect(moveRelative(0, 0, -1, 1)).toEqual([0, -1]);
  expect(moveRelative(0, 0, 1, 1)).toEqual([0, 1]);
  expect(moveRelative(0, -1, 0, 1)).toEqual([-1, 0]);
  expect(moveRelative(0, 1, 0, 1)).toEqual([1, 0]);
  expect(Math.hypot(...moveRelative(0, 1, 1, 2))).toBeCloseTo(2);
  expect(moveRelative(Math.PI / 2, 0, 0, 1)).toEqual([0, 0]);
});

it('escolhe uma área central, aberta e seca no terreno da seed 1337', () => {
  const gen = new TerrainGen(1337);
  const chunks = new Map<string, ReturnType<TerrainGen['generate']>>();
  const world = {
    getSync(cx: number, cz: number) {
      const key = `${cx},${cz}`;
      if (!chunks.has(key)) chunks.set(key, gen.generate(cx, cz));
    },
    getBlock(x: number, y: number, z: number) {
      const chunk = chunks.get(`${Math.floor(x / 16)},${Math.floor(z / 16)}`)!;
      return chunk.blocks[blockIndex(x & 15, y, z & 15)];
    },
    setBlock() { throw new Error('O terreno natural da seed deve bastar.'); },
  };
  const spawn = findInitialSpawn(world);
  expect(spawn.x % 1).toBe(0.5);
  expect(spawn.z - Math.floor(spawn.z)).toBe(0.5);
  expect(Math.hypot(spawn.x - 8, spawn.z - 8)).toBeLessThan(48);
  expect(isCollidable(world.getBlock(Math.floor(spawn.x), spawn.y - 1, Math.floor(spawn.z)))).toBe(true);
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = 0; dy < 2; dy++) {
        const id = world.getBlock(Math.floor(spawn.x) + dx, spawn.y + dy, Math.floor(spawn.z) + dz);
        expect(isCollidable(id) || !!isFluid(id)).toBe(false);
      }
    }
  }
});
