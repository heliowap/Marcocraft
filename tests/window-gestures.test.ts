import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { REGION, emptyStack, type Stack, type WindowAction, type WindowState } from '@blocaria/shared';
import { attachGestures } from '../packages/client/src/ui/gestures.js';
import { FakeElement, fakeDom } from './fake-dom.js';

const PEDRA: Stack = { id: 1, count: 10 };
let dom: ReturnType<typeof fakeDom>;
beforeEach(() => { vi.useFakeTimers(); dom = fakeDom(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

function setup(cursor: Stack = PEDRA) {
  const root = new FakeElement(), act = vi.fn<[WindowAction], void>(), preview = vi.fn();
  const slots = [0, 1, 2].map(index => {
    const el = new FakeElement();
    el.dataset = { region: String(REGION.BACKPACK), index: String(index) };
    return el;
  });
  root.append(...slots);
  const inventory = Array.from({ length: 36 }, emptyStack);
  if (!cursor.count) inventory[0] = { ...PEDRA };
  const view: WindowState = {
    kind: 'inventory', inventory, armor: [], offhand: emptyStack(), grid: [], storage: [], cursor,
  };
  const detach = attachGestures(root as unknown as HTMLElement, {
    view, creative: false, stackAt: ref => inventory[ref.index], act, preview,
    focus: { slot: null, move: () => false, yield() {}, refresh() {} },
    choose() {}, equip() {}, stored() {}, point() {},
  });
  const at = (el: FakeElement, type: string, props: object) => { dom.document.under = el; dom.fire(el, type, props); };
  const mouse = (el: FakeElement, type: string) => at(el, type, { button: 0, clientX: 0, clientY: 0 });
  const touch = (el: FakeElement, type: string, clientX = 0) => at(el, type, { pointerType: 'touch', pointerId: 7, clientX, clientY: 0 });
  return { root, slots, act, preview, detach, mouse, touch };
}
const hide = () => { dom.document.hidden = true; dom.fire(dom.document, 'visibilitychange'); };

test('arrastar por dois slots divide o Cursor entre eles', () => {
  const { slots: [a, b], act, mouse } = setup();
  mouse(a, 'mousedown'); mouse(b, 'mousemove'); mouse(b, 'mouseup');
  expect(act.mock.calls).toMatchObject([[{ mode: 'drag', slots: [{ index: 0 }, { index: 1 }] }]]);
});

test.each([['blur', () => dom.fire(dom.window, 'blur')], ['esconder a página', hide]])(
  '%s encerra o arraste: o clique seguinte age só no slot dele', (_, interrupt) => {
    const { slots: [a, b, c], act, preview, mouse } = setup();
    mouse(a, 'mousedown'); mouse(b, 'mousemove');
    interrupt();
    expect(preview).toHaveBeenLastCalledWith(null);
    mouse(c, 'mousemove'); mouse(c, 'mousedown'); mouse(c, 'mouseup');
    expect(act.mock.calls).toEqual([[{ mode: 'pickup', region: REGION.BACKPACK, index: 2, button: 0 }]]);
  });

test('soltar o botão depois de perder o foco não age', () => {
  const { slots: [a, b], act, mouse } = setup();
  mouse(a, 'mousedown'); mouse(b, 'mousemove');
  dom.fire(dom.window, 'blur');
  mouse(b, 'mouseup');
  expect(act).not.toHaveBeenCalled();
});

test.each([
  ['blur', () => dom.fire(dom.window, 'blur')], ['esconder a página', hide],
  ['pointercancel', () => dom.fire(dom.window, 'pointercancel', { pointerType: 'touch', pointerId: 7 })],
])('%s encerra a divisão por toque', (_, interrupt) => {
  const { root, slots: [a], act, touch, mouse } = setup(emptyStack());
  touch(a, 'pointerdown');
  vi.advanceTimersByTime(500);
  expect(root.children).toHaveLength(4);
  interrupt();
  expect(root.children).toHaveLength(3);
  touch(a, 'pointerup');
  // O navegador ainda emite o clique equivalente ao toque.
  mouse(a, 'mousedown');
  expect(act).not.toHaveBeenCalled();
});

test('perder o foco antes do toque longo não deixa a divisão aparecer depois', () => {
  const { root, slots: [a], touch } = setup(emptyStack());
  touch(a, 'pointerdown');
  dom.fire(dom.window, 'blur');
  vi.advanceTimersByTime(1000);
  expect(root.children).toHaveLength(3);
});

test('fechar a Janela no meio do arraste desfaz a prévia', () => {
  const { slots: [a, b], act, preview, detach, mouse } = setup();
  mouse(a, 'mousedown'); mouse(b, 'mousemove');
  detach();
  mouse(b, 'mouseup');
  expect(preview).toHaveBeenLastCalledWith(null);
  expect(act).not.toHaveBeenCalled();
});
