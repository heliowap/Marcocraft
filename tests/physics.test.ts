import { expect, it } from 'vitest';
import { B, TERMINAL_VELOCITY, stepBody, stepPlayer, PLAYER_KEYS, type PhysicsBody, type WorldGetBlock } from '@marcocraft/shared';

function body(changes: Partial<PhysicsBody> = {}): PhysicsBody {
  return {
    x: 0.5, y: 1, z: 0.5, vx: 0, vy: 0, vz: 0, width: 0.6, height: 1.8,
    onGround: false, flying: false, inWater: false, onLadder: false, noClip: false, wasInWater: false,
    ...changes,
  };
}

const cave: WorldGetBlock = (_x, y) => y === 0 ? B.STONE : y === -2 ? B.LAVA_0 : B.AIR;

it.each([{ dt: 0.075, height: 1.8 }, { dt: 0.05, height: 0.6 }])(
  'faz o corpo de $height parar sobre a laje antes da lava, mesmo a velocidade terminal (dt=$dt)',
  ({ dt, height }) => {
    const falling = body({ y: 1.1, vy: -TERMINAL_VELOCITY, height });
    stepBody(cave, falling, dt, 0, 0);
    expect(falling.y).toBe(1);
    expect(falling.vy).toBe(0);
    expect(falling.onGround).toBe(true);
  },
);

it('permite andar na laje sem prender os pés ou afundar na caverna', () => {
  const walking = body();
  for (let i = 0; i < 80; i++) stepBody(cave, walking, 0.05, 4, 1);
  expect(walking.x).toBeGreaterThan(10);
  expect(walking.z).toBeGreaterThan(2);
  expect(walking.y).toBeCloseTo(1);
  expect(walking.onGround).toBe(true);
});

it.each(['x', 'z'] as const)('para na primeira parede estreita do eixo %s nos dois sentidos', axis => {
  for (const direction of [1, -1]) {
    const plane = direction > 0 ? 2 : -2;
    const get: WorldGetBlock = (x, _y, z) => (axis === 'x' ? x : z) === plane ? B.STONE : B.AIR;
    const velocity = axis === 'x' ? 'vx' : 'vz';
    const fast = body({ flying: true, [velocity]: 30 * direction });
    stepBody(get, fast, 0.2, fast.vx, fast.vz);
    expect(fast[axis]).toBeCloseTo(direction > 0 ? 1.7 : -0.7);
    expect(fast[velocity]).toBe(0);
  }
});

it('para no lado inferior do primeiro teto quando sobe depressa', () => {
  const rising = body({ vy: 40 });
  stepBody((_x, y) => y === 4 || y === 6 ? B.STONE : B.AIR, rising, 0.15, 0, 0);
  expect(rising.y).toBeCloseTo(2.2);
  expect(rising.vy).toBe(0);
  expect(rising.onGround).toBe(false);
});

it('não sobe um bloco inteiro ao andar e mantém apoio ao parar contra a face', () => {
  const blocked = body({ x: 0.6 });
  stepBody((x, y) => y === 0 || (x === 1 && y === 1) ? B.STONE : B.AIR, blocked, 0.1, 4, 0);
  expect(blocked.x).toBeCloseTo(0.7);
  expect(blocked.y).toBe(1);
  expect(blocked.onGround).toBe(true);
});

// Como no Java, o contato é o da descida, feita antes do deslocamento lateral: ele acaba um tick depois da borda.
it('perde contato no tick seguinte ao da borda e não pula no ar', () => {
  const ledge: WorldGetBlock = (x, y) => x === 0 && y === 0 ? B.STONE : B.AIR;
  const right = { keys: PLAYER_KEYS.RIGHT, yaw: 0, hunger: 20 };
  let walking = stepPlayer(body({ x: 1.2, vx: 5, onGround: true }), right, ledge).body;
  expect(walking.y).toBe(1);
  walking = stepPlayer(walking, right, ledge).body;
  expect(walking.onGround).toBe(false);
  walking = stepPlayer(walking, { ...right, keys: PLAYER_KEYS.RIGHT | PLAYER_KEYS.JUMP }, ledge).body;
  expect(walking.y).toBeLessThan(1);
  expect(walking.vy).toBeLessThan(0);
});

it('agachado para na borda mesmo com chão um bloco abaixo', () => {
  const ledge: WorldGetBlock = (x, y) => y === -1 || (x === 0 && y === 0) ? B.STONE : B.AIR;
  let sneaking = body({ x: 0.9, vx: 4, onGround: true });
  for (let i = 0; i < 60; i++) {
    sneaking = stepPlayer(sneaking, { keys: PLAYER_KEYS.RIGHT | PLAYER_KEYS.SNEAK, yaw: 0, hunger: 20 }, ledge).body;
  }
  // A caixa tem 0,6 de largura: o último apoio fica com o centro em 1,3.
  expect(sneaking.x).toBeGreaterThan(1.2);
  expect(sneaking.x).toBeLessThanOrEqual(1.3);
  expect(sneaking.y).toBe(1);
  expect(sneaking.onGround).toBe(true);
});
