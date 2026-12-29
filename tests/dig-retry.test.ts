import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { B, C2S, Reader, S2C, Writer } from '@marcocraft/shared';
import { createInteraction } from '../packages/client/src/interaction.js';
import { NetClient, type NetEvents } from '../packages/client/src/net.js';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance'] });
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

/** Botão de minerar apertado sobre um bloco de obsidiana, um quadro a cada 50 ms. */
function mine() {
  const net = { ping: 50, digStart: vi.fn(), digStop: vi.fn() };
  const player = {
    gamemode: 0, hotbarSlot: 0, digProgress: 0, reach: () => ({ block: 4.5, entity: 3, use: 3 }), lookDir: () => [0, -1, 0],
    rayHit: () => ({ x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, dist: 1 }), resetCharge() {}, release() {},
  };
  const input = { mining: true, codeHit: () => false, hit: () => false, down: (action: string) => action === 'attack' && input.mining };
  const interaction = createInteraction({
    player, net, input, controls: { active: true }, items: { inv: [] }, entities: new Map(), mountId: () => 0,
    world: { getBlock: () => B.OBSIDIANA }, overlay: { outline() {}, crack() {} }, particles: { chip() {} },
    audio: { play() {} }, swing() {},
  } as never);
  const run = (ms: number, progress: boolean) => {
    for (let t = 0; t < ms; t += 50) {
      vi.advanceTimersByTime(50);
      if (progress) interaction.confirmDig(0, 0, 0, 0);
      interaction.update(.05);
    }
  };
  return { net, run, player, input, interaction };
}

it('S-54: repete o pedido se o servidor abandona a mineração depois de confirmada', () => {
  const { net, run } = mine();
  run(500, true);
  expect(net.digStart).toHaveBeenCalledTimes(1);
  run(2000, false);
  expect(net.digStart.mock.calls.length).toBeGreaterThan(1);
});

it('S-54: uma mineração lenta, sempre no mesmo estágio, não é pedida de novo', () => {
  const { net, run } = mine();
  run(10_000, true);
  expect(net.digStart).toHaveBeenCalledTimes(1);
});

it('S-54: quando o servidor desiste, descarta o andamento e recomeça só com o botão apertado', () => {
  const { net, run, player, input, interaction } = mine();
  run(500, true);
  interaction.confirmDig(0, 0, 0, 4);
  interaction.abortDig(5, 0, 0);
  expect(player.digProgress).toBe(.4);
  interaction.abortDig(0, 0, 0);
  expect(player.digProgress).toBe(0);
  expect(net.digStop).not.toHaveBeenCalled();
  run(50, false);
  expect(net.digStart).toHaveBeenCalledTimes(1);
  run(400, false);
  expect(net.digStart).toHaveBeenCalledTimes(2);
  interaction.abortDig(0, 0, 0);
  input.mining = false;
  run(2000, false);
  expect(net.digStart).toHaveBeenCalledTimes(2);
});

it('S-54: o cliente entende o aviso de desistência', () => {
  const onDigAbort = vi.fn();
  const net = new NetClient({ onDigAbort } as unknown as NetEvents);
  const r = new Reader(new Writer().i32(-7).i16(63).i32(9).out());
  (net as unknown as { handle(r: Reader, op: number): void }).handle(r, S2C.DIG_ABORT);
  expect(onDigAbort).toHaveBeenCalledWith(-7, 63, 9);
});

it('S-54: no servidor, repetir o pedido em andamento não perde o progresso; soltar perde', () => {
  const server = new GameServer();
  server.world = { get: () => ({}), getBlock: (_x: number, y: number) => y < 64 ? B.OBSIDIANA : B.AIR, request() {} } as unknown as typeof server.world;
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  p.y = p.body.y = 64;
  server.playerMap.set(p.id, p);
  const send = (op: number, x = 0) => (server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void })
    .onPacket(p, op, new Reader(new Writer().i32(x).i16(63).i32(0).out()));
  send(C2S.DIG_START);
  p.digProgress = .5;
  send(C2S.DIG_START);
  expect(p.digProgress).toBe(.5);
  send(C2S.DIG_START, 1);
  expect(p.digProgress).toBe(0);
  p.digProgress = .5;
  send(C2S.DIG_STOP);
  send(C2S.DIG_START, 1);
  expect(p.digProgress).toBe(0);
});
