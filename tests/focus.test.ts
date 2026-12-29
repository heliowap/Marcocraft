import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { B } from '@marcocraft/shared';
import { Input, KEY_FWD, KEY_JUMP } from '../packages/client/src/input.js';
import { createInteraction } from '../packages/client/src/interaction.js';
import { createPlayControls } from '../packages/client/src/play-controls.js';
import { ClientPlayer } from '../packages/client/src/player.js';

let target: EventTarget & { hidden?: boolean };
beforeEach(() => {
  target = new EventTarget();
  vi.stubGlobal('window', target);
  vi.stubGlobal('document', target);
  vi.stubGlobal('localStorage', { getItem: () => null });
  vi.stubGlobal('HTMLElement', class {});
});
afterEach(() => { vi.unstubAllGlobals(); });

/** Partida em andamento sobre um chão de pedra, sem desenho. */
function match() {
  const world = { get: () => ({}), getBlock: (_x: number, y: number) => y === 0 ? B.STONE : B.AIR };
  const sent: number[] = [];
  const net = { ping: 0, sendInput: (_seq: number, keys: number) => { sent.push(keys); }, digStop: vi.fn(), useStop: vi.fn() };
  const input = new Input(target as HTMLCanvasElement);
  input.lock = input.unlock = () => {};
  const player = new ClientPlayer(world as never, net as never, input);
  Object.assign(player.body, { x: .5, y: 1, z: .5, onGround: true });
  const controls = createPlayControls(input, { active: false, show() {} }, () => player.release());
  createInteraction({ player, world, net, input, controls, items: { inv: [] }, entities: new Map() } as never);
  controls.release('fora');
  const key = (type: string, code: string) => { target.dispatchEvent(Object.assign(new Event(type), { code })); };
  const hide = () => { target.hidden = true; target.dispatchEvent(new Event('visibilitychange')); };
  return { player, controls, sent, key, hide };
}

it.each(['blur', 'visibilitychange'])('S-02: %s solta as teclas no servidor sem esperar outro quadro', type => {
  const { player, sent, key, hide } = match();
  key('keydown', 'KeyW');
  player.tick(.05);
  expect(sent).toEqual([KEY_FWD]);
  if (type === 'blur') target.dispatchEvent(new Event('blur')); else hide();
  expect(sent).toEqual([KEY_FWD, 0]);
  player.tick(.05);
  expect(sent.at(-1)).toBe(0);
});

it('S-02: montado, perder o foco também solta as teclas', () => {
  const { player, sent, key, hide } = match();
  key('keydown', 'KeyW');
  player.steer(.05);
  hide();
  expect(sent).toEqual([KEY_FWD, 0]);
});

it('S-02: parado, perder o foco não envia nada', () => {
  const { sent, hide } = match();
  hide();
  expect(sent).toEqual([]);
});

it.each(['foco', 'janela', 'morte'] as const)('S-05: um pulo pendente não sai depois de %s', how => {
  const { player, controls, sent, key, hide } = match();
  key('keydown', 'Space');
  player.tick(.01); // ainda sem completar um tick
  key('keyup', 'Space');
  if (how === 'foco') hide();
  else {
    player.dead = how === 'morte';
    controls.hold(how);
    player.tick(.05);
    player.dead = false;
    controls.release(how);
  }
  player.tick(.1);
  expect(sent.length).toBeGreaterThan(0);
  expect(sent.some(keys => keys & KEY_JUMP)).toBe(false);
});
