import { expect, it, vi, afterEach } from 'vitest';
import * as THREE from 'three';
import { B, ITEM, MOB, S2C, Reader, itemDef, mkStack } from '@marcocraft/shared';
import { COLS } from '../packages/client/src/atlas-layout.js';
import { DroppedItem, dropCopies } from '../packages/client/src/dropped-item.js';
import { EntityManager, makeItemDrop } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

afterEach(() => { vi.unstubAllGlobals(); });

const atlas = new THREE.Texture();
const box = (mesh: THREE.Mesh) => { mesh.geometry.computeBoundingBox(); return mesh.geometry.boundingBox!; };
/** Ícone com o quadrado inteiro opaco. */
function opaqueIcons(): void {
  const data = new Uint8ClampedArray(16 * 16 * 4).fill(255);
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ({ getImageData: () => ({ data }), drawImage() {} }) }) });
}

it('S-90: cópias por tamanho da pilha', () => {
  expect([1, 2, 16, 17, 32, 33, 48, 49, 64].map(dropCopies)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5]);
});

it('S-90: bloco a 1/4 e item plano a 1/2 da escala, apoiados na base', () => {
  opaqueIcons();
  const block = box(new DroppedItem(B.STONE, 1, 1, atlas).mesh), icon = box(new DroppedItem(ITEM.CRISTALITA, 1, 1, atlas).mesh);
  expect([block.max.x - block.min.x, block.min.y, block.max.y]).toEqual([.25, 0, .25]);
  expect([icon.max.x - icon.min.x, icon.min.y, icon.max.y, icon.max.z - icon.min.z]).toEqual([.5, 0, .5, 1 / 32]);
  // Cinco figuras a 1,5 espessura uma da outra, centradas.
  const pile = box(new DroppedItem(ITEM.CRISTALITA, 64, 1, atlas).mesh);
  expect(pile.max.z).toBeCloseTo(4 * 1.5 / 32 / 2 + 1 / 64);
  expect(pile.min.z).toBeCloseTo(-pile.max.z);
});

it('S-90: gira 1 rad/s e balança entre 0,0625 e 0,2625 bloco a cada π segundos', () => {
  const drop = new DroppedItem(B.STONE, 1, 7, atlas), heights: number[] = [];
  drop.update(0, 1);
  const { rotation, position } = drop.mesh, start = rotation.y, height = position.y;
  for (let i = 0; i <= 1000; i++) { drop.update(i * Math.PI / 1000, 1); heights.push(position.y); }
  expect(rotation.y - start).toBeCloseTo(Math.PI);
  expect(position.y).toBeCloseTo(height);
  expect(Math.min(...heights)).toBeCloseTo(.0625, 4);
  expect(Math.max(...heights)).toBeCloseTo(.2625, 4);
});

it('S-90: centenas de itens dividem poucas geometrias e materiais', () => {
  const drops = Array.from({ length: 500 }, (_, i) => new DroppedItem(i % 2 ? B.STONE : B.DIRT, 1 + i % 64, i, atlas));
  drops.forEach((d, i) => d.update(i, i / 500));
  expect(new Set(drops.map(d => d.mesh.geometry)).size).toBeLessThanOrEqual(10);
  expect(new Set(drops.map(d => d.mesh.material)).size).toBeLessThanOrEqual(25);
});

it('S-90: recolher parte da pilha avisa quem a vê', () => {
  const server = new GameServer();
  server.world = { get: () => ({}), has: () => true, getBlock: (_x: number, y: number) => y < 64 ? B.STONE : B.AIR, request() {} } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const sent: Uint8Array[] = [];
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send: (d: Uint8Array) => { sent.push(new Uint8Array(d)); } } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: 0, y: 64, z: 0 });
  p.inventory.forEach((_, i) => { p.inventory[i] = mkStack(B.STONE, i ? 64 : 60); });
  server.playerMap.set(1, p);
  const drop = makeItemDrop(0, 64.3, 0, mkStack(B.STONE, 40));
  drop.pickupDelay = 0;
  server.ents.add(drop);
  p.knownEntities.add(drop.id);
  server.ents.tick(1);
  expect(drop.itemCount).toBe(36);
  const again = sent.filter(m => m[0] === S2C.ENTITY_SPAWN).map(m => {
    const r = new Reader(m); r.u8();
    const id = r.u32(), kind = r.u16();
    for (let i = 0; i < 5; i++) r.f32();
    r.str();
    return [id, kind, r.u16(), r.u8()];
  });
  expect(again).toEqual([[drop.id, MOB.ITEM_DROP, B.STONE, 36]]);
});

