// Persistência SQLite: chunks modificados, jogadores, entidades, metadados.
// Driver: better-sqlite3 se disponível, senão node:sqlite (Node >= 22).

import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { xpForLevel } from '@marcocraft/shared';

interface StmtLike { run(...a: unknown[]): unknown; get(...a: unknown[]): unknown; all(...a: unknown[]): unknown[] }
interface DbLike { prepare(sql: string): StmtLike; exec(sql: string): void; close(): void }

export class WorldDb {
  private db!: DbLike;

  async open(dir: string): Promise<void> {
    mkdirSync(dir, { recursive: true });
    const path = join(dir, 'world.sqlite');
    let opened = false;
    try {
      const mod = await import('better-sqlite3');
      const Better = mod.default as new (p: string) => DbLike;
      this.db = new Better(path);
      opened = true;
    } catch {
      const spec = 'node:sqlite';
      const mod = await import(spec);
      const Sync = mod.DatabaseSync as unknown as new (p: string) => DbLike;
      this.db = new Sync(path);
      opened = true;
    }
    if (!opened) throw new Error('sem driver sqlite');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS chunks(cx INTEGER, cz INTEGER, data BLOB, PRIMARY KEY(cx, cz));
      CREATE TABLE IF NOT EXISTS players(name TEXT PRIMARY KEY, data TEXT);
      CREATE TABLE IF NOT EXISTS entities(id INTEGER PRIMARY KEY, data TEXT);
      CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT);
    `);
    try {
      this.migrate();
    } catch (e) {
      this.db.close();
      throw e;
    }
  }

  /** Versões do formato gravado. Cada passo roda uma vez, numa transação. */
  private migrate(): void {
    const version = Number(this.getMeta('schema') ?? 0);
    if (version >= 2) return;
    this.transaction(() => {
      // O céu contava a hora desde a meia-noite; agora é desde o amanhecer. O sol fica onde estava.
      const time = parseInt(this.getMeta('time') ?? '', 10);
      if (time >= 0) this.setMeta('time', String((time + 18000) % 24000));
      this.setMeta('schema', '2');
      if (version >= 1) return;
      const rows = this.db.prepare('SELECT name,data FROM players').all() as Array<{ name: string; data: string }>;
      for (const { name, data } of rows) {
        const player = parseObject(data);
        if (player) this.savePlayer(name, JSON.stringify(toJavaXp(player))); // ficha ilegível: fica como está
      }
    });
  }

  /** Grava tudo o que `write` gravar, ou nada. Relança o erro depois de desfazer. Não aceita aninhamento. */
  transaction<T>(write: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = write();
      this.db.exec('COMMIT');
      return result;
    } catch (e) {
      // Em erros como disco cheio o SQLite já desfez tudo, e o ROLLBACK falha.
      try { this.db.exec('ROLLBACK'); } catch { /* já desfeita */ }
      throw e;
    }
  }

  saveChunk(cx: number, cz: number, data: Uint8Array): void {
    this.db.prepare('INSERT OR REPLACE INTO chunks(cx,cz,data) VALUES (?,?,?)')
      .run(cx, cz, Buffer.from(data.buffer, data.byteOffset, data.byteLength));
  }
  loadChunk(cx: number, cz: number): Uint8Array | null {
    const row = this.db.prepare('SELECT data FROM chunks WHERE cx=? AND cz=?').get(cx, cz) as { data: Uint8Array | Buffer } | undefined;
    if (!row) return null;
    const d = row.data;
    return new Uint8Array(d.buffer as ArrayBuffer, d.byteOffset, d.byteLength);
  }

  /** Se o chunk já foi alterado e gravado alguma vez. */
  hasChunk(cx: number, cz: number): boolean {
    return this.db.prepare('SELECT 1 FROM chunks WHERE cx=? AND cz=?').get(cx, cz) !== undefined;
  }

  savePlayer(name: string, json: string): void {
    this.db.prepare('INSERT OR REPLACE INTO players(name,data) VALUES (?,?)').run(name, json);
  }
  loadPlayer(name: string): string | null {
    const row = this.db.prepare('SELECT data FROM players WHERE name=?').get(name) as { data: string } | undefined;
    return row?.data ?? null;
  }

  saveEntities(rows: Array<{ id: number; json: string }>): void {
    this.db.exec('DELETE FROM entities');
    const st = this.db.prepare('INSERT INTO entities(id,data) VALUES (?,?)');
    for (const r of rows) st.run(r.id, r.json);
  }
  loadEntities(): Array<{ id: number; json: string }> {
    const rows = this.db.prepare('SELECT id,data FROM entities').all() as Array<{ id: number; data: string }>;
    return rows.map(r => ({ id: r.id, json: r.data }));
  }

  getMeta(key: string): string | null {
    const row = this.db.prepare('SELECT value FROM meta WHERE key=?').get(key) as { value: string } | undefined;
    return row?.value ?? null;
  }
  setMeta(key: string, value: string): void {
    this.db.prepare('INSERT OR REPLACE INTO meta(key,value) VALUES (?,?)').run(key, value);
  }
  /** Pares cuja chave começa com `prefix`. */
  listMeta(prefix: string): Array<{ key: string; value: string }> {
    return this.db.prepare('SELECT key,value FROM meta WHERE substr(key,1,?)=?').all(prefix.length, prefix) as Array<{ key: string; value: string }>;
  }
  deleteMeta(key: string): void {
    this.db.prepare('DELETE FROM meta WHERE key=?').run(key);
  }

  close(): void { this.db.close(); }
}

function parseObject(json: string): object | undefined {
  try {
    const value: unknown = JSON.parse(json);
    return value && typeof value === 'object' ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Versão 1: a curva própria custava 7 × (nível + 1). Conserva o nível e a fração da barra na curva do Java. */
function toJavaXp(player: { level?: number; xp?: number }) {
  const { level = 0, xp = 0 } = player;
  const cost = xpForLevel(level);
  return { ...player, level, xp: Math.max(0, Math.min(cost - 1, Math.round(xp / (7 * (level + 1)) * cost))) };
}
