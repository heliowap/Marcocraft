import { afterEach, expect, it, vi } from 'vitest';
import { PROTOCOL_VERSION, Reader, S2C, Writer } from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';

/** Devolve o motivo da recusa, ou undefined se o servidor passou da validação do nome. */
function refusal(name: string): string | undefined {
  const server = new GameServer();
  server.cfg = { maxPlayers: 0 } as typeof server.cfg; // um nome aceito para em «Servidor cheio»
  let reason = '';
  const ws = { OPEN: 1, readyState: 1, close() {}, send(data: Uint8Array) {
    const r = new Reader(data);
    if (r.u8() === S2C.KICK) reason = r.str();
  } };
  const hello = new Reader(new Writer().u8(PROTOCOL_VERSION).str(name).out());
  (server as unknown as { onHello(ws: unknown, r: Reader): unknown }).onHello(ws, hello);
  return reason === 'Servidor cheio.' ? undefined : reason;
}

it.each(['<svg onload=alert(1)>', '<b>', 'a\u0007b', 'zero\u200bwidth'])('recusa o nome %j', name => {
  expect(refusal(name)).toContain('Nome inválido');
});

it.each(['E2ETester', 'João D\'Ávila', 'ana_2-b.c', '名前'])('aceita o nome %s', name => {
  expect(refusal(name)).toBeUndefined();
});

afterEach(() => { vi.unstubAllEnvs(); });

/** Entra num mundo novo e diz se o jogador virou operador. */
function firstPlayerIsOp(origin: string): boolean {
  vi.stubEnv('MARCOCRAFT_ORIGIN', origin);
  const server = new GameServer();
  server.cfg = { maxPlayers: 8 } as typeof server.cfg;
  const saved: string[] = [];
  server.db = { setMeta: (key: string) => { saved.push(key); }, loadPlayer: () => { throw new Error('parou aqui'); } } as never;
  const hello = new Reader(new Writer().u8(PROTOCOL_VERSION).str('Ana').out());
  expect(() => (server as unknown as { onHello(ws: unknown, r: Reader): unknown }).onHello({}, hello)).toThrow('parou aqui');
  return saved.includes('ops');
}

it('num servidor público o primeiro apelido não vira operador', () => {
  expect(firstPlayerIsOp('')).toBe(true);
  expect(firstPlayerIsOp('https://jogo.exemplo')).toBe(false);
});