function field(fluid: number = B.AIR) {
  const server = new GameServer();
  server.world = { get: () => ({}), has: () => true, getBlock: (_x: number, y: number) => y < 64 ? B.STONE : y < 68 ? fluid : B.AIR, request() {} } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: 0, y: 64, z: 0 });
  Object.assign(p.body, { x: 0, y: 64, z: 0 });
  server.playerMap.set(1, p);
  const tick = (n: number) => { for (let i = 0; i < n; i++) server.ents.tick(++server.tick); };
  const loose = () => [...server.ents.entities.values()].filter(e => !e.dead);
  return { server, p, tick, loose };
}

it('I-20: o item jogado para longe do jogador, freia e não volta sozinho', () => {
  const { server, p, tick, loose } = field();
  p.inventory[27] = mkStack(B.STONE, 5);
  (server as unknown as { throwItem(p: ServerPlayer, s: unknown): void }).throwItem(p, mkStack(B.STONE, 1));
  tick(60);
  const [item] = loose(), { x, z } = item;
  expect(Math.hypot(x, z)).toBeGreaterThan(2);
  expect(Math.hypot(x, z)).toBeLessThan(6);
  tick(100);
  expect(Math.hypot(item.x - x, item.z - z)).toBeLessThan(0.05);
  expect(p.inventory[27].count).toBe(5);
  p.x = item.x; p.z = item.z;
  tick(1);
  expect([p.inventory[27].count, loose().length, item.collectedBy]).toEqual([6, 0, 1]);
  tick(1);
  expect(server.ents.byId(item.id)).toBeUndefined();
});

it('I-20: a caixa de recolher passa 1 bloco dos lados e 0,5 em cima e embaixo', () => {
  for (const [x, y, taken] of [[1.44, 64, true], [1.46, 64, false], [0, 66.29, true], [0, 66.31, false]] as const) {
    const { server, tick, loose } = field();
    const drop = makeItemDrop(x, y, 0, mkStack(B.DIRT));
    drop.pickupDelay = 0;
    server.ents.add(drop);
    tick(1);
    expect(loose().length, `${x} ${y}`).toBe(taken ? 0 : 1);
  }
});

it('I-20: itens iguais e próximos se juntam até o limite da pilha', () => {
  const { server, tick, loose } = field();
  const add = (x: number, id: number, count: number) => server.ents.add(makeItemDrop(x, 64, 0, mkStack(id, count)));
  add(10, B.DIRT, 5); add(10.4, B.DIRT, 9); add(10.2, B.STONE, 3); // iguais juntam; o outro fica
  add(20, B.DIRT, 40); add(20.3, B.DIRT, 40); // passaria de 64
  add(30, B.DIRT, 1); add(31.5, B.DIRT, 1); // longe
  tick(45);
  expect(loose().map(e => [e.itemId, e.itemCount]).sort()).toEqual([
    [B.DIRT, 14], [B.STONE, 3], [B.DIRT, 40], [B.DIRT, 40], [B.DIRT, 1], [B.DIRT, 1]].sort());
});

it('na água o item sobe até a superfície', () => {
  const { server, tick } = field(B.WATER_0);
  const drop = makeItemDrop(10, 64, 0, mkStack(B.DIRT));
  server.ents.add(drop);
  tick(400);
  expect(drop.y).toBeGreaterThan(67);
  expect(drop.y).toBeLessThan(68.3);
});

it('a lava destrói o item', () => {
  const { server, tick, loose } = field(B.LAVA_0);
  server.ents.add(makeItemDrop(10, 64, 0, mkStack(B.DIRT)));
  tick(1);
  expect(loose()).toEqual([]);
});

it('S-90: nenhuma face do item plano, nem a de trás, lê o tile vizinho', () => {
  opaqueIcons();
  const { tile } = itemDef(ITEM.CRISTALITA)!;
  const uv = new DroppedItem(ITEM.CRISTALITA, 1, 1, atlas).mesh.geometry.getAttribute('uv');
  const col = tile % COLS, row = Math.floor(tile / COLS);
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i) * COLS - col, v = (1 - uv.getY(i)) * COLS - row;
    expect(Math.min(u, v)).toBeGreaterThan(0);
    expect(Math.max(u, v)).toBeLessThan(1);
  }
});
