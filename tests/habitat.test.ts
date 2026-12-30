import { expect, it, vi } from 'vitest';
import { B, CHUNK_X, CHUNK_Z, ITEM, LEGENDARY_SPECIES, MOBS, SEA_LEVEL, SPECIES, WATER_SPECIES, ballFor, capturable, isCollidable, mkStack } from '@marcocraft/shared';
import { EntityManager, entityRecord, makeEntity, restoreEntity } from '../packages/server/src/entities';
import { HOME_DROP, HOME_RANGE, PEAK_Y, nearestColumn, pickHabitat } from '../packages/server/src/habitat';
import { runCommand } from '../packages/server/src/commands';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

/** Mundo com altura por coluna; abaixo do nível do mar, o resto é água. */
function place(height: (x: number, z: number) => number) {
  const server = new GameServer();
  server.cfg = {} as typeof server.cfg;
  const getBlock = (x: number, y: number, z: number) => y <= height(x, z) ? B.STONE : y <= SEA_LEVEL ? B.WATER_0 : B.AIR;
  const get = (cx: number, cz: number) => ({ biomes: new Uint8Array(256),
    heights: Uint8Array.from({ length: 256 }, (_, i) => height(cx * CHUNK_X + i % CHUNK_X, cz * CHUNK_Z + Math.floor(i / CHUNK_X))) });
  server.world = { get, getSync: get, has: () => true, request() {}, lightAt: () => ({ sky: 15, blk: 0 }), getBlock, gen: { height } } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: 40, y: 130, z: 40, gamemode: 1 }); Object.assign(p.body, { x: 40, y: 130, z: 40 });
  server.playerMap.set(1, p);
  return { server, p, getBlock };
}
const legend = (name: string) => LEGENDARY_SPECIES.find(s => s.name === name)!.kind;
const swimmer = (name: string) => WATER_SPECIES.find(s => s.name === name)!.kind;

it('IDs e esferas: nada colide, e só a Esfera Mestra serve para lendárias', () => {
  expect(SPECIES.size).toBe(WATER_SPECIES.length + LEGENDARY_SPECIES.length);
  expect(new Set([...SPECIES.values()].map(s => s.name)).size).toBe(SPECIES.size);
  for (const { kind, legendary } of SPECIES.values()) {
    expect(kind).toBeLessThan(256);
    expect([100, 101, 102, 103]).not.toContain(kind);
    expect(capturable(kind)).toBe(true);
    expect(ballFor(kind)).toBe(legendary ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
  }
});

it('lendárias só nascem no alto, e aquáticas só dentro da água', () => {
  const peak = place((x, z) => Math.max(70, 130 - Math.hypot(x - 40, z - 40) / 2));
  const sea = place(() => 40), plain = place(() => 70);
  let legends = 0, fish = 0;
  for (let i = 0; i < 300; i++) {
    const a = pickHabitat(peak.server.world, peak.getBlock, [], peak.p);
    if (a) { legends++; expect(MOBS[a.kind].legendary).toBe(true); expect(a.y).toBeGreaterThan(PEAK_Y); }
    const b = pickHabitat(sea.server.world, sea.getBlock, [], sea.p);
    if (b) { fish++; expect(MOBS[b.kind].aquatic).toBe(true); expect(b.y + MOBS[b.kind].height).toBeLessThan(SEA_LEVEL + 1); }
    expect(pickHabitat(plain.server.world, plain.getBlock, [], plain.p)).toBeNull();
  }
  expect(legends).toBeGreaterThan(100);
  expect(fish).toBeGreaterThan(100);
});

it('toda aquática nada: anda em três dimensões e nunca sai da água nem se machuca', () => {
  for (const { kind, height, health } of WATER_SPECIES) {
    // Lago de 24 × 24 com margem.
    const { server } = place((x, z) => Math.abs(x - 40) < 12 && Math.abs(z - 40) < 12 ? 50 : 66);
    const e = makeEntity(kind, 40.5, 55, 40.5);
    server.ents.add(e);
    let low = e.y, high = e.y, path = 0;
    for (let t = 1; t <= 900; t++) {
      const { x, z } = e;
      server.ents.tick(t);
      path += Math.hypot(e.x - x, e.z - z);
      low = Math.min(low, e.y); high = Math.max(high, e.y);
      expect(e.y + height, e.def!.name).toBeLessThan(SEA_LEVEL + 1.2);
    }
    expect(path, e.def!.name).toBeGreaterThan(5);
    expect(high - low, e.def!.name).toBeGreaterThan(.5);
    expect(e.health).toBe(health);
  }
});

it('toda lendária fica no pico, andando ou voando', () => {
  for (const { kind, move } of LEGENDARY_SPECIES) {
    const { server, getBlock } = place((x, z) => Math.hypot(x - 40, z - 40) < 9 ? 120 : 80);
    const e = makeEntity(kind, 40.5, 121, 40.5);
    server.ents.add(e);
    let path = 0;
    for (let t = 1; t <= 900; t++) { const { x, z } = e; server.ents.tick(t); path += Math.hypot(e.x - x, e.z - z); }
    expect(path, e.def!.name).toBeGreaterThan(2);
    expect(e.y, e.def!.name).toBeGreaterThan(120 - HOME_DROP);
    expect(Math.hypot(e.x - 40.5, e.z - 40.5), e.def!.name).toBeLessThan(HOME_RANGE + 2);
    if (move === 'fly') expect(e.y).toBeLessThan(126);
    expect(isCollidable(getBlock(Math.floor(e.x), Math.floor(e.y + .1), Math.floor(e.z)))).toBe(false);
  }
});

it('lendária ferida que não luta foge sem descer do pico', () => {
  const { server, p } = place((x, z) => Math.hypot(x - 40, z - 40) < 9 ? 120 : 80);
  for (const name of ['Preguiça-anciã', 'Colibri-prisma']) {
    const e = makeEntity(legend(name), 40.5, 121, 40.5);
    server.ents.add(e);
    server.ents.damage(e, 1, p.id);
    expect(e.aiState).toBe('flee');
    for (let t = 1; t <= 200; t++) server.ents.tick(++server.tick);
    expect(e.y, name).toBeGreaterThan(120 - HOME_DROP);
  }
});

it('captura: a esfera comum não prende lendária, a Mestra prende e volta ao soltar', () => {
  const { server, p } = place(() => 120);
  Object.assign(p, { x: .5, y: 121, z: .5, gamemode: 0 }); Object.assign(p.body, { x: .5, y: 121, z: .5 });
  const told = vi.spyOn(server, 'notify');
  const e = makeEntity(legend('Boitatá'), .5, 121, 3);
  server.ents.add(e);
  p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
  server.interactEntity(p, e.id);
  expect(told).toHaveBeenLastCalledWith(p, expect.stringContaining('Esfera Mestra'));
  expect(server.ents.byId(e.id)).toBe(e);
  p.inventory[27] = mkStack(ITEM.ESFERA_MESTRA, 1);
  server.interactEntity(p, e.id);
  expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA + e.kind, 1));
  (server as unknown as { useItem(p: ServerPlayer, x: number, y: number, z: number, face: number): void }).useItem(p, 0, 120, 3, 1);
  expect(p.inventory[27]).toEqual(mkStack(ITEM.ESFERA_MESTRA, 1));
  const free = [...server.ents.entities.values()].find(o => o.kind === e.kind)!;
  expect(free.kept).toBe(true);
  // Solta por alguém, continua no mundo depois de salvar e longe de todos.
  const back = restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, 1))), 1)!;
  expect(back).toMatchObject({ kept: true, home: free.home });
});

