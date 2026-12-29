import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { C2S, Reader, S2C, Writer } from '@marcocraft/shared';
import { ChunkManager } from '../packages/server/src/chunks';
import { loadConfig } from '../packages/server/src/config';
import { EntityManager } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

it.each([
  ['servidor com distância 1', 1, 8],
  ['servidor com distância 0', 0, 8],
  ['cliente que pede 0', 8, 0],
])('%s: os 3×3 chunks da entrada chegam em menos de dois segundos', (_name, viewDistance, asked) => {
  const server = new GameServer();
  server.cfg = { viewDistance } as typeof server.cfg;
  server.db.loadChunk = () => null;
  server.world = new ChunkManager(1337, server.db, null);
  server.ents = new EntityManager(server.world, server);
  const got = new Set<string>();
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send(d: Uint8Array) {
    const r = new Reader(d.subarray(1));
    if (d[0] === S2C.CHUNK) got.add(`${r.i32()},${r.i32()}`);
  } } as unknown as ServerPlayer['ws'], 'Novo');
  p.x = p.z = 8;
  server.playerMap.set(p.id, p);
  const inside = server as unknown as { sendSnapshots(): void; onPacket(p: ServerPlayer, op: number, r: Reader): void };
  inside.onPacket(p, C2S.SET_SETTINGS, new Reader(new Writer().u8(asked).u8(0).out()));
  for (let i = 0; i < 39; i++) { server.world.tick(++server.tick); inside.sendSnapshots(); }
  for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) expect(got).toContain(`${x},${z}`);
  server.world.dispose();
});

it.each([[1, 1], [0, 1], [-3, 1], [99, 12], ['6', 6], ['longe', 8], [2.7, 2]])('viewDistance %j na configuração vale %i', (raw, chunks) => {
  const dir = mkdtempSync(join(tmpdir(), 'cfg-'));
  try {
    writeFileSync(join(dir, 'server.config.json'), JSON.stringify({ viewDistance: raw }));
    expect(loadConfig(dir).viewDistance).toBe(chunks);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
