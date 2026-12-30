import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  B, ITEM, MOB, ballItemId, emptyStack, mkStack, type Stack,
  PROTOCOL_VERSION, Reader, S2C, Writer,
} from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';
import { WorldDb, CURRENT_SCHEMA } from '../packages/server/src/db';
import { Containers } from '../packages/server/src/containers';
import { makeEntity, restoreEntity } from '../packages/server/src/entities';
import { swimmableVolume } from '../packages/server/src/habitat';
import { runCommand } from '../packages/server/src/commands';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';

const rawSqlite = () => (process.getBuiltinModule('node:sqlite') as { DatabaseSync: new (p: string) => { prepare(sql: string): { get(...a: unknown[]): unknown }; close(): void } }).DatabaseSync;

let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'mundo-tema-')); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

async function openDb(d = dir): Promise<WorldDb> {
  const db = new WorldDb();
  await db.open(d);
  return db;
}

function rawMeta(file: string, key: string): string | undefined {
  const db = new (rawSqlite())(file);
  try {
    const row = db.prepare('SELECT value FROM meta WHERE key=?').get(key) as { value?: string } | undefined;
    return row?.value;
  } finally { db.close(); }
}

async function openServer(theme: 'classic' | 'pokemon', worldDir = dir): Promise<GameServer> {
  const server = new GameServer();
  server.cfg = {
    port: 0, seed: 1337, maxPlayers: 8, viewDistance: 2, difficulty: 'normal', motd: 'teste',
    worldDir, pvp: true, allowSelfModeChange: true, allowSelfTeleport: true, worldTheme: theme,
  };
  await server.openWorld(null);
  return server;
}

async function closeServer(server: GameServer): Promise<void> {
  server.db.close();
  server.world.dispose();
}

describe('schema v3, backup e tema do mundo', () => {
  it('cria backup pré-v3 de save antigo, converte uma vez e preserva o backup', async () => {
    let db = await openDb();
    db.setMeta('schema', '1');
    db.setMeta('time', '12000');
    db.savePlayer('ana', JSON.stringify({ level: 5, xp: 10, inventory: [mkStack(ITEM.CARVAO, 3)] }));
    const backupPath = db.preV3Backup;
    db.close();
    expect(existsSync(backupPath)).toBe(false);

    db = await openDb();
    expect(db.getMeta('schema')).toBe(String(CURRENT_SCHEMA));
    expect(db.getMeta('worldTheme')).toBe('classic');
    expect(db.getMeta('time')).toBe('6000');
    expect(existsSync(backupPath)).toBe(true);
    expect(db.preV3Backup).toBe(backupPath);
    db.close();

    // O backup é o arquivo anterior à migração: serve para downgrade/restauração.
    expect(rawMeta(backupPath, 'schema')).toBe('1');
    expect(rawMeta(backupPath, 'time')).toBe('12000');
    expect(rawMeta(backupPath, 'worldTheme')).toBeUndefined();
    expect(rawMeta(join(dir, 'world.sqlite'), 'schema')).toBe('3');

    // Reabrir não reaplica migração nem sobrescreve o backup.
    db = await openDb();
    expect(db.getMeta('worldTheme')).toBe('classic');
    expect(rawMeta(backupPath, 'schema')).toBe('1');
    db.close();
  });

  it('mundo novo e vazio não recebe worldTheme no banco; servidor usa a configuração como padrão', async () => {
    const db = await openDb();
    expect(db.getMeta('schema')).toBe(String(CURRENT_SCHEMA));
    expect(db.getMeta('worldTheme')).toBeNull();
    expect(existsSync(db.preV3Backup)).toBe(false);
    db.close();

    const s = await openServer('pokemon');
    expect(s.worldTheme).toBe('pokemon');
    expect(s.db.getMeta('worldTheme')).toBe('pokemon');
    await closeServer(s);

    // A configuração não converte um mundo existente: o metadado tem precedência.
    const again = await openServer('classic');
    expect(again.worldTheme).toBe('pokemon');
    await closeServer(again);
  });

  it('save antigo sem worldTheme continua Clássico mesmo com config Pokémon', async () => {
    let db = await openDb();
    db.setMeta('schema', '2');
    db.setMeta('time', '0');
    db.close();
    const s = await openServer('pokemon');
    expect(s.worldTheme).toBe('classic');
    await closeServer(s);
  });

  it('recusa abrir banco de schema mais novo (downgrade incompatível)', async () => {
    let db = await openDb();
    db.setMeta('schema', String(CURRENT_SCHEMA + 1));
    db.close();
    await expect(openDb()).rejects.toThrow(/versão mais nova/);
  });

  it('conversão explícita faz backup, exige mundo sem jogadores e limpa entidades bloqueadas', async () => {
    const server = await openServer('pokemon');
    server.ents.add(makeEntity(1002, 0, 60, 0));
    server.ents.add(makeEntity(1, 0, 60, 0));
    expect(server.ents.entities.size).toBe(2);

    server.playerMap.set(99, {} as ServerPlayer);
    expect(() => server.convertWorldTheme('classic')).toThrow(/Saia do mundo/);
    server.playerMap.delete(99);

    const { backup, theme } = server.convertWorldTheme('classic');
    expect(theme).toBe('classic');
    expect(existsSync(backup)).toBe(true);
    expect(rawMeta(backup, 'worldTheme')).toBe('pokemon');
    expect(server.db.getMeta('worldTheme')).toBe('classic');
    expect([...server.ents.entities.values()].map(e => e.kind)).toEqual([1]);
    await closeServer(server);

    const reopened = await openServer('pokemon');
    expect(reopened.worldTheme).toBe('classic');
    await closeServer(reopened);
  });
});

