import { EventEmitter } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { B, C2S, PROTOCOL_VERSION, REGION, Reader, S2C, Writer, mkStack, msgWindowAction, type WindowAction } from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';

let dir: string, server: GameServer;
beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), 'mundo-'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server = new GameServer();
  server.cfg = { worldDir: dir, seed: 1337, viewDistance: 2, maxPlayers: 4, motd: '', pvp: true, allowSelfModeChange: true } as typeof server.cfg;
  await server.openWorld(null);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  server.db.close();
  rmSync(dir, { recursive: true, force: true });
});

const inside = () => server as unknown as { onConnection(ws: unknown): void; doTick(): void };
function connect(name?: string) {
  const ws = Object.assign(new EventEmitter(), {
    readyState: 1, OPEN: 1, send() {}, ping() {},
    close() { this.readyState = 3; this.emit('close'); },
  });
  inside().onConnection(ws);
  const raw = (data: Uint8Array) => ws.emit('message', data.slice().buffer);
  if (name) raw(new Writer().u8(C2S.HELLO).u8(PROTOCOL_VERSION).str(name).out());
  return { ws, raw, p: server.playerByName(name ?? '')! };
}
const windowAction = (action: Partial<WindowAction>) => {
  const w = new Writer().u8(C2S.WINDOW_ACTION);
  msgWindowAction(w, 1, { mode: 'pickup', region: REGION.BACKPACK, index: 0, button: 0, ...action });
  return w.out();
};

it('bytes aleatórios em todos os pacotes não derrubam o servidor nem mexem em quem está ao lado', () => {
  vi.useFakeTimers({ now: 0, toFake: ['Date'] });
  const { raw, p, ws } = connect('Hostil'), { p: other } = connect('Vizinho');
  other.inventory[0] = mkStack(B.DIRT, 9);
  other.gamemode = 1; // sem dano, o que mudar nele veio dos pacotes
  let seed = 7;
  const rnd = (n: number) => { seed = Math.imul(seed, 1103515245) + 12345 | 0; return (seed >>> 8) % n; };
  const ops = Object.values(C2S);
  for (let i = 0; i < 6000; i++) {
    const w = new Writer().u8(ops[rnd(ops.length)]);
    // Um terço mira blocos ao redor, para passar pelo Alcance; o resto é lixo de qualquer tamanho.
    if (rnd(3) === 0) w.i32(Math.floor(p.x) + rnd(7) - 3).i16(Math.floor(p.y) + rnd(7) - 3).i32(Math.floor(p.z) + rnd(7) - 3).u8(rnd(8));
    else for (let n = rnd(24); n > 0; n--) w.u8(rnd(4) ? rnd(256) : 255);
    if (i % 50 === 0) p.inventory[27 + p.hotbarSlot] = mkStack(1 + rnd(1700), 3);
    vi.advanceTimersByTime(10);
    raw(w.out());
    if (i % 60 === 0) inside().doTick();
  }
  expect(ws.readyState).toBe(1);
  expect(vi.mocked(console.error).mock.calls.length).toBeLessThanOrEqual(3);
  for (const n of [p.x, p.y, p.z, p.yaw, p.pitch, p.health]) expect(Number.isFinite(n)).toBe(true);
  expect(other.inventory[0]).toEqual(mkStack(B.DIRT, 9));
  expect(server.playerByName('Vizinho')).toBe(other);
  expect(server.trySave()).toBe(true);
});

it('mira infinita, NaN ou enorme não chega aos outros, cujos clientes travariam', () => {
  const { raw, p } = connect('Hostil');
  const look = (yaw: number, pitch: number) => raw(new Writer().u8(C2S.INPUT).u32(1).u8(0).f32(yaw).f32(pitch).u8(0).out());
  look(1, .5);
  for (const bad of [NaN, Infinity, -Infinity, 1e30]) { look(bad, 0); }
  look(0, NaN);
  expect([p.yaw, p.pitch]).toEqual([1, .5]);
  look(2, 1e30);
  expect([p.yaw, p.pitch]).toEqual([2, Math.PI / 2]);
});

