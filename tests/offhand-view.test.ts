import { afterEach, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { B, ITEM } from '@marcocraft/shared';
import { createHand, type HandFrame } from '../packages/client/src/hand.js';
import { PlayerBody } from '../packages/client/src/player-body.js';

afterEach(() => { vi.unstubAllGlobals(); });

const frame: HandFrame = {
  visible: true, itemId: 0, offhandId: 0, charge: 1, swing: 0, using: null, yaw: 0, pitch: 0, light: 1, shake: new THREE.Matrix4(),
};
/** Malhas visíveis que usam o atlas, ou seja, itens; o braço vazio não usa. */
function items(root: THREE.Object3D): THREE.Mesh[] {
  root.updateMatrixWorld(true);
  const found: THREE.Mesh[] = [];
  root.traverseVisible(o => { if (o instanceof THREE.Mesh && (o.material as THREE.MeshBasicMaterial).map) found.push(o); });
  return found;
}
const center = (mesh: THREE.Mesh) => new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());

function expectMirrored(shown: THREE.Mesh[]): void {
  expect(shown).toHaveLength(2);
  const [left, right] = shown.sort((a, b) => center(a).x - center(b).x);
  const a = center(right), b = center(left);
  expect(a.x).toBeGreaterThan(0.1);
  expect([b.x, b.y, b.z].map(v => v.toFixed(4))).toEqual([-a.x, a.y, a.z].map(v => v.toFixed(4)));
  // Espelha a pose, não o desenho do item.
  expect(left.matrixWorld.determinant()).toBeGreaterThan(0);
}

it('S-89: em primeira pessoa a mão secundária fica à esquerda e só aparece com item', () => {
  const hand = createHand(new THREE.Texture(), 1);
  const settle = (change: Partial<HandFrame>) => { for (let i = 0; i < 40; i++) hand.update(.05, 1.6, { ...frame, ...change }); return items(hand.scene); };
  expect(settle({})).toHaveLength(0);
  expectMirrored(settle({ itemId: B.STONE, offhandId: B.STONE }));
  const [left, ...rest] = settle({ offhandId: B.STONE });
  expect(rest).toHaveLength(0);
  expect(center(left).x).toBeLessThan(0);
  // O golpe e a recarga são da mão principal.
  const before = center(left).y;
  expect(center(settle({ offhandId: B.STONE, swing: .5, charge: 0 })[0]).y).toBeCloseTo(before);
});

it('S-89: trocar as mãos leva cada item para o outro lado', () => {
  const hand = createHand(new THREE.Texture(), 1);
  const settle = (itemId: number, offhandId: number) => { for (let i = 0; i < 40; i++) hand.update(.05, 1.6, { ...frame, itemId, offhandId }); return items(hand.scene); };
  const [stone] = settle(B.STONE, B.DIRT).map(m => m.geometry);
  expect(settle(B.DIRT, B.STONE)[1].geometry).toBe(stone);
});

it('S-89: em terceira pessoa o item vai no braço esquerdo', () => {
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  const body = new PlayerBody(1, new THREE.Texture());
  body.hold(B.STONE, B.STONE);
  const shown = items(body.group).filter(m => m.userData.shared);
  expectMirrored(shown);
  body.hold(0, 0);
  expect(items(body.group).filter(m => m.userData.shared)).toHaveLength(0);
});

it('S-89: na mão esquerda o cabo e a ponta da ferramenta ficam onde o espelho os põe', () => {
  const ctx = new Proxy({}, { get: (_, key) => key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(16 * 16 * 4) }) : () => {}, set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  const body = new PlayerBody(1, new THREE.Texture());
  const hand = createHand(new THREE.Texture(), 1);
  for (const id of [ITEM.PIC_CRI, ITEM.CRISTALITA]) {
    body.hold(id, id);
    for (let i = 0; i < 40; i++) hand.update(.05, 1.6, { ...frame, itemId: id, offhandId: id });
    for (const root of [body.group, hand.scene]) {
      const [left, right] = items(root).filter(m => m.userData.shared || root === hand.scene).sort((a, b) => center(a).x - center(b).x);
      expect(left.matrixWorld.determinant()).toBeGreaterThan(0);
      for (const corner of [[-.5, -.5, 0], [.5, .5, 0]]) {
        const [a, b] = [left, right].map(m => new THREE.Vector3(...corner).applyMatrix4(m.matrixWorld));
        expect(a.distanceTo(b.setX(-b.x))).toBeCloseTo(0);
      }
    }
  }
});
