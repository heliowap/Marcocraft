import { expect, test, vi } from 'vitest';
import { createPlayControls } from '../packages/client/src/play-controls.js';

function setup({ touch = false } = {}) {
  const input = {
    enabled: true, keys: new Set(['KeyW']), leftDown: true, rightDown: true,
    endFrame: vi.fn(), lock: vi.fn(), unlock: vi.fn(),
  };
  const show = vi.fn();
  return { input, show, controls: createPlayControls(input, { active: touch, show }) };
}

test('começa fora da partida e captura o ponteiro ao entrar', () => {
  const { controls, input, show } = setup();
  expect(controls.active).toBe(false);
  expect(input).toMatchObject({ enabled: false, leftDown: false, rightDown: false });
  expect(input.keys.size).toBe(0);
  controls.release('fora');
  expect(controls.active).toBe(true);
  expect(input.enabled).toBe(true);
  expect(input.lock).toHaveBeenCalledOnce();
  expect(show).toHaveBeenLastCalledWith(true);
});

test('só retoma quando o último dono devolve o controle', () => {
  const { controls, input } = setup();
  controls.release('fora');
  controls.hold('morte');
  controls.hold('menu');
  controls.release('menu');
  controls.release('chat');
  expect(input.enabled).toBe(false);
  controls.release('morte');
  expect(input.enabled).toBe(true);
  expect(input.lock).toHaveBeenCalledTimes(2);
});

test('Esc vai para a sobreposição mais recente e, na partida, fica com quem chamou', () => {
  const { controls } = setup();
  controls.release('fora');
  expect(controls.back()).toBe(false);
  const closeWindow = vi.fn(() => controls.release('janela'));
  const leaveOptions = vi.fn(() => controls.hold('menu'));
  controls.hold('menu', leaveOptions);
  controls.hold('janela', closeWindow);
  expect(controls.back()).toBe(true);
  expect(closeWindow).toHaveBeenCalledOnce();
  controls.back();
  expect(leaveOptions).toHaveBeenCalledOnce();
  expect(controls.back()).toBe(true);
  expect(leaveOptions).toHaveBeenCalledOnce();
  expect(controls.active).toBe(false);
});

test('por toque, retomar não captura o ponteiro', () => {
  const { controls, input } = setup({ touch: true });
  controls.release('fora');
  expect(input.lock).not.toHaveBeenCalled();
});
