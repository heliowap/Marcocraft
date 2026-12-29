import { expect, test, vi } from 'vitest';
import { sendSlotAction } from '../packages/client/src/slot-actions.js';

test('cada ação de slot vira uma mensagem do protocolo', () => {
  const net = { invClick: vi.fn(), pickBlock: vi.fn(), craftRecipe: vi.fn(), invClose: vi.fn() };
  const click = (button: 0 | 1, shift: boolean) => sendSlotAction(net, { type: 'click', region: 3, slot: 9, button, shift });
  click(0, false); click(1, false); click(0, true); click(1, true);
  expect(net.invClick.mock.calls).toEqual([[3, 9, 0], [3, 9, 1], [3, 9, 2], [3, 9, 1]]);
  sendSlotAction(net, { type: 'pick', item: 33 });
  sendSlotAction(net, { type: 'craft', recipe: 7 });
  sendSlotAction(net, { type: 'close' });
  expect(net.pickBlock).toHaveBeenCalledWith(33);
  expect(net.craftRecipe).toHaveBeenCalledWith(7);
  expect(net.invClose).toHaveBeenCalledOnce();
});
