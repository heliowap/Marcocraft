import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NetClient, defaultServerAddress, resolveServerUrl, type NetEvents } from '../packages/client/src/net.js';
import { S2C, Writer } from '@marcocraft/shared';

class Socket {
  static CLOSING = 2;
  constructor(readonly url: URL) {}
  readyState = 1;
  close = vi.fn();
  onclose!: () => void;
  onerror!: () => void;
  onmessage!: (e: { data: Uint8Array }) => void;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] });
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('WebSocket', Socket);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  const events = { onConnectFail: vi.fn(), onKick: vi.fn(), onChat: vi.fn() };
  const net = new NetClient(events as unknown as NetEvents);
  net.connect(new URL('wss://localhost:25565'), 'Teste');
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

it('H-28: separa aviso passageiro, fala de jogador e linha do sistema', () => {
  const { ws, events } = setup();
  const chat = (w: Writer) => ws.onmessage({ data: w.out() });
  chat(new Writer().u8(S2C.CHAT).str('Ana entrou'));
  chat(new Writer().u8(S2C.CHAT).str('legado').str('Ana').str('oi'));
  chat(new Writer().u8(S2C.CHAT).str('Dormindo...').str('').str(''));
  expect(events.onChat.mock.calls).toEqual([
    ['Ana entrou', undefined, false],
    ['legado', { name: 'Ana', text: 'oi' }, false],
    ['Dormindo...', undefined, true],
  ]);
});

it('preserva o motivo de expulsão e não dispara outra desconexão', () => {
  const { ws, events } = setup();
  ws.onmessage({ data: new Writer().u8(S2C.KICK).str('Servidor fechado').out() });
  ws.onclose();
  expect(events.onKick).toHaveBeenCalledWith('Servidor fechado');
  expect(events.onConnectFail).not.toHaveBeenCalled();
});


it('conecta na raiz da origem HTTPS e preserva a porta pública', () => {
  const page = new URL('https://jogo.example:8443/cliente/');
  expect(defaultServerAddress(page)).toBe('jogo.example:8443');
  const url = resolveServerUrl('', page);
  const net = new NetClient({} as NetEvents);
  net.connect(url, 'Teste');
  expect((net.ws as unknown as Socket).url.href).toBe('wss://jogo.example:8443/');
});

it('preserva host:porta local e URLs explícitas com caminho', () => {
  const local = new URL('http://localhost:3000/');
  const publicPage = new URL('https://jogo.example/');
  expect(resolveServerUrl('', local).href).toBe('ws://localhost:25565/');
  expect(resolveServerUrl('localhost:25566', local).href).toBe('ws://localhost:25566/');
  expect(resolveServerUrl('localhost:80', local).href).toBe('ws://localhost/');
  expect(resolveServerUrl('[::1]:25566', local).href).toBe('ws://[::1]:25566/');
  expect(resolveServerUrl(' jogo.example ', publicPage).href).toBe('wss://jogo.example/');
  expect(resolveServerUrl('wss://outro.example:8443/jogo?regiao=br', publicPage).href)
    .toBe('wss://outro.example:8443/jogo?regiao=br');
  expect(resolveServerUrl('https://outro.example/jogo', publicPage).href).toBe('wss://outro.example/jogo');
  expect(resolveServerUrl('/socket', publicPage).href).toBe('wss://jogo.example/socket');
});

it('informa portas inválidas e conexão insegura em página HTTPS', () => {
  const page = new URL('https://jogo.example/');
  expect(() => resolveServerUrl('jogo.example:invalida', page)).toThrow('Informe um servidor');
  expect(() => resolveServerUrl('jogo.example:', page)).toThrow('Informe um servidor');
  expect(() => resolveServerUrl('wss://jogo.example/#fragmento', page)).toThrow('Informe um servidor');
  expect(() => resolveServerUrl('ws://outro.example:25565', page)).toThrow('Use um endereço wss://');
});
