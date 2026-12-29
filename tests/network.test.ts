import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NetClient, type NetEvents } from '../packages/client/src/net.js';
import { S2C, Writer } from '@blocaria/shared';

class Socket {
  static CLOSING = 2;
  readyState = 1;
  close = vi.fn();
  onclose!: () => void;
  onerror!: () => void;
  onmessage!: (e: { data: Uint8Array }) => void;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] });
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('location', { protocol: 'https:' });
  vi.stubGlobal('WebSocket', Socket);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  const events = { onConnectFail: vi.fn(), onKick: vi.fn(), onChat: vi.fn() };
  const net = new NetClient(events as unknown as NetEvents);
  net.connect('localhost', 25565, 'Teste');
  return { net, ws: net.ws as unknown as Socket, events };
}

it('encerra uma conexão sem INIT e ignora callbacks tardios', () => {
  const { net, ws, events } = setup();
  vi.advanceTimersByTime(15000);
  expect(ws.close).toHaveBeenCalledOnce();
  ws.onerror();
  ws.onclose();
  expect(events.onConnectFail).toHaveBeenCalledOnce();
  expect(net.ws).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

it('só expira a partida depois de 15 segundos sem mensagens', () => {
  const { net, ws, events } = setup();
  net.connected = true;
  vi.advanceTimersByTime(14000);
  ws.onmessage({ data: new Writer().u8(S2C.CHAT).str('Olá').out() });
  vi.advanceTimersByTime(14000);
  expect(net.connected).toBe(true);
  vi.advanceTimersByTime(1000);
  expect(net.connected).toBe(false);
  expect(events.onConnectFail).toHaveBeenCalledOnce();
});

it('preserva o motivo de expulsão e não dispara outra desconexão', () => {
  const { ws, events } = setup();
  ws.onmessage({ data: new Writer().u8(S2C.KICK).str('Servidor fechado').out() });
  ws.onclose();
  expect(events.onKick).toHaveBeenCalledWith('Servidor fechado');
  expect(events.onConnectFail).not.toHaveBeenCalled();
});
