import { expect, test } from 'vitest';
import { nextBox, type Box, type Direction } from '../packages/client/src/ui/slot-focus.js';

const box = (x: number, y: number, size = 18): Box => ({ left: x, top: y, right: x + size, bottom: y + size });
const row = (y: number) => Array.from({ length: 9 }, (_, i) => box(7 + 18 * i, y));
// Inventário do Java: armadura 0–3, grade 4–7, resultado 8, mão secundária 9, Mochila 10–36, Barra rápida 37–45.
const slots = [
  ...[0, 1, 2, 3].map(i => box(7, 7 + 18 * i)), box(97, 17), box(115, 17), box(97, 35), box(115, 35), box(153, 27), box(76, 61),
  ...row(83), ...row(101), ...row(119), ...row(141),
];
const go = (from: number, ...path: Direction[]) => path.reduce((at, direction) => {
  const next = nextBox(slots[at], slots, direction);
  return next < 0 ? at : next;
}, from);

test('as setas andam na grade e param nas bordas', () => {
  expect(go(10, 'right', 'right', 'down')).toBe(21);
  expect(go(10, 'left')).toBe(10);
  expect(go(18, 'right')).toBe(18);
  expect(go(37, 'down')).toBe(37);
});

test('para cima e para baixo passam de uma região à outra', () => {
  expect(go(30, 'down')).toBe(39);
  expect(go(39, 'up')).toBe(30);
  expect(go(10, 'up')).toBe(3);
  expect(go(18, 'up')).toBe(8);
});

test('para os lados só vale quem está na mesma faixa', () => {
  expect(go(4, 'right', 'right')).toBe(8);
  expect(go(3, 'right')).toBe(9);
  expect(go(9, 'right')).toBe(9);
});
