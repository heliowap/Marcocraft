import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { REGION } from '@marcocraft/shared';
import { createSlots } from '../packages/client/src/ui/slot.js';
import { fakeDom, type FakeElement } from './fake-dom.js';

vi.mock('../packages/client/src/ui/item-icon.js', () => ({ itemIcon: () => document.createElement('img') }));

let dom: ReturnType<typeof fakeDom>;
beforeEach(() => { vi.useFakeTimers(); dom = fakeDom(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

function slot(region: number, index: number) {
  const act = vi.fn();
  const el = createSlots(act).make({ region, index, stack: { id: 4, count: 3 }, onActivate() {} }) as unknown as FakeElement;
  return { act, el };
}
const finger = { pointerType: 'touch', pointerId: 1 };

test('segurar um slot da Barra rápida solta a pilha dele', () => {
  const { act, el } = slot(REGION.HOTBAR, 5);
  dom.fire(el, 'pointerdown', finger);
  vi.advanceTimersByTime(3000);
  expect(act.mock.calls).toEqual([[{ type: 'drop', slot: 5 }]]);
});

test('segurar a mão secundária não solta a primeira pilha da Barra rápida', () => {
  const { act, el } = slot(REGION.OFFHAND, 0);
  dom.fire(el, 'pointerdown', finger);
  vi.advanceTimersByTime(3000);
  expect(act).not.toHaveBeenCalled();
});

test('soltar ou cancelar outro dedo não interrompe quem segura o slot', () => {
  const { act, el } = slot(REGION.HOTBAR, 2);
  dom.fire(el, 'pointerdown', finger);
  const other = { pointerType: 'touch', pointerId: 2 };
  dom.fire(el, 'pointerdown', other);
  for (const type of ['pointerleave', 'pointerup', 'pointercancel']) dom.fire(el, type, other);
  vi.advanceTimersByTime(3000);
  expect(act.mock.calls).toEqual([[{ type: 'drop', slot: 2 }]]);
});

test.each(['pointerup', 'pointercancel', 'blur'])('%s desiste de soltar mesmo que o slot tenha sido redesenhado', type => {
  const { act, el } = slot(REGION.HOTBAR, 0);
  dom.fire(el, 'pointerdown', finger);
  // O HUD troca os elementos a cada mudança de item: o fim do toque já não chega ao slot antigo.
  dom.fire(dom.window, type, finger);
  vi.advanceTimersByTime(3000);
  expect(act).not.toHaveBeenCalled();
});
