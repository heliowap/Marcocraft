import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { B, ITEM, mkStack } from '@marcocraft/shared';
import { Containers } from '../packages/server/src/containers';
import { WorldDb } from '../packages/server/src/db';

let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'mundo-')); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

async function open(): Promise<WorldDb> {
  const db = new WorldDb();
  await db.open(dir);
  return db;
}
const player = (db: WorldDb, name: string) => JSON.parse(db.loadPlayer(name)!);

it('H-19: jogador salvo na curva antiga mantém nível e fração da barra, uma única vez', async () => {
  let db = await open();
  db.deleteMeta('schema'); // mundo gravado antes desta versão
  db.savePlayer('ana', JSON.stringify({ x: 1, level: 10, xp: 38, inventory: [mkStack(ITEM.CARVAO, 3)] }));
  db.savePlayer('bia', JSON.stringify({ level: 40, xp: 286 }));
  db.savePlayer('caio', JSON.stringify({ x: 2 }));
  db.savePlayer('davi', '{quebrado');
  db.close();

  db = await open();
  // Nível 10: 38 de 77 era 49%; agora custa 27, então 13.
  expect(player(db, 'ana')).toEqual({ x: 1, level: 10, xp: 13, inventory: [mkStack(ITEM.CARVAO, 3)] });
  // Nível 40: 286 de 287. A barra quase cheia não vira um nível a mais (custo 202).
  expect(player(db, 'bia')).toEqual({ level: 40, xp: 201 });
  expect(player(db, 'caio')).toEqual({ x: 2, level: 0, xp: 0 });
  expect(db.loadPlayer('davi')).toBe('{quebrado');
  db.close();

  db = await open();
  expect(player(db, 'ana').xp).toBe(13);
  db.close();
});

it('a hora gravada vira a do Java uma única vez, com o sol no mesmo lugar', async () => {
  let db = await open();
  db.setMeta('schema', '1');
  db.setMeta('time', '12000'); // meio-dia no relógio antigo
  db.savePlayer('ana', JSON.stringify({ level: 10, xp: 13 }));
  for (let i = 0; i < 2; i++) {
    db.close();
    db = await open();
    expect(db.getMeta('time')).toBe('6000');
    expect(player(db, 'ana')).toEqual({ level: 10, xp: 13 }); // o XP já estava convertido
  }
  db.close();
});

it('H-19: erro de gravação desfaz a conversão inteira e impede abrir; o mundo abre depois do conserto', async () => {
  const raw = (db: WorldDb) => (db as unknown as { db: { exec(sql: string): void } }).db;
  let db = await open();
  db.deleteMeta('schema');
  db.savePlayer('ana', JSON.stringify({ level: 10, xp: 38 }));
  db.savePlayer('bia', JSON.stringify({ level: 10, xp: 38 }));
  raw(db).exec("CREATE TRIGGER falha BEFORE INSERT ON players WHEN NEW.name='bia' BEGIN SELECT RAISE(ABORT,'disco cheio'); END");
  db.close();
  await expect(open()).rejects.toThrow('disco cheio');

  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const file = new DatabaseSync(join(dir, 'world.sqlite'));
  expect(file.prepare('SELECT data FROM players').all().map(row => JSON.parse(String(row.data)).xp)).toEqual([38, 38]);
  expect(file.prepare("SELECT * FROM meta WHERE key='schema'").all()).toEqual([]);
  file.exec('DROP TRIGGER falha');
  file.close();

  db = await open();
  expect([player(db, 'ana').xp, player(db, 'bia').xp]).toEqual([13, 13]);
  db.close();
});

it('R-30: a fornalha continua após reiniciar sem ninguém abri-la, também em coordenadas negativas', async () => {
  const furnaces = [{ x: -7, y: 64, z: -1200 }, { x: 40, y: 3, z: 9 }];
  const block = (x: number, y: number, z: number) =>
    furnaces.some(f => f.x === x && f.y === y && f.z === z) ? B.FURNACE : B.AIR;
  let db = await open();
  let containers = new Containers(db, block);
  for (const at of furnaces) {
    const { parts } = containers.open(at)!;
    parts[0].splice(0, 2, mkStack(B.ORE_IRON), mkStack(ITEM.CARVAO));
  }
  containers.save();
  db.close();

  db = await open();
  containers = new Containers(db, block);
  containers.resume();
  for (let i = 0; i < 200; i++) containers.tick(() => {});
  for (const at of furnaces) expect(containers.open(at)!.parts[0][2]).toMatchObject({ id: ITEM.FERRO, count: 1 });
  db.close();
});
