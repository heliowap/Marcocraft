import { afterEach, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { B, ENTITY_RIDDEN, MOB, MOBS } from '@marcocraft/shared';
import { setAtlasCanvas } from '../packages/client/src/atlas.js';
import { EntityView } from '../packages/client/src/entities.js';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { GM, KEY, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

afterEach(() => { vi.unstubAllGlobals(); });

/** Chão até y=60 e teto a partir de `ceiling`. */
function cave(kind: number, ceiling: number) {
  const server = new GameServer();
  server.world = { get: () => ({}), getBlock: (_x: number, y: number) => y < 60 || y >= ceiling ? B.STONE : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: .5, y: 60, z: 2.5 });
  Object.assign(p.body, { x: .5, y: 60, z: 2.5 });
  server.playerMap.set(p.id, p);
  const mob = makeEntity(kind, .5, 60, .5);
  server.ents.add(mob);
  const advance = (keys: number, ticks: number) => {
    p.keys = keys;
    for (let i = 0; i < ticks; i++) { server.tick++; (server as unknown as { tickPlayer(p: ServerPlayer): void }).tickPlayer(p); }
  };
  return { server, p, mob, advance };
}

it.each([MOB.PIRRE, MOB.BRASILHA])('Montaria %i: o assento fica a 1,1 bloco nos dois Temas', kind => {
  expect(MOBS[kind].mount!.seat).toBe(1.1);
});

it.each([MOB.PIRRE, MOB.BRASILHA])('Montaria %i: sob teto baixo não monta; com 2,9 blocos livres monta, voa e desmonta sem entrar em bloco', kind => {
  const low = cave(kind, 62);
  expect(low.server.mountPlayer(low.p, low.mob.id)).toContain('Não há espaço');
  expect(low.p.y).toBe(60);

  const { server, p, mob, advance } = cave(kind, 63);
  expect(server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
  expect(p.y - mob.y).toBeCloseTo(1.1);
  advance(KEY.JUMP, 40);
  expect(p.y + p.body.height).toBeLessThanOrEqual(63);
  expect(p.y - mob.y).toBeCloseTo(1.1);
  advance(KEY.SNEAK, 40);
  expect(mob.y).toBeGreaterThanOrEqual(60);
  expect(p.gamemode).toBe(GM.SOBREVIVENCIA);
  expect(server.dismountPlayer(p)).toBe(true);
  advance(0, 40);
  expect(p.y).toBeCloseTo(60, 3);
  expect(p.body.height).toBeCloseTo(1.8);
});

it.each([-28, 0, 7])('criatura encostada no canto de duas paredes (coluna %i) se afasta só o bastante para o jogador caber', column => {
  const { server, p, mob } = cave(MOB.PIRRE, 70);
  server.world.getBlock = (x: number, y: number, z: number) => y < 60 || x > column || z > column ? B.STONE : B.AIR;
  const edge = column + 1 - mob.width / 2 - 1e-6;
  Object.assign(p, { x: column - 1.5, z: column - .5 });
  Object.assign(p.body, { x: p.x, z: p.z });
  Object.assign(mob, { x: edge, z: edge });
  Object.assign(mob.body, { x: edge, z: edge });
  expect(server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
  for (const at of [p.x, p.z, p.body.x, p.body.z, mob.x, mob.z]) expect(at).toBeCloseTo(column + .7, 4);
});

it('no Tema clássico, o Pirrê encosta no cavaleiro e volta ao lugar quando fica livre', () => {
  const canvas = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) });
  vi.stubGlobal('document', { createElement: canvas });
  setAtlasCanvas(canvas() as never);
  const top = (kind: number, flags: number) => {
    const snap = { id: 1, kind, name: '', x: 0, y: 64, z: 0, yaw: 0, pitch: 0, headYaw: 0, flags, anim: 0, itemId: 0 };
    const view = new EntityView(snap as never, 1, new THREE.Texture());
    const world = { brightness: () => 1, getBlock: () => B.AIR };
    view.pushSnap(snap as never);
    for (let i = 0; i < 40; i++) view.update(.05, world as never, 1, {} as never);
    view.group.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(view.group.children[0].children[0]).max.y - 64;
  };
  const rider = MOBS[MOB.PIRRE].mount!.seat;
  expect(top(MOB.PIRRE, 0)).toBeCloseTo(.29);
  expect(top(MOB.PIRRE, ENTITY_RIDDEN)).toBeCloseTo(rider + .05);
  expect(top(MOB.BRASILHA, ENTITY_RIDDEN)).toBeCloseTo(top(MOB.BRASILHA, 0));
});
