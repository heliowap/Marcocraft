import { expect, it } from 'vitest';
import {
  B, MOB, MOBS, PLAYER_KEYS as K, PLAYER_HEIGHT, PLAYER_WIDTH,
  MOUNT_SPEED, sunAngle, TICK_RATE,
  stepPlayer, type PhysicsBody, type WorldGetBlock,
} from '@marcocraft/shared';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

const floor: WorldGetBlock = (_x, y) => y < 60 ? B.STONE : B.AIR;
const air: WorldGetBlock = () => B.AIR;

function mountBody(changes: Partial<PhysicsBody> = {}): PhysicsBody {
  return {
    x: 0.5, y: 70.5, z: 0.5, vx: 0, vy: 0, vz: 0, width: PLAYER_WIDTH, height: PLAYER_HEIGHT,
    onGround: false, flying: true, inWater: false, onLadder: false, noClip: false, wasInWater: false,
    ...changes,
  };
}
const seatInput = (keys: number, yaw = 0) => ({ keys, yaw, hunger: 20, seat: 1.1 });

it('montaria acelera em vários ticks até a velocidade de cruzeiro, freia ao soltar e dissipa antes de inverter', () => {
  let b = mountBody();
  const step = (keys: number, yaw = 0) => {
    const r = stepPlayer(b, seatInput(keys, yaw), air).body;
    b = r;
    return r;
  };
  const first = step(K.FWD).vz;
  expect(Math.abs(first)).toBeGreaterThan(0);
  expect(Math.abs(first)).toBeLessThan(MOUNT_SPEED);
  for (let i = 0; i < 60; i++) step(K.FWD);
  expect(Math.hypot(b.vx, b.vz)).toBeCloseTo(MOUNT_SPEED, 1);
  expect(b.vy).toBe(0);

  // Soltar freia até o repouso, sem salto instantâneo.
  const vBefore = Math.hypot(b.vx, b.vz);
  const afterRelease = step(0);
  expect(Math.hypot(afterRelease.vx, afterRelease.vz)).toBeLessThan(vBefore);
  expect(Math.hypot(afterRelease.vx, afterRelease.vz)).toBeGreaterThan(0);
  for (let i = 0; i < 120; i++) step(0);
  expect(Math.hypot(b.vx, b.vz)).toBeLessThan(0.01);

  // Inverter: passa pelo zero antes de ganhar velocidade no sentido oposto.
  for (let i = 0; i < 60; i++) step(K.FWD); // yaw 0 -> -Z
  expect(b.vz).toBeLessThan(-1);
  const backwards = step(K.BACK);
  expect(backwards.vz).toBeLessThan(0); // ainda não inverteu no primeiro tick
  let crossedZero = false;
  for (let i = 0; i < 120; i++) {
    const before = b.vz;
    step(K.BACK);
    if (before < 0 && b.vz >= 0) crossedZero = true;
  }
  expect(crossedZero).toBe(true);
  expect(b.vz).toBeGreaterThan(0);
  expect(Math.hypot(b.vx, b.vz)).toBeCloseTo(MOUNT_SPEED, 1);
});

it('montaria não ganha bônus diagonal, não acelera com subir+descer juntos e para no ar', () => {
  const speedOf = (keys: number, yaw = 0) => {
    let b = mountBody();
    for (let i = 0; i < 80; i++) b = stepPlayer(b, seatInput(keys, yaw), air).body;
    return Math.hypot(b.vx, b.vz);
  };
  const forward = speedOf(K.FWD);
  expect(speedOf(K.FWD | K.RIGHT)).toBeCloseTo(forward, 2);
  expect(speedOf(K.FWD | K.RIGHT, Math.PI / 4)).toBeCloseTo(forward, 2);

  let b = mountBody();
  for (let i = 0; i < 20; i++) b = stepPlayer(b, seatInput(K.JUMP), air).body;
  expect(b.y).toBeGreaterThan(71);
  expect(b.vy).toBeGreaterThan(0);
  const vyUp = b.vy;
  for (let i = 0; i < 20; i++) b = stepPlayer(b, seatInput(K.JUMP | K.SNEAK), air).body;
  expect(b.vy).toBe(0);
  expect(b.vy).toBeLessThan(vyUp);
  const y = b.y;
  for (let i = 0; i < 40; i++) b = stepPlayer(b, seatInput(0), air).body;
  expect(b.y).toBeCloseTo(y, 5);
  expect(b.vy).toBe(0);
  expect(Math.hypot(b.vx, b.vz)).toBe(0);
});

