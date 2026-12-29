import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { B, C2S, ITEM, MOB, PROTOCOL_VERSION, REGION, Reader, Writer, mkStack, msgWindowAction, type WindowAction } from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';
import { makeEntity } from '../packages/server/src/entities';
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

it('o conteúdo do baú quebrado continua no chão após reiniciar, com durabilidade e tempo restante', async () => {
  const { server, a, chest, crash } = await world();
  a.p.inventory[28] = mkStack(ITEM.PIC_FER, 1, 9);
  a.shift(REGION.HOTBAR, 0); a.shift(REGION.HOTBAR, 1);
  server.breakBlock(...chest, null, false);
  server.ents.dropXp(chest[0], chest[1], chest[2], 3);
  server.tick += 5900; // faltam 100 dos 6000 ticks
  a.leave();
  crash();

  const next = await boot();
  const found = () => next.drops().map(e => mkStack(e.itemId!, e.itemCount!, e.itemDurability));
  expect(found()).toEqual([mkStack(ITEM.CRISTALITA, 7), mkStack(ITEM.PIC_FER, 1, 9)]);
  // Longe de todos o terreno é descarregado: o item espera, sem cair no vazio nem gastar o tempo.
  const tick = (n: number) => { for (let i = 0; i < n; i++) { next.server.world.tick(++next.server.tick); next.server.ents.tick(next.server.tick); } };
  tick(500);
  expect(next.server.world.has(chest[0] >> 4, chest[2] >> 4)).toBe(false);
  const back = next.enter('Ana').p; // o terreno volta sozinho com quem se aproxima
  back.x = back.body.x += 20;
  tick(90);
  expect(found()).toHaveLength(2);
  expect(next.drops()[0].y).toBeGreaterThan(chest[1] - 3);
  expect([...next.server.ents.entities.values()].filter(e => e.xpValue).map(e => e.xpValue)).toEqual([3]);
  tick(20);
  expect(next.server.ents.entities.size).toBe(0);
});

it('criatura domesticada não some quando todos saem, e volta depois do reinício', async () => {
  const before = await boot(), { x, y, z } = before.server.spawn;
  const tame = makeEntity(MOB.LUVAR, x, y, z);
  tame.tameOwner = 'Ana';
  before.server.ents.add(tame);
  before.server.ents.add(makeEntity(MOB.VUVU, x, y, z));
  before.server.ents.trySpawn(1);
  expect([...before.server.ents.entities.values()]).toEqual([tame]);
  before.server.saveAll();
  before.crash();
  const after = await boot();
  expect([...after.server.ents.entities.values()].map(e => e.tameOwner)).toEqual(['Ana']);
});
