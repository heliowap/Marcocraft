import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Input } from '../packages/client/src/input.js';

class FakeElement extends EventTarget { closest() { return null; } }

beforeEach(() => {
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('Element', FakeElement);
  vi.stubGlobal('HTMLElement', FakeElement);
});
afterEach(() => vi.unstubAllGlobals());

function setup(binds: Record<string, string> = {}) {
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(binds), setItem() {} });
  const canvas = new FakeElement();
  const input = new Input(canvas as never);
  input.locked = true;
  const send = (target: EventTarget, type: string, fields: object) => {
    const event = Object.assign(new Event(type, { cancelable: true }), fields);
    target.dispatchEvent(event);
    return event;
  };
  return {
    input,
    key: (type: 'keydown' | 'keyup', code: string, repeat = false) => send(window, type, { code, repeat }),
    // No navegador, o evento do canvas também chega à janela.
    mouse: (type: 'mousedown' | 'mouseup', button: number) => { send(canvas, type, { button }); return send(window, type, { button }); },
  };
}

test('atacar e usar valem enquanto a tecla atribuída estiver abaixada, e o botão antigo deixa de valer', () => {
  const { input, key, mouse } = setup({ attack: 'KeyJ', use: 'KeyK' });
  key('keydown', 'KeyJ');
  key('keydown', 'KeyK');
  expect([input.hit('attack'), input.hit('use')]).toEqual([true, true]);
  input.endFrame();
  key('keydown', 'KeyJ', true);
  expect([input.hit('attack'), input.down('attack'), input.down('use')]).toEqual([false, true, true]);
  key('keyup', 'KeyJ');
  expect([input.down('attack'), input.down('use')]).toEqual([false, true]);
  mouse('mousedown', 0);
  expect([input.hit('attack'), input.down('attack')]).toEqual([false, false]);
});

test('andar para a frente num botão lateral corre com clique duplo e não volta a página', () => {
  const { input, mouse } = setup({ forward: 'Mouse3' });
  expect(mouse('mousedown', 3).defaultPrevented).toBe(true);
  expect(mouse('mouseup', 3).defaultPrevented).toBe(true);
  expect(input.down('forward')).toBe(false);
  mouse('mousedown', 3);
  expect([input.down('forward'), input.down('sprint')]).toEqual([true, true]);
  expect(mouse('mousedown', 4).defaultPrevented).toBe(false);
});

test('os botões de toque acionam a ação mesmo com ela em outra tecla ou sem tecla', () => {
  const { input } = setup({ attack: '', use: 'KeyK' });
  input.tap('Mouse0');
  input.touchKeys.add('attack');
  expect([input.hit('attack'), input.down('attack'), input.hit('use')]).toEqual([true, true, false]);
  input.enabled = false;
  expect(input.down('attack')).toBe(false);
});

test('prender o ponteiro não gira a câmera com o salto do primeiro movimento', () => {
  setup();
  const canvas = new FakeElement();
  const input = new Input(canvas as never);
  const move = (movementX: number) => window.dispatchEvent(Object.assign(new Event('mousemove'), { movementX, movementY: 0 }));
  Object.assign(document, { pointerLockElement: canvas });
  Object.assign(input, { wantsLock: true });
  document.dispatchEvent(new Event('pointerlockchange'));
  move(880);
  expect(input.mouseDX).toBe(0);
  move(5);
  expect(input.mouseDX).toBe(-5);
});
