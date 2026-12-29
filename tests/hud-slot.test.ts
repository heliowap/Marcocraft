import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { REGION } from '@blocaria/shared';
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

test.each(['pointerup', 'pointercancel', 'blur'])('%s desiste de soltar mesmo que o slot tenha sido redesenhado', type => {
  const { act, el } = slot(REGION.HOTBAR, 0);
  dom.fire(el, 'pointerdown', finger);
  // O HUD troca os elementos a cada mudança de item: o fim do toque já não chega ao slot antigo.
  dom.fire(dom.window, type, finger);
  vi.advanceTimersByTime(3000);
  expect(act).not.toHaveBeenCalled();
});
