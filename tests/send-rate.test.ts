import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { B, TICK_RATE, mkStack } from '@blocaria/shared';
import { ArmSwing } from '../packages/client/src/body-motion.js';
import { createInteraction } from '../packages/client/src/interaction.js';
import { ClientPlayer, GM } from '../packages/client/src/player.js';

const FPS = [60, 144, 240];
const SECONDS = 10;
const PAO = 1402;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance'] });
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

/** Jogador diante de um bloco, com contagem de tudo o que sai pela rede. */
function session(fps: number, { block = B.OBSIDIANA as number, item = 0 } = {}) {
  const sent: string[] = [], inputs: { at: number; keys: number; yaw: number; slot: number }[] = [];
  const net = new Proxy({ ping: 0 }, {
    get: (target, name: string) => name in target ? Reflect.get(target, name) : (...args: number[]) => {
      sent.push(name);
      if (name === 'sendInput') inputs.push({ at: performance.now(), keys: args[1], yaw: args[2], slot: args[4] });
    },
  });
  const keys = new Set<string>();
  const input = {
    leftDown: false, leftClicked: false, rightDown: false, rightClicked: false,
    down: (key: string) => keys.has(key), hit: () => false, codeHit: () => false, endSprint() {},
  };
  const world = { get: () => ({}), getBlock: (_x: number, y: number) => y === 0 ? block : B.AIR };
  const player = new ClientPlayer(world as never, net as never, input as never);
  Object.assign(player.body, { x: .5, y: 1, z: .5, onGround: true });
  player.pitch = -1.5;
  const arm = new ArmSwing();
  const interaction = createInteraction({
    player, net, input, world, controls: { active: true }, items: { inv: Array(36).fill(mkStack(item, item ? 64 : 0)) }, entities: new Map(),
    mountId: () => 0, overlay: { outline() {}, crack() {} }, particles: { chip() {} }, audio: { play() {} },
    swing: () => { if (arm.start()) sent.push('swing'); },
  } as never);
  const run = (seconds: number, mounted: boolean, each = () => {}) => {
    for (let i = 0; i < Math.round(seconds * fps); i++) {
      vi.advanceTimersByTime(1000 / fps);
      each();
      if (mounted) player.steer(1 / fps); else player.tick(1 / fps);
      interaction.update(1 / fps);
      arm.advance(1 / fps);
      input.leftClicked = input.rightClicked = false;
    }
  };
  const count = (name: string) => sent.filter(n => n === name).length;
  return { player, input, keys, inputs, sent, run, count };
}

it.each(FPS)('montado a %i Hz, girando sem parar, envia no ritmo da simulação', fps => {
  const { player, inputs, keys, run } = session(fps);
  keys.add('forward');
  run(SECONDS, true, () => { player.yaw += .01; });
  expect(Math.abs(inputs.length - SECONDS * TICK_RATE)).toBeLessThanOrEqual(2);
  // O olhar que chega ao servidor nunca tem mais de um tick de atraso.
  for (let i = 1; i < inputs.length; i++) expect(inputs[i].at - inputs[i - 1].at).toBeLessThanOrEqual(1000 / TICK_RATE + 1000 / fps + .01);
});

it.each(FPS)('montado a %i Hz, tecla, slot e clique saem no mesmo quadro', fps => {
  const { player, input, inputs, keys, run } = session(fps);
  run(1.01, true);
  for (const change of [
    () => { keys.add('forward'); }, () => { keys.delete('forward'); }, () => { player.hotbarSlot = 4; },
    () => { player.yaw = 1; input.rightClicked = true; },
  ]) {
    const before = inputs.length;
    let done = false;
    run(1 / fps, true, () => { if (!done) change(); done = true; });
    expect(inputs.length).toBe(before + 1);
    expect(inputs.at(-1)).toMatchObject({ keys: player.keysDown(), yaw: player.yaw, slot: player.hotbarSlot });
  }
});

it.each(FPS)('a pé a %i Hz, os envios do jogador seguem a simulação', fps => {
  const { inputs, keys, run } = session(fps);
  keys.add('forward');
  run(SECONDS, false);
  expect(Math.abs(inputs.length - SECONDS * TICK_RATE)).toBeLessThanOrEqual(2);
});

it('segurar os botões não envia mais com mais quadros', () => {
  const held = (fps: number, gamemode: number, button: 'leftDown' | 'rightDown', item = 0) => {
    const s = session(fps, { item });
    s.player.gamemode = gamemode;
    s.input[button] = true;
    s.input[button === 'leftDown' ? 'leftClicked' : 'rightClicked'] = true;
    s.run(SECONDS, false);
    return s;
  };
  for (const fps of FPS) {
    // Um golpe a cada três ticks, no máximo.
    const swings = SECONDS * TICK_RATE / 3 + 1;
    const mining = held(fps, GM.SOBREVIVENCIA, 'leftDown');
    expect(mining.count('swing')).toBeLessThanOrEqual(swings);
    // Sem nenhuma notícia do servidor, só a repetição por silêncio.
    expect(mining.count('digStart')).toBeLessThanOrEqual(SECONDS / .7 + 1);
    expect(mining.count('digStart')).toBeGreaterThan(1);
    const breaking = held(fps, GM.CRIATIVO, 'leftDown');
    expect(breaking.count('breakBlock')).toBeGreaterThan(1);
    expect(breaking.count('breakBlock')).toBeLessThanOrEqual(SECONDS * TICK_RATE / 5 + 1);
    const placing = held(fps, GM.SOBREVIVENCIA, 'rightDown', B.STONE);
    expect(placing.count('placeBlock')).toBeGreaterThan(1);
    expect(placing.count('placeBlock')).toBeLessThanOrEqual(SECONDS * TICK_RATE / 4 + 1);
    const eating = held(fps, GM.CRIATIVO, 'rightDown', PAO);
    expect(eating.count('useItem')).toBeGreaterThan(1);
    expect(eating.count('useItem')).toBeLessThanOrEqual(SECONDS * TICK_RATE / 32 + 1);
    for (const { sent } of [mining, breaking, placing, eating]) expect(sent.length / SECONDS).toBeLessThan(40);
  }
});

it.each(FPS)('a %i Hz, varrer a mira minerando troca de bloco no máximo uma vez por tick', fps => {
  const s = session(fps);
  s.player.pitch = -.6;
  s.input.leftDown = s.input.leftClicked = true;
  s.run(SECONDS, false, () => { s.player.yaw += .7; });
  expect(s.count('digStart')).toBeGreaterThan(SECONDS);
  expect(s.count('digStart')).toBeLessThanOrEqual(SECONDS * TICK_RATE + 1);
  expect(s.count('digStop')).toBeLessThanOrEqual(SECONDS * TICK_RATE + 1);
  expect(s.sent.length / SECONDS).toBeLessThan(70);
});