it('texto que declara mais bytes do que tem é recusado, sem ler a memória vizinha', () => {
  const pool = new TextEncoder().encode('xx\u0009\u0000oi-segredo');
  expect(() => new Reader(pool.subarray(2, 6)).str()).toThrow(RangeError);
  expect(() => new Reader(pool.subarray(2, 6)).bytes(5)).toThrow(RangeError);
  const { raw } = connect('Hostil'), said = vi.spyOn(server, 'broadcast');
  raw(new Writer().u8(C2S.CHAT).u16(65535).bytes(new Uint8Array(20)).out());
  expect(said).not.toHaveBeenCalled();
  raw(new Writer().u8(C2S.CHAT).str('a'.repeat(60000)).out());
  const w = new Writer();
  said.mock.calls[0][1](w);
  expect(w.out().length).toBeLessThan(1000);
});

it.each([
  ['WINDOW_ACTION', () => windowAction({ mode: 'quickMove' })],
  ['DIG_START', () => new Writer().u8(C2S.DIG_START).i32(0).i16(0).i32(0).out()],
  ['USE_ITEM', () => new Writer().u8(C2S.USE_ITEM).i32(0).i16(0).i32(0).u8(1).out()],
  ['SWING', () => new Writer().u8(C2S.SWING).out()],
  ['SET_SETTINGS', () => new Writer().u8(C2S.SET_SETTINGS).u8(8).u8(1).out()],
])('rajada sem fim de %s desconecta só quem envia; a de uma conexão que travou passa', (_name, packet) => {
  vi.useFakeTimers({ now: 0, toFake: ['Date'] });
  const { raw, ws, p } = connect('Hostil');
  connect('Vizinho');
  p.inventory[0] = mkStack(B.DIRT, 9);
  for (let i = 0; i < 1000; i++) raw(packet());
  expect(ws.readyState).toBe(1);
  for (let i = 0; i < 2000; i++) raw(packet());
  expect(ws.readyState).toBe(3);
  expect([server.playerByName('Hostil'), server.playerByName('Vizinho')?.name]).toEqual([null, 'Vizinho']);
  // A ficha foi salva ao sair, e os itens continuam os mesmos.
  expect(connect('Hostil').p.inventory.reduce((n, s) => n + s.count, 0)).toBe(9);
});

it('trocar a declaração de toque a cada pacote só muda o Alcance do momento', () => {
  const { raw, p } = connect('Hostil');
  p.gamemode = 0;
  const at = [Math.floor(p.x) + 6, Math.floor(p.y) + 1, Math.floor(p.z)] as const;
  server.world.getSync(at[0] >> 4, at[2] >> 4);
  server.world.setBlock(...at, B.STONE);
  for (let i = 0; i < 200; i++) {
    raw(new Writer().u8(C2S.SET_SETTINGS).u8(8).u8(i & 1).out());
    raw(new Writer().u8(C2S.DIG_START).i32(at[0]).i16(at[1]).i32(at[2]).out());
    expect(!!p.digPos).toBe(!!(i & 1));
    // Voltar ao mouse no meio da mineração também a encerra.
    raw(new Writer().u8(C2S.SET_SETTINGS).u8(8).u8(0).out());
    inside().doTick();
    expect(p.digPos).toBeUndefined();
  }
});

it('soltar itens do catálogo em rajada não enche o Mundo', () => {
  const { raw, p } = connect('Hostil');
  p.gamemode = 1;
  for (let i = 0; i < 1000; i++) raw(windowAction({ mode: 'throw', region: REGION.CATALOG, index: B.DIRT, button: 1 }));
  expect([...server.ents.entities.values()].filter(e => e.itemId).length).toBe(74);
});

/** Jogador no Criativo com o Inventário cheio. */
function hoarder() {
  const { raw, p, ws } = connect('Dono');
  p.gamemode = 1;
  p.inventory = p.inventory.map(() => mkStack(B.DIRT, 64));
  const loose = () => [...server.ents.entities.values()].reduce((n, e) => n + (e.itemCount ?? 0), 0);
  const total = () => [...p.inventory, ...p.armor, p.offhand, p.cursorItem, ...p.craftGrid].reduce((n, s) => n + s.count, 0) + loose();
  let confirmed = new Uint8Array();
  ws.send = ((d: Uint8Array) => { if (d[0] === S2C.INVENTORY) confirmed = d.slice(); }) as typeof ws.send;
  /** O Inventário do último pacote. */
  const seen = () => {
    const r = new Reader(confirmed.subarray(1));
    return Array.from({ length: 36 }, () => r.stack());
  };
  return { raw, p, loose, total, seen };
}

