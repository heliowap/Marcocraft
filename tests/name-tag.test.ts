import { afterEach, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { MOB } from '@marcocraft/shared';
import { setAtlasCanvas } from '../packages/client/src/atlas.js';
import { EntityView } from '../packages/client/src/entities.js';

afterEach(() => { vi.unstubAllGlobals(); });

it.each([['jogador', MOB.PLAYER], ['criatura com nome', MOB.GELURSO]])('sair de cena libera a etiqueta de %s', (_who, kind) => {
  const canvas = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) });
  vi.stubGlobal('document', { createElement: canvas });
  setAtlasCanvas(canvas() as never);
  const view = new EntityView({
    id: 1, kind, name: 'Ana', x: 0, y: 0, z: 0, yaw: 0, pitch: 0, headYaw: 0, flags: 0, anim: 0, itemId: 0,
  } as never, 1, new THREE.Texture());
  const { material } = view.nameTag!, freed: string[] = [];
  material.addEventListener('dispose', () => freed.push('material'));
  material.map!.addEventListener('dispose', () => freed.push('textura'));
  view.dispose();
  expect(freed.sort()).toEqual(['material', 'textura']);
});
