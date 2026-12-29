import { expect, it } from 'vitest';
import { B, fluidUpdateQueue } from '@blocaria/shared';

it.each([[B.WATER_0, 7], [B.LAVA_0, 4]])('o fluido %i chega ao nível 7 e para em piso plano', (source, radius) => {
  const row = new Map([[0, source as number]]);
  const queue: [number, number, number][] = [[0, 1, 0]];
  const get = (x: number, y: number, z: number) =>
    y === 1 && !z && x >= 0 ? row.get(x) ?? B.AIR : B.STONE;
  fluidUpdateQueue(get, (x, y, z, id) => row.set(x, id), queue, 32);
  expect(queue).toHaveLength(0);
  expect(row.get(radius)).toBe(source + 7);
  expect(row.has(radius + 1)).toBe(false);
});