it.each([
  ['Q na Janela', (slot: number) => windowAction({ mode: 'throw', region: REGION.HOTBAR, index: slot })],
  ['Q sem Janela', () => new Writer().u8(C2S.DROP_ITEM).u8(1).out()],
])('%s a 20 por segundo no Criativo: o que o limite recusa fica no Inventário', (_name, packet) => {
  const { raw, p, loose, total, seen } = hoarder();
  const before = total();
  for (let i = 0; i < 100; i++) {
    if (p.inventory[27].count === 0) p.hotbarSlot = 1;
    raw(packet(p.hotbarSlot));
    server.tick++;
    expect(total()).toBe(before);
  }
  expect(loose()).toBeGreaterThan(60);
  expect(seen()).toEqual(p.inventory);
});

it('Ctrl+Q, soltar fora da Janela, fechar com itens na mão e morrer não destroem itens sem saldo', () => {
  const { raw, p, loose, total, seen } = hoarder();
  for (let i = 0; i < 100; i++) raw(windowAction({ mode: 'throw', region: REGION.CATALOG, index: B.DIRT }));
  const before = total(), onGround = loose();
  raw(windowAction({ mode: 'throw', region: REGION.HOTBAR, index: 0, button: 1 }));
  raw(windowAction({}));
  raw(windowAction({ region: REGION.OUTSIDE }));
  expect([loose(), p.cursorItem.count, p.inventory[0].count]).toEqual([onGround, 64, 0]);
  expect(seen()).toEqual(p.inventory);
  // O lugar do Cursor é ocupado e a grade também tem itens: ao fechar, tudo cai, mesmo sem saldo.
  p.inventory[0] = mkStack(B.STONE, 64);
  p.craftGrid[0] = mkStack(B.STONE, 64);
  raw(new Writer().u8(C2S.INV_CLOSE).out());
  expect(total()).toBe(before + 128);
  expect(loose()).toBe(onGround + 128);
  // Em dívida, o catálogo não cria mais nada até o saldo voltar.
  raw(windowAction({ mode: 'throw', region: REGION.HOTBAR, index: 0 }));
  expect(total()).toBe(before + 128);
  server.damagePlayer(p, 1e6, 'vazio');
  if (!p.dead) (server as unknown as { dropInventory(p: unknown): void }).dropInventory(p);
  expect(total()).toBe(before + 128);
  expect(p.inventory.every(s => s.count === 0)).toBe(true);
});

it('cliente honesto a 240 Hz, montado, olhando e clicando sem parar, fica longe do limite', () => {
  vi.useFakeTimers({ now: 0, toFake: ['Date'] });
  const { raw, ws } = connect('Dono');
  const packets = (perSecond: number) => {
    // Dois minutos: um INPUT por quadro e, 20 vezes por segundo, golpe e gesto na Janela.
    for (let i = 0; i < 120 * perSecond && ws.readyState === 1; i++) {
      vi.advanceTimersByTime(1000 / perSecond);
      raw(new Writer().u8(C2S.INPUT).u32(i).u8(1).f32(i / 100).f32(0).u8(0).out());
      if (i % (perSecond / 20) === 0) { raw(new Writer().u8(C2S.SWING).out()); raw(windowAction({})); }
    }
    return ws.readyState;
  };
  expect(packets(240)).toBe(1);
  expect(packets(500)).toBe(1); // folga: o dobro do pedido ainda passa
  // INPUT barato não é INPUT livre.
  for (let i = 0; i < 12_000; i++) raw(new Writer().u8(C2S.INPUT).u32(i).u8(0).f32(0).f32(0).u8(0).out());
  expect(ws.readyState).toBe(3);
});