it('aquática capturada não é solta no seco, e a esfera continua na mão', () => {
  const { server, p } = place(() => 120);
  Object.assign(p, { x: .5, y: 121, z: .5 }); Object.assign(p.body, { x: .5, y: 121, z: .5 });
  const ball = mkStack(ITEM.POKEBOLA + swimmer('Lontrinha'), 1);
  p.inventory[27] = ball;
  (server as unknown as { useItem(p: ServerPlayer, x: number, y: number, z: number, face: number): void }).useItem(p, 0, 120, 3, 1);
  expect(p.inventory[27]).toEqual(ball);
  expect(server.ents.entities.size).toBe(0);
});

it('/tp: vale para todos só com a permissão, tem espera e sabe voltar', () => {
  const { server, p } = place((x) => x > 200 ? 130 : x < -200 ? 30 : 70);
  const told = vi.spyOn(server, 'sendChatTo'), moved = vi.spyOn(server, 'teleportPlayer').mockReturnValue(true);
  server.cfg.allowSelfTeleport = false;
  runCommand(server, p, '/tp montanha');
  expect(told).toHaveBeenLastCalledWith(p, expect.stringContaining('Sem permissão'));
  server.cfg.allowSelfTeleport = true;
  runCommand(server, p, '/tp montanha');
  expect(moved.mock.lastCall![1]).toBeGreaterThan(200);
  expect(moved.mock.lastCall![2]).toBe(131);
  runCommand(server, p, '/tp mar');
  expect(moved).toHaveBeenCalledTimes(1);
  server.tick += 40;
  runCommand(server, p, '/tp voltar');
  expect(moved.mock.lastCall!.slice(1)).toEqual([40, 130, 40]);
  server.tick += 40;
  runCommand(server, p, '/tp mar');
  expect(moved.mock.lastCall![1]).toBeLessThan(-200);
  expect(moved.mock.lastCall![2]).toBe(SEA_LEVEL + 1);
  expect(nearestColumn(server.world, p, h => h > 250)).toBeUndefined();
});
