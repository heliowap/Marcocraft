// Persistência SQLite: chunks modificados, jogadores, entidades, metadados.
// Driver: better-sqlite3 se disponível, senão node:sqlite (Node >= 22).

import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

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
  metaKeys(prefix: string): string[] {
    return (this.db.prepare('SELECT key FROM meta WHERE substr(key, 1, ?) = ?').all(prefix.length, prefix) as Array<{ key: string }>).map(row => row.key);
  }
  setMeta(key: string, value: string): void {
    this.db.prepare('INSERT OR REPLACE INTO meta(key,value) VALUES (?,?)').run(key, value);
  }
  deleteMeta(key: string): void {
    this.db.prepare('DELETE FROM meta WHERE key=?').run(key);
  }

  close(): void { this.db.close(); }
}
