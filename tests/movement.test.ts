import { expect, it } from 'vitest';
import { B, PLAYER_KEYS as K, stepPlayer, type PhysicsBody, type WorldGetBlock } from '@marcocraft/shared';

function body(changes: Partial<PhysicsBody> = {}): PhysicsBody {
  return {
    x: 0.5, y: 1, z: 0.5, vx: 0, vy: 0, vz: 0, width: 0.6, height: 1.8,
    onGround: true, flying: false, inWater: false, onLadder: false, noClip: false, wasInWater: false, ...changes,
  };
}
type Extra = Partial<Parameters<typeof stepPlayer>[1]>;

function run(get: WorldGetBlock, start: PhysicsBody, keys: number, ticks: number, extra: Extra = {}) {
  let step = stepPlayer(start, { keys, yaw: 0, hunger: 20, ...extra }, get);
  const track = [step];
  while (track.length < ticks) track.push(step = stepPlayer(step.body, { keys, yaw: 0, hunger: 20, ...extra }, get));
  return track;
}
/** Velocidade média em blocos/s depois de estabilizar. */
function speed(get: WorldGetBlock, keys: number, start = body(), extra: Extra = {}) {
  const track = run(get, start, keys, 480, extra).slice(240);
  return track.reduce((sum, step) => sum + step.distance, 0) / track.length * 20;
}

const ground = (id: number): WorldGetBlock => (_x, y) => y <= 0 ? id : B.AIR;
const filled = (id: number): WorldGetBlock => (_x, y) => y <= 0 ? B.STONE : id;
const stone = ground(B.STONE);
const ladder: WorldGetBlock = (_x, _y, z) => z < 0 ? B.STONE : z === 0 ? B.LADDER : B.AIR;
const onLadder = body({ y: 50, z: 0.35, onGround: false });

// minecraft.wiki/w/Walking#Speed, /Sprinting#Usage, /Swimming#Sprint-swimming e /Flying.
it.each([
  ['S-01 andar', stone, K.FWD, 4.317],
  ['S-02 correr', stone, K.FWD | K.SPRINT, 5.612],
  ['S-16 andar na água', filled(B.WATER_0), K.FWD, 1.96],
  ['S-16 nadar correndo', filled(B.WATER_0), K.FWD | K.SPRINT, 3.918],
  ['S-17 lava', filled(B.LAVA_0), K.FWD, 0.784],
  ['S-17 não corre na lava', filled(B.LAVA_0), K.FWD | K.SPRINT, 0.784],
  ['gelo', ground(B.ICE), K.FWD, 4.157],
  ['S-18 areia de alma', ground(B.AREIA_ALMA), K.FWD, 2.508],
])('%s', (_name, get, keys, expected) => {
  expect(speed(get, keys)).toBeCloseTo(expected, 2);
});

it('S-09: corrida com pulo tem média de 7,127 m/s', () => {
  expect(Math.abs(speed(stone, K.FWD | K.SPRINT | K.JUMP) - 7.127)).toBeLessThan(0.05);
});

it('S-05: agachado anda a cerca de 1,3 m/s', () => {
  expect(speed(stone, K.FWD | K.SNEAK)).toBeCloseTo(1.3, 1);
});

it('S-08: o pulo sobe 1,2522 bloco', () => {
  const heights = run(stone, body(), K.JUMP, 12).map(step => step.body.y - 1);
  expect(heights[0]).toBeCloseTo(0.42);
  expect(Math.max(...heights)).toBeCloseTo(1.2522, 4);
});

it('S-13/S-14: voa a 10,92 m/s e desliza alguns blocos ao soltar', () => {
  const air = body({ y: 20, flying: true, onGround: false });
  expect(speed(stone, K.FWD, air)).toBeCloseTo(10.92, 2);
  const cruising = run(stone, air, K.FWD, 200).at(-1)!.body;
  const glide = cruising.z - run(stone, cruising, 0, 200).at(-1)!.body.z;
  expect(glide).toBeGreaterThan(2);
  expect(glide).toBeLessThan(8);
});