describe('bloqueio do conteúdo novo no mundo Clássico', () => {
  it('restoreEntity descarta kind/item desconhecido ou bloqueado no tema', () => {
    const legacy = { kind: 1, x: 1, y: 60, z: 2 };
    const newMob = { kind: 1002, x: 1, y: 60, z: 2 };
    const unknown = { kind: 9999, x: 1, y: 60, z: 2 };
    expect(restoreEntity(legacy, 0, 'classic')).toMatchObject({ kind: 1 });
    expect(restoreEntity(legacy, 0, 'pokemon')).toMatchObject({ kind: 1 });
    expect(restoreEntity(newMob, 0, 'classic')).toBeUndefined();
    expect(restoreEntity(newMob, 0, 'pokemon')).toMatchObject({ kind: 1002 });
    expect(restoreEntity(unknown, 0, 'classic')).toBeUndefined();
    expect(restoreEntity(unknown, 0, 'pokemon')).toBeUndefined();
    const drop = (itemId: number) => ({ kind: MOB.ITEM_DROP, x: 1, y: 60, z: 2, itemId, itemCount: 1 });
    expect(restoreEntity(drop(ballItemId(1002)), 0, 'classic')).toBeUndefined();
    expect(restoreEntity(drop(ballItemId(1002)), 0, 'pokemon')).toMatchObject({ kind: MOB.ITEM_DROP });
    expect(restoreEntity(drop(ballItemId(2)), 0, 'classic')).toMatchObject({ kind: MOB.ITEM_DROP });
    expect(restoreEntity(drop(99999), 0, 'pokemon')).toBeUndefined();
  });

  it('baús e fornalhas descartam itens novos ao abrir no Clássico e preservam no Pokémon', async () => {
    const db = await openDb();
    const slots: Stack[] = Array.from({ length: 27 }, emptyStack);
    slots[0] = mkStack(ballItemId(1002), 1);
    slots[1] = mkStack(ITEM.CARVAO, 3);
    slots[2] = mkStack(ballItemId(2), 1);
    db.setMeta('chest_1,64,0', JSON.stringify(slots));
    const classic = new Containers(db, () => B.CHEST, () => 'classic').open({ x: 1, y: 64, z: 0 })!;
    expect(classic.parts[0][0].count).toBe(0);
    expect(classic.parts[0][1]).toEqual(mkStack(ITEM.CARVAO, 3));
    expect(classic.parts[0][2]).toEqual(mkStack(ballItemId(2), 1));
    const pokemon = new Containers(db, () => B.CHEST, () => 'pokemon').open({ x: 1, y: 64, z: 0 })!;
    expect(pokemon.parts[0][0]).toEqual(mkStack(ballItemId(1002), 1));
    db.close();
  });

  it('soltura aquática valida largura e altura inteiras do corpo', () => {
    const getBlock = (x: number, y: number, z: number) =>
      y >= 55 && y <= 63 && x >= -1 && x <= 1 && z >= -1 && z <= 1 ? B.WATER_0 : B.AIR;
    expect(swimmableVolume(getBlock, .5, 60, .5, 1, .5)).toBe(true);
    expect(swimmableVolume(getBlock, .5, 60, .5, 2, 1)).toBe(true);
    expect(swimmableVolume(getBlock, .5, 60, .5, 4, .5)).toBe(false); // largo demais para a poça
    expect(swimmableVolume(getBlock, .5, 60, .5, 1, 5)).toBe(false); // raso demais para o corpo
    expect(swimmableVolume(getBlock, .5, 64, .5, 1, .5)).toBe(false); // fora da água
  });

  it('/summon e /give bloqueiam espécie/esfera novas no Clássico e liberam no Pokémon', async () => {
    const world = await openServer('classic');
    const p = newPlayer(1_000_001, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], 'Ana');
    p.op = true;
    world.playerMap.set(p.id, p);
    world.nameIndex.set('ana', p.id);
    const chat = vi.spyOn(world, 'sendChatTo');
    const spawn = vi.spyOn(world, 'spawnEntity').mockImplementation(() => {});
    const give = vi.spyOn(world, 'givePlayerItem').mockImplementation((_id, s) => s);

    runCommand(world, p, '/summon Ivysaur');
    expect(spawn).not.toHaveBeenCalled();
    expect(chat.mock.lastCall![1]).toContain('só existe em mundo de tema Pokémon');

    runCommand(world, p, '/summon Mr. Mime');
    expect(spawn).not.toHaveBeenCalled();
    runCommand(world, p, '/summon vuvu');
    expect(spawn.mock.lastCall![0].kind).toBe(1);
    runCommand(world, p, '/summon Charizard');
    expect(spawn.mock.lastCall![0].kind).toBe(MOB.PIRRE);

    runCommand(world, p, '/give Ana esfera_ocupada_1002');
    expect(give).not.toHaveBeenCalled();
    expect(chat.mock.lastCall![1]).toContain('só existe em mundo de tema Pokémon');
    runCommand(world, p, '/give Ana 2602');
    expect(give).not.toHaveBeenCalled();
    runCommand(world, p, '/give Ana esfera_ocupada_2');
    expect(give).toHaveBeenCalledWith(p.id, mkStack(ballItemId(2), 1));
    runCommand(world, p, '/give Ana 1100 2');
    expect(give).toHaveBeenCalledWith(p.id, mkStack(ITEM.CARVAO, 2));

    // givePlayerItem real também rejeita item bloqueado (mesmo vindo de caminho criativo).
    give.mockRestore();
    const blocked = world.givePlayerItem(p.id, mkStack(ballItemId(1002), 1));
    expect(blocked).toEqual(mkStack(ballItemId(1002), 1));
    expect(p.inventory.some(s => s.id === ballItemId(1002))).toBe(false);
    await closeServer(world);

    const otherDir = mkdtempSync(join(tmpdir(), 'mundo-tema-pokemon-'));
    try {
      const mon = await openServer('pokemon', otherDir);
      const q = newPlayer(1_000_002, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], 'Bia');
      q.op = true;
      mon.playerMap.set(q.id, q);
      mon.nameIndex.set('bia', q.id);
      const spawn2 = vi.spyOn(mon, 'spawnEntity').mockImplementation(() => {});
      const give2 = vi.spyOn(mon, 'givePlayerItem').mockImplementation((_id, s) => s);
      runCommand(mon, q, '/summon ivysaur');
      expect(spawn2.mock.lastCall![0].kind).toBe(1002);
      runCommand(mon, q, '/summon type-null');
      expect(spawn2.mock.lastCall![0].kind).toBe(1772);
      runCommand(mon, q, '/summon great-tusk');
      expect(spawn2.mock.lastCall![0].kind).toBe(1984);
      runCommand(mon, q, '/summon mime Jr.');
      expect(spawn2.mock.lastCall![0].kind).toBe(1439); // Mime Jr. #439
      runCommand(mon, q, '/give Bia 2602 1');
      expect(give2).toHaveBeenCalledWith(q.id, mkStack(2602, 1));
      await closeServer(mon);
    } finally { rmSync(otherDir, { recursive: true, force: true }); }
  });

  it('inventário, mão secundária e cursor de save antigo são sanitizados ao entrar no Clássico', async () => {
    const server = await openServer('classic');
    const saved = {
      x: 0.5, y: 66, z: -17.5, gamemode: 0,
      inventory: [mkStack(ballItemId(1002), 1), mkStack(ITEM.CARVAO, 4)],
      armor: [mkStack(1002, 1)], offhand: mkStack(ballItemId(1002), 1),
      cursorItem: mkStack(ballItemId(1002), 1), craftGrid: [mkStack(ballItemId(1002), 1), mkStack(ITEM.CARVAO, 1)],
    };
    const originalLoad = server.db.loadPlayer.bind(server.db);
    server.db.loadPlayer = (name: string) => name === 'ana' ? JSON.stringify(saved) : originalLoad(name);
    const packets: Uint8Array[] = [];
    const ws = { readyState: 1, OPEN: 1, send: (d: Uint8Array) => packets.push(new Uint8Array(d)), close() {}, ping() {}, on() {} };
    const p = (server as unknown as { onHello(ws: unknown, r: Reader): ServerPlayer | null })
      .onHello(ws, new Reader(new Writer().u8(PROTOCOL_VERSION).str('Ana').out()));
    expect(p).toBeTruthy();
    expect(p!.inventory[0].count).toBe(0);
    expect(p!.inventory[1]).toEqual(mkStack(ITEM.CARVAO, 5)); // 4 da mochila + 1 do grid devolvido
    expect(p!.armor[0].count).toBe(0);
    expect(p!.offhand.count).toBe(0);
    expect(p!.cursorItem.count).toBe(0);
    expect(p!.craftGrid.every(s => s.count === 0)).toBe(true);
    expect(packets.some(pkt => pkt[0] === S2C.INIT)).toBe(true);
    await closeServer(server);
  });
});
