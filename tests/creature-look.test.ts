import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { B, ENTITY_RIDDEN, LEGACY_MOBS, LEGACY_SPECIES, MOB, MOBS } from '@marcocraft/shared';
import { setAtlasCanvas } from '../packages/client/src/atlas.js';
import { EntityView } from '../packages/client/src/entities.js';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { NECK, gaze, type Gaze } from '../packages/server/src/gaze';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

beforeEach(() => {
  const canvas = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) });
  vi.stubGlobal('document', { createElement: canvas });
  setAtlasCanvas(canvas() as never);
});
afterEach(() => { vi.unstubAllGlobals(); });

const ahead: Gaze = { yaw: 0, headYaw: 0, pitch: 0 };
const settle = (from: Gaze, target: Parameters<typeof gaze>[1], still: boolean) => {
  let g = from;
  for (let i = 0; i < 100; i++) g = gaze(g, target, still);
  return g;
};

it('S-91: a cabeça chega aos poucos ao alvo e volta para a frente sem ele', () => {
  const first = gaze(ahead, { dx: 1, dy: 0, dz: 1 }, false);
  expect(first.headYaw).toBeLessThan(Math.PI / 4);
  const g = settle(ahead, { dx: 1, dy: 1, dz: 1 }, false);
  expect(g.yaw).toBe(0);
  expect(g.headYaw).toBeCloseTo(Math.PI / 4);
  expect(g.pitch).toBeCloseTo(Math.atan2(1, Math.SQRT2));
  const back = settle(g, null, false);
  expect(back.headYaw).toBeCloseTo(0);
  expect(back.pitch).toBeCloseTo(0);
});

it('S-91: com o alvo atrás, a parada vira o corpo e a que anda olha em frente', () => {
  const behind = { dx: .01, dy: 0, dz: -1 };
  const still = settle(ahead, behind, true);
  expect(Math.PI - still.headYaw).toBeCloseTo(.01, 1);
  expect(still.headYaw - still.yaw).toBeCloseTo(NECK);
  expect(settle(ahead, behind, false).headYaw).toBeCloseTo(0);
});

it('S-91: a cabeça nunca passa do pescoço, mesmo quando o corpo vira de repente ou dá voltas', () => {
  for (const yaw of [3, -3, 7, -40]) {
    const g = gaze({ yaw, headYaw: 0, pitch: 0 }, { dx: 0, dy: 0, dz: 1 }, false);
    expect(Math.abs(g.headYaw - g.yaw)).toBeLessThanOrEqual(NECK + 1e-9);
  }
});