it('S-19: escada sobe a 2,35, desce no máximo a 3 e anda de lado a 3 blocos/s', () => {
  const perSecond = (keys: number) => {
    const track = run(ladder, onLadder, keys, 60);
    return track[59].body.y - track[39].body.y;
  };
  expect(perSecond(K.FWD)).toBeCloseTo(2.35, 1);
  expect(perSecond(0)).toBeCloseTo(-3);
  expect(perSecond(K.SNEAK)).toBeCloseTo(0);
  expect(run(ladder, onLadder, K.LEFT, 40)[39].distance * 20).toBeCloseTo(3);
});

it('S-04: bater de frente encerra a corrida; raspar a parede a menos de 8 graus não', () => {
  const wall: WorldGetBlock = (_x, y, z) => y <= 0 || z < -3 ? B.STONE : B.AIR;
  const track = run(wall, body(), K.FWD | K.SPRINT, 40);
  expect(track[2].sprinting).toBe(true);
  expect(track[39].sprinting).toBe(false);

  const corridor: WorldGetBlock = (x, y) => y <= 0 || x > 0 ? B.STONE : B.AIR;
  const beside = body({ x: 0.7 });
  const degrees = (n: number) => ({ yaw: -n * Math.PI / 180 });
  expect(run(corridor, beside, K.FWD | K.SPRINT, 40, degrees(5))[39].sprinting).toBe(true);
  expect(run(corridor, beside, K.FWD | K.SPRINT, 40, degrees(20))[39].sprinting).toBe(false);
});

it('S-04/S-73: comer impede a corrida e desacelera', () => {
  const step = run(stone, body(), K.FWD | K.SPRINT, 60, { using: true })[59];
  expect(step.sprinting).toBe(false);
  expect(step.distance * 20).toBeLessThan(1);
});

it('S-16: nadando tem 0,6 de altura, passa em vão de um bloco e não para ao bater', () => {
  // Túnel de um bloco de altura, cheio de água, depois de um tanque.
  const get: WorldGetBlock = (_x, y, z) => z > -4 ? (y <= 0 ? B.STONE : B.WATER_0) : z > -20 && y === 2 ? B.WATER_0 : B.STONE;
  const track = run(get, body({ y: 2.2, onGround: false }), K.FWD | K.SPRINT, 300);
  expect(track[20].swimming).toBe(true);
  expect(track[20].body.height).toBe(0.6);
  expect(track[299].body.z).toBeLessThan(-18);
  expect(track[299].swimming).toBe(true);
  // Parado no túnel continua rastejando: não há espaço para levantar.
  expect(run(get, track[299].body, 0, 5)[4].body.height).toBe(0.6);
});

it('S-15: agachar afunda mais depressa', () => {
  const sea: WorldGetBlock = (_x, y) => y <= -30 ? B.STONE : y < 0 ? B.WATER_0 : B.AIR;
  const depth = (keys: number) => run(sea, body({ y: -2, onGround: false }), keys, 40)[39].body.y;
  expect(depth(K.SNEAK)).toBeLessThan(depth(0) - 2);
});

it('S-77: exaustão por metro e por pulo', () => {
  const total = (get: WorldGetBlock, keys: number, ticks: number) => {
    const track = run(get, body(), keys, ticks);
    return { exhaustion: track.reduce((n, s) => n + s.exhaustion, 0), meters: track.reduce((n, s) => n + s.distance, 0) };
  };
  expect(total(stone, K.FWD, 100).exhaustion).toBe(0);
  expect(total(stone, K.JUMP, 1).exhaustion).toBe(0.05);
  expect(total(stone, K.FWD | K.SPRINT | K.JUMP, 1).exhaustion).toBeCloseTo(0.2);
  const sprint = total(stone, K.FWD | K.SPRINT, 100);
  expect(sprint.exhaustion).toBeCloseTo(sprint.meters * 0.1);
  const swim = total(filled(B.WATER_0), K.FWD, 100);
  expect(swim.exhaustion).toBeCloseTo(swim.meters * 0.01);
});
