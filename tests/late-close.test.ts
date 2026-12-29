import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { emptyStack } from '@marcocraft/shared';
import { createContainers } from '../packages/client/src/ui/containers.js';
import { FakeElement, fakeDom } from './fake-dom.js';

// Só o abrir e fechar importa aqui: o desenho fica de fora.
vi.mock('../packages/client/src/ui/sprites.js', async original => ({ ...await original<object>(), installSprites() {} }));
vi.mock('../packages/client/src/ui/tooltip.js', async original => ({ ...await original<object>(), createTooltip: () => ({ show() {}, hide() {}, move() {} }) }));
vi.mock('../packages/client/src/ui/doll.js', () => ({ createDoll: () => ({ el: new FakeElement(), look() {} }) }));
vi.mock('../packages/client/src/ui/item-icon.js', () => ({ itemIcon: () => new FakeElement() }));
vi.mock('../packages/client/src/ui/slot.js', () => ({ paintStack() {} }));
beforeEach(() => {
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '2' }));
  vi.stubGlobal('innerWidth', 1280); vi.stubGlobal('innerHeight', 720);
  const dom = fakeDom();
  class El extends FakeElement {
    classList = { add() {}, remove() {}, toggle() {} };
    focus() {} scrollTo() {}
    append(...nodes: (FakeElement | string)[]) { super.append(...nodes.filter((n): n is FakeElement => typeof n !== 'string')); }
  }
  Object.assign(dom.document, { createElement: () => new El(), createTextNode: () => new El(), createElementNS: () => new El() });
});
afterEach(() => vi.unstubAllGlobals());

function setup() {
  const root = new FakeElement();
  const empty = (n: number) => Array.from({ length: n }, emptyStack);
  const items = { inv: empty(36), armor: empty(4), offhand: emptyStack(), cursor: emptyStack(), craftGrid: empty(4), craftResult: emptyStack(), hotbarSlot: 0 };
  const ui = createContainers(root as unknown as HTMLElement, items as never, {
    controls: { hold() {}, release() {} }, isTouch: () => false, sendAction() {}, sendClose() {}, onItems() {}, binds: {}, skinSeed: () => 1,
  } as never);
  return { ui, empty };
}

test('o fechamento atrasado do baú não fecha o Inventário aberto depois dele', () => {
  const { ui, empty } = setup();
  ui.openContainer(0, empty(27));
  ui.close();
  ui.openInventory();
  expect(ui.isOpen).toBe(true);
  ui.closedByServer(); // o baú foi quebrado enquanto o jogador já o fechava
  expect(ui.isOpen).toBe(true);
});

test('o servidor ainda fecha a Janela do bloco que sumiu', () => {
  const { ui, empty } = setup();
  ui.openContainer(0, empty(27));
  ui.closedByServer();
  expect(ui.isOpen).toBe(false);
});