function meadow(kind: number) {
  const server = new GameServer();
  server.world = { get: () => ({}), has: () => true, lightAt: () => ({ sky: 15, blk: 0 }), getBlock: (_x: number, y: number) => y < 60 ? B.STONE : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  const place = (x: number, z: number) => { Object.assign(p, { x, y: 60, z }); Object.assign(p.body, { x, y: 60, z }); };
  place(3, 3);
  server.playerMap.set(1, p);
  const mob = makeEntity(kind, 0, 60, 0);
  mob.wanderAt = Infinity;
  server.ents.add(mob);
  return { server, p, mob, place, run: () => { for (let i = 1; i < 60; i++) server.ents.tick(i); } };
}

it('S-91: sem perseguir, a criatura olha para o jogador a até 8 blocos', () => {
  const { mob, place, run } = meadow(MOB.VUVU);
  run();
  expect(mob.aiState).toBe('idle');
  expect(mob.headYaw).toBeCloseTo(Math.PI / 4, 1);
  expect(mob.pitch).toBeGreaterThan(0);
  place(9, 9);
  run();
  expect(mob.headYaw).toBeCloseTo(mob.yaw);
});

it('S-91: Lambari e quem foge olham em frente', () => {
  const fish = meadow(MOB.LAMBARI);
  fish.run();
  expect(fish.mob.headYaw).toBeCloseTo(fish.mob.yaw);
  const { server, mob, run } = meadow(MOB.VUVU);
  const wolf = makeEntity(MOB.LUVAR, 2, 60, 0);
  server.ents.add(wolf);
  server.ents.damage(mob, 1, wolf.id);
  run();
  expect(mob.aiState).toBe('flee');
  expect(mob.headYaw - mob.yaw).toBeCloseTo(0);
});

/** Criatura desenhada parada na origem. */
function drawn(kind: number, state: { yaw: number; headYaw: number; pitch?: number; flags?: number }) {
  const snap = { id: 1, kind, name: '', x: 0, y: 64, z: 0, pitch: 0, flags: 0, anim: 0, itemId: 0, itemCount: 0, offhandId: 0, ...state };
  const view = new EntityView(snap, 1, new THREE.Texture());
  view.pushSnap(snap); view.pushSnap(snap);
  view.update(.05, { brightness: () => 1, getBlock: () => B.AIR } as never, 1, {} as never);
  view.group.updateMatrixWorld(true);
  const { head } = (view as unknown as { model: { head?: THREE.Mesh } }).model;
  return { view, head };
}
const facing = (o: THREE.Object3D) => new THREE.Vector3(0, 0, -1).transformDirection(o.matrixWorld);

it('S-91: a cabeça desenhada aponta para o mesmo lado que o servidor manda', () => {
  for (const headYaw of [.8, -.8]) {
    const { head } = drawn(MOB.VUVU, { yaw: 0, headYaw, pitch: .3 });
    const { x, y, z } = facing(head!);
    expect(Math.atan2(x, z)).toBeCloseTo(headYaw);
    expect(y).toBeCloseTo(Math.sin(.3));
  }
});

it('S-91: chifres, orelhas, focinho e bico vão com a cabeça nos legados', () => {
  // Os 12 legados + os 3 mobs clássicos preservados manualmente; as 1013 novas
  // usam modelos lazys (fallback de 1 caixa até o lote carregar).
  for (const def of Object.values(LEGACY_MOBS)) {
    const { head } = drawn(def.kind, { yaw: 0, headYaw: 0 });
    // Cada caixa tem 24 vértices.
    expect((head?.geometry.attributes.position.count ?? 0) / 24, def.name).toBe(def.head.length);
    const used = [...def.head, ...def.limbs, ...(def.tail === undefined ? [] : [def.tail])];
    expect(new Set(used).size, def.name).toBe(used.length);
    expect(used.every(i => def.bodyParts[i]), def.name).toBe(true);
  }
  const legacyKinds = new Set([...LEGACY_SPECIES.values()].map(info => info.kind));
  expect(legacyKinds.size).toBe(12);
  for (const kind of legacyKinds) {
    const def = MOBS[kind]!;
    expect(def.bodyParts.length, def.name).toBeGreaterThan(1);
  }
  for (const def of Object.values(MOBS)) {
    if (LEGACY_MOBS[def.kind]) continue;
    // Fallback compartilhado das novas: sem caixas estáticas, uma caixa mínima.
    expect(def.bodyParts, def.name).toHaveLength(1);
    expect(def.head, def.name).toEqual([]);
    expect(def.limbs, def.name).toEqual([]);
  }
});

it.each([MOB.PIRRE, MOB.BRASILHA])('S-92: a alada %i olha para onde vai, com e sem cavaleiro', kind => {
  // Sem cavaleiro: anda para +X, com o yaw das criaturas.
  const free = facing(drawn(kind, { yaw: Math.PI / 2, headYaw: Math.PI / 2 }).view.group);
  expect([free.x, free.z].map(v => Math.round(v))).toEqual([1, 0]);
  // Com cavaleiro: olhando para +X, com o yaw dos jogadores.
  const { server, p, mob } = meadow(kind);
  Object.assign(p, { x: 0, z: 1 }); Object.assign(p.body, { x: 0, z: 1 });
  expect(server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
  p.yaw = -Math.PI / 2;
  (server as unknown as { tickPlayer(p: ServerPlayer): void }).tickPlayer(p);
  const ridden = facing(drawn(kind, { yaw: mob.yaw, headYaw: mob.headYaw, flags: ENTITY_RIDDEN }).view.group);
  expect([ridden.x, ridden.z].map(v => Math.round(v))).toEqual([1, 0]);
});

it('S-92: no Tema Aurora as asas não mudam a frente da criatura', async () => {
  vi.stubGlobal('localStorage', { getItem: () => 'aurora' });
  vi.resetModules();
  const { EntityView: AuroraView } = await import('../packages/client/src/entities.js');
  const snap = { id: 1, kind: MOB.PIRRE, name: '', x: 0, y: 64, z: 0, yaw: 0, headYaw: 0, pitch: 0, flags: 0, anim: 0, itemId: 0, itemCount: 0, offhandId: 0 };
  const view = new AuroraView(snap, 1, new THREE.Texture());
  view.update(.05, { brightness: () => 1, getBlock: () => B.AIR } as never, 1, {} as never);
  view.group.updateMatrixWorld(true);
  expect(facing(view.group).z).toBeCloseTo(1);
});