it('colisão da montaria cobre os três eixos, sem penetrar nem sobrar velocidade', () => {
  // Teto e chão com o corpo + assento (2,9 blocos de altura).
  const cave: WorldGetBlock = (_x, y) => y < 60 || y >= 63 ? B.STONE : B.AIR;
  let b = mountBody({ y: 61.1, onGround: false });
  for (let i = 0; i < 40; i++) b = stepPlayer(b, seatInput(K.JUMP), cave).body;
  expect(b.y + b.height).toBeLessThanOrEqual(63);
  expect(b.y - 1.1).toBeGreaterThanOrEqual(60);
  expect(b.vy).toBe(0);
  for (let i = 0; i < 40; i++) b = stepPlayer(b, seatInput(K.SNEAK), cave).body;
  expect(b.y - 1.1).toBeGreaterThanOrEqual(60);
  expect(b.vy).toBe(0);

  // Paredes nos eixos X e Z: para na face e zera a velocidade do eixo bloqueado.
  for (const axis of ['x', 'z'] as const) {
    const wall: WorldGetBlock = (x, _y, z) => (axis === 'x' ? x === 2 : z === 2) ? B.STONE : B.AIR;
    let m = mountBody({ y: 70.5 });
    const keys = axis === 'x' ? K.RIGHT : K.BACK;
    for (let i = 0; i < 80; i++) m = stepPlayer(m, seatInput(keys), wall).body;
    expect(m[axis]).toBeCloseTo(axis === 'x' ? 2 - PLAYER_WIDTH / 2 : 2 - PLAYER_WIDTH / 2, 4);
    expect(m[axis === 'x' ? 'vx' : 'vz']).toBe(0);
    expect(m.y).toBeCloseTo(70.5, 5);
  }
});

it('desmontar em altitude na Sobrevivência continua sujeito a dano de queda', () => {
  const server = new GameServer();
  server.world = { get: () => ({}), has: () => true, lightAt: () => ({ sky: 15, blk: 0 }), getBlock: floor } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: 0.5, y: 70, z: 0.5, gamemode: 0 });
  Object.assign(p.body, { x: 0.5, y: 70, z: 0.5 });
  server.playerMap.set(p.id, p);
  const mob = makeEntity(MOB.PIRRE, 0.5, 69, 0.5);
  server.ents.add(mob);
  expect(server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
  let fell = 0;
  const orig = server.damagePlayer.bind(server);
  server.damagePlayer = (target, dmg, cause, ...rest) => {
    if (cause === 'queda') fell += dmg;
    return orig(target, dmg, cause, ...rest);
  };
  expect(server.dismountPlayer(p)).toBe(true);
  for (let i = 0; i < 120; i++) {
    server.tick++;
    (server as unknown as { tickPlayer(p: ServerPlayer): void }).tickPlayer(p);
  }
  expect(fell).toBeGreaterThan(0);
  expect(p.y).toBeCloseTo(60, 2);
});

it('IA terrestre tem intenção separada da inércia: acelera, freia e preserva o recuo', () => {
  const server = new GameServer();
  server.world = { get: () => ({}), has: () => true, lightAt: () => ({ sky: 15, blk: 0 }), getBlock: floor } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: 0.5, y: 60, z: 2.5 }); Object.assign(p.body, { x: 0.5, y: 60, z: 2.5 });
  server.playerMap.set(p.id, p);
  const mob = makeEntity(MOB.VUVU, 0.5, 60, 0.5);
  mob.aiState = 'wander'; mob.wanderX = 30.5; mob.wanderZ = 0.5; mob.wanderAt = Infinity;
  server.ents.add(mob);
  const run = (n: number) => { for (let i = 0; i < n; i++) server.ents.tick(++server.tick); };
  run(1);
  const v1 = Math.hypot(mob.body.vx, mob.body.vz);
  expect(v1).toBeGreaterThan(0);
  expect(v1).toBeLessThan(MOBS[MOB.VUVU].speed * 0.9);
  run(20);
  expect(Math.hypot(mob.body.vx, mob.body.vz)).toBeCloseTo(MOBS[MOB.VUVU].speed, 1);

  // Ao chegar ao destino, a intenção para e a inércia freia em alguns ticks.
  mob.wanderX = mob.x; mob.wanderZ = mob.z;
  run(1);
  const vStop = Math.hypot(mob.body.vx, mob.body.vz);
  expect(vStop).toBeGreaterThan(0);
  expect(vStop).toBeLessThan(MOBS[MOB.VUVU].speed);
  run(20);
  expect(Math.hypot(mob.body.vx, mob.body.vz)).toBeLessThan(0.02);

  // Recuo continua empurrando mesmo com a IA querendo parar.
  mob.aiState = 'idle'; mob.wanderAt = Infinity;
  mob.push = { vx: 4, vz: 0 };
  mob.body.onGround = false;
  mob.body.y = 62;
  server.ents.tick(++server.tick);
  expect(mob.body.vx).toBeCloseTo(4, 2);
});

it('sol e lua percorrem o mesmo ciclo de 24.000 ticks sem degenerar no zênite nem no horizonte', () => {
  for (const t of [0, 3000, 6000, 9000, 12000, 15000, 18000, 21000, 23999, 24000]) {
    const a = sunAngle(t), b = sunAngle((t + 1) % 24000);
    const dir = (angle: number) => [Math.cos(angle), Math.sin(angle), 0] as const;
    const [ax, ay] = dir(a), [bx, by] = dir(b);
    expect(Math.hypot(ax, ay)).toBeCloseTo(1, 10);
    // Passos de 1 tick são suaves, inclusive na virada do dia.
    expect(Math.hypot(ax - bx, ay - by)).toBeLessThan(0.02);
    // O referencial da Lua (cruz com Z) nunca degenera, pois o astro está no plano XY.
    const moon = [-ax, -ay, 0];
    const cross = [-moon[1], moon[0], 0];
    expect(Math.hypot(...cross)).toBeCloseTo(1, 10);
  }
  expect(sunAngle(24000)).toBeCloseTo(sunAngle(0), 10);
  expect(sunAngle(18000)).toBeCloseTo(Math.PI * 1.5, 10);
  expect(TICK_RATE * 0.05).toBe(1);
});
