import { expect, test } from 'vitest';
import { B } from '@marcocraft/shared';
import { outlineEdges, targetBoxes } from '../packages/client/src/block-look.js';
import { cameraDistance } from '../packages/client/src/camera.js';

const edges = (id: number) => outlineEdges(targetBoxes(id));
const length = (id: number) => edges(id).reduce((sum, [a, b]) => sum + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 0);

test('o contorno segue a forma do bloco, sem linhas internas', () => {
  expect(edges(B.STONE)).toHaveLength(12);
  expect(length(B.SLAB_STONE)).toBeCloseTo(4 * 2 + 4 * 0.5);
  // Perfil em L: 6 cantos, extrudado por 1 bloco, com 18 arestas.
  expect(edges(B.STAIR_WOOD_E)).toHaveLength(18);
  expect(length(B.STAIR_WOOD_E)).toBeCloseTo(2 * 4 + 6);
  expect(edges(B.AIR)).toHaveLength(0);
  expect(edges(B.WATER_0)).toHaveLength(0);
});

test('tocha, porta e plantas têm caixa própria', () => {
  expect(targetBoxes(B.TORCH)[0]).toMatchObject({ minX: 6 / 16, maxY: 10 / 16 });
  expect(targetBoxes(B.DOOR_C_B)[0].maxZ).toBe(3 / 16);
  expect(targetBoxes(B.DOOR_O_B)[0].maxX).toBe(3 / 16);
  expect(targetBoxes(B.TALLGRASS)[0].maxY).toBeLessThan(1);
});

test('a câmera para antes da parede, pela forma real, e atravessa vidro', () => {
  const wall = (id: number) => (_x: number, _y: number, z: number) => z === 2 ? id : B.AIR;
  const eye = [0.5, 0.25, 0.5], back = [0, 0, 1];
  expect(cameraDistance(wall(B.AIR), eye, back)).toBe(4);
  expect(cameraDistance(wall(B.STONE), eye, back)).toBeCloseTo(1.3);
  expect(cameraDistance(wall(B.GLASS), eye, back)).toBe(4);
  expect(cameraDistance(wall(B.SLAB_STONE), [0.5, 0.75, 0.5], back)).toBe(4);
  expect(cameraDistance(wall(B.SLAB_STONE), eye, back)).toBeCloseTo(1.3);
});
