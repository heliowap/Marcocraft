import { expect, it } from 'vitest';
import { B, fluidTick, fluidUpdateQueue } from '@marcocraft/shared';

it('ao recolher a fonte, o fluxo sem suporte seca antes de voltar a encher o espaço do balde', () => {
  const row = [B.AIR as number, B.WATER_0 + 1, B.WATER_0 + 2];
  const get = (x: number, y: number, z: number) => y === 1 && z === 0 ? row[x] ?? B.STONE : B.STONE;
  fluidTick(get, (x, _y, _z, id) => { row[x] = id; }, 1, 1, 0);
  expect(row).toEqual([B.AIR, B.AIR, B.WATER_0 + 2]);
});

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
