import { expect, it, vi, afterEach } from 'vitest';
import * as THREE from 'three';
import { B, ITEM, MOB, S2C, Reader, mkStack } from '@marcocraft/shared';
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
    const id = r.u32(), kind = r.u8();
    for (let i = 0; i < 5; i++) r.f32();
    r.str();
    return [id, kind, r.u16(), r.u8()];
  });
  expect(again).toEqual([[drop.id, MOB.ITEM_DROP, B.STONE, 36]]);
});
