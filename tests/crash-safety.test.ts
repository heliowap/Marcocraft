import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { B, C2S, ITEM, PROTOCOL_VERSION, REGION, Reader, Writer, mkStack, msgWindowAction, type WindowAction } from '@blocaria/shared';
import { GameServer } from '../packages/server/src/server';
import type { ServerPlayer } from '../packages/server/src/player';

let dir: string;
const running: GameServer[] = [];
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'mundo-')); });
afterEach(() => {
  for (const server of running.splice(0)) server.db.close();
  rmSync(dir, { recursive: true, force: true });
});

/** Servidor com SQLite e terreno de verdade, sem rede nem relógio. */
async function boot() {
  const server = new GameServer();
  server.cfg = { worldDir: dir, seed: 1337, viewDistance: 2, maxPlayers: 4, motd: '' } as typeof server.cfg;
  await server.openWorld(null);
  running.push(server);
  const inside = server as unknown as {
    onHello(ws: ServerPlayer['ws'], r: Reader): ServerPlayer; onLeave(p: ServerPlayer): void;
    onPacket(p: ServerPlayer, op: number, r: Reader): void;
  };
  const enter = (name: string) => {
    const p = inside.onHello({ readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'],
      new Reader(new Writer().u8(PROTOCOL_VERSION).str(name).out()));
    return {
      p,
      open: () => server.useBlock(p, ...chest),
      shift: (region: number, index: number) => {
        const w = new Writer();
        msgWindowAction(w, 0, { mode: 'quickMove', region, index, button: 0 } as WindowAction);
        inside.onPacket(p, C2S.WINDOW_ACTION, new Reader(w.out()));
      },
      leave: () => inside.onLeave(p),
    };
  };
  const { x, y, z } = server.spawn;
  const chest = [Math.floor(x) + 1, Math.floor(y), Math.floor(z)] as const;
  /** Desliga sem salvar: o que não estava no banco se perde. */
  const crash = () => { running.splice(running.indexOf(server), 1); server.db.close(); };
  const drops = () => [...server.ents.entities.values()].filter(e => e.itemId);
  /** Cristalitas em todo lugar: jogadores, baú e chão. */
  const total = (...players: ServerPlayer[]) => {
    const parts = server.world.getSync(chest[0] >> 4, chest[2] >> 4) &&
      (server as unknown as { containers: { open(at: object): { parts: ReturnType<typeof mkStack>[][] } | undefined } }).containers
        .open({ x: chest[0], y: chest[1], z: chest[2] })?.parts.flat() || [];
    return [...players.flatMap(p => [...p.inventory, p.cursorItem]), ...parts, ...drops().map(e => mkStack(e.itemId!, e.itemCount!))]
      .reduce((n, s) => s.id === ITEM.CRISTALITA ? n + s.count : n, 0);
  };
  return { server, enter, chest, crash, drops, total };
}

/** Mundo salvo com um baú ao lado do ponto inicial; Ana tem 7 cristalitas na Barra rápida e Bia, 5. */
async function world() {
  const w = await boot(), a = w.enter('Ana'), b = w.enter('Bia');
  w.server.world.getSync(w.chest[0] >> 4, w.chest[2] >> 4);
  w.server.world.setBlock(...w.chest, B.CHEST);
  a.p.inventory[27] = mkStack(ITEM.CRISTALITA, 7);
  b.p.inventory[27] = mkStack(ITEM.CRISTALITA, 5);
  w.server.saveAll();
  a.open(); b.open();
  return { ...w, a, b };
}

it('depositar e sair não perde itens se o servidor cair em seguida', async () => {
  const { a, crash } = await world();
  a.shift(REGION.HOTBAR, 0);
  a.leave();
  crash();
  const next = await boot();
  expect(next.total(next.enter('Ana').p, next.enter('Bia').p)).toBe(12);
});

it('retirar e sair não duplica itens se o servidor cair em seguida', async () => {
  const { server, a, crash } = await world();
  a.shift(REGION.HOTBAR, 0);
  server.saveAll();
  a.shift(REGION.STORAGE, 0);
  a.leave();
  crash();
  const next = await boot();
  expect(next.total(next.enter('Ana').p, next.enter('Bia').p)).toBe(12);
});

it('quem continua no mesmo baú é gravado junto com quem sai', async () => {
  const { a, b, crash } = await world();
  a.shift(REGION.HOTBAR, 0);
  b.shift(REGION.STORAGE, 0); // Bia leva as 7 da Ana e continua jogando
  a.leave();
  crash();
  const next = await boot(), ana = next.enter('Ana').p, bia = next.enter('Bia').p;
  expect([next.total(ana), next.total(ana, bia)]).toEqual([0, 12]);
});

it('gravação que falha no meio não muda o banco, mantém quem saiu e se completa na próxima', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const { server, a, crash, total, enter } = await world();
    const raw = (server.db as unknown as { db: { exec(sql: string): void; prepare(sql: string): { all(): unknown[] } } }).db;
    const disk = () => JSON.stringify(['players', 'meta', 'entities'].map(t => raw.prepare(`SELECT * FROM ${t}`).all()));
    const before = disk();
    raw.exec("CREATE TEMP TRIGGER falha BEFORE INSERT ON meta WHEN NEW.key LIKE 'chest_%' BEGIN SELECT RAISE(ABORT,'disco cheio'); END");
    a.shift(REGION.HOTBAR, 0);
    a.leave();
    expect(errors).toHaveBeenCalled();
    expect(disk()).toBe(before);
    // A ficha de quem saiu espera na memória, mesmo se a pessoa voltar antes do conserto.
    const back = enter('Ana');
    expect(total(back.p, server.playerByName('Bia')!)).toBe(12);
    back.leave();
    raw.exec('DROP TRIGGER falha');
    expect(server.trySave()).toBe(true);
    crash();
    const next = await boot();
    expect(next.total(next.enter('Ana').p, next.enter('Bia').p)).toBe(12);
  } finally { errors.mockRestore(); }
});
