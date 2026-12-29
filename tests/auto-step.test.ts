import { expect, it } from 'vitest';
import { B, PLAYER_HEIGHT, PLAYER_WIDTH, stepPlayer, type PhysicsBody, type WorldGetBlock } from '@marcocraft/shared';
import { ClientPlayer } from '../packages/client/src/player';
import { EntityManager } from '../packages/server/src/entities';
import { KEY, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

const step: WorldGetBlock = (x, y) => y === 0 || (x === 1 && y === 1) ? B.STONE : B.AIR;
const press = (get: WorldGetBlock, body: PhysicsBody, keys: number) =>
  stepPlayer(body, { keys, yaw: 0, hunger: 20 }, get).body;

function walker(changes: Partial<PhysicsBody> = {}): PhysicsBody {
  return {
    x: 0.65, y: 1, z: 0.65, width: PLAYER_WIDTH, height: PLAYER_HEIGHT,
    vx: 4, vy: 0, vz: 0, onGround: true, flying: false, inWater: false,
    onLadder: false, noClip: false, wasInWater: false, ...changes,
  };
}

it('sobe o mesmo degrau ao andar no cliente e no servidor', () => {
  const world = { get: () => ({}), getBlock: step };
  const server = new GameServer();
  server.world = world as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const player = newPlayer(1, {} as ServerPlayer['ws'], 'Teste');
  player.body = walker();
  player.keys = KEY.RIGHT;
  const simulatedServer = server as unknown as { tickPlayer(p: ServerPlayer): void };

  const input = { down: (key: string) => key === 'right' };
  const client = new ClientPlayer(world as ConstructorParameters<typeof ClientPlayer>[0],
    {} as ConstructorParameters<typeof ClientPlayer>[1], input as ConstructorParameters<typeof ClientPlayer>[2]);
  client.body = walker();

  simulatedServer.tickPlayer(player);
  client.tick(0.05, false);
  expect(player.body.y).toBe(2);
  expect(player.body.onGround).toBe(true);
  expect(player.body.vy).toBe(0);
  expect(client.body).toEqual(player.body);
});

it.each([
  { reason: 'parede de dois blocos', get: (x: number, y: number, z: number) => x === 1 && y === 2 ? B.STONE : step(x, y, z) },
  { reason: 'teto baixo na subida', get: (x: number, y: number, z: number) => x === 0 && y === 3 ? B.STONE : step(x, y, z) },
  { reason: 'teto baixo sobre o degrau', get: (x: number, y: number, z: number) => x === 1 && y === 3 ? B.STONE : step(x, y, z) },
])('não sobe com $reason', ({ get }) => {
  const player = press(get, walker(), KEY.RIGHT);
  expect(player.x).toBeCloseTo(0.7);
  expect(player.y).toBe(1);
  expect(player.vx).toBe(0);
});

it('não sobe agachado ou em voo', () => {
  const crouching = press(step, walker(), KEY.RIGHT | KEY.SNEAK);
  expect(crouching.y).toBe(1);
  expect(crouching.x).toBeCloseTo(0.7);

  const flying = press(step, walker({ flying: true, y: 1.4, onGround: false }), KEY.RIGHT);
  expect(flying.y).toBe(1.4);
  expect(flying.x).toBeCloseTo(0.7);
});

it('espera um passo completo no chão antes de subir ao aterrissar junto ao degrau', () => {
  const falling = press(step, walker({ y: 1.04, vy: -2, onGround: false }), KEY.RIGHT);
  expect(falling.y).toBe(1);
  expect(falling.x).toBeCloseTo(0.7);
  expect(falling.onGround).toBe(true);
  expect(press(step, falling, KEY.RIGHT).y).toBe(2);
});

it('não soma dois degraus no mesmo passo ao andar em diagonal', () => {
  const stairs: WorldGetBlock = (x, y, z) => y === 0 || (x === 1 && (y === 1 || (z === 1 && y === 2))) ? B.STONE : B.AIR;
  const diagonal = press(stairs, walker({ vz: 4 }), KEY.RIGHT | KEY.BACK);
  expect(diagonal.y).toBe(2);
  expect(diagonal.x).toBeGreaterThan(0.8);
  expect(diagonal.z).toBeCloseTo(0.7);
});
