import { expect, it, vi } from 'vitest';
import { runCommand } from '../packages/server/src/commands';
import type { GameServer } from '../packages/server/src/server';
import type { ServerPlayer } from '../packages/server/src/player';

it('preserva permissões e restringe a troca livre ao próprio jogador', () => {
  const player = { op: false, gamemode: 0, body: { flying: false } } as ServerPlayer;
  const other = { gamemode: 0, body: {} } as ServerPlayer;
  const server = {
    cfg: { allowSelfModeChange: false }, sendChatTo: vi.fn(), dismountPlayer: vi.fn(), playerByName: () => other,
  } as unknown as GameServer;
  runCommand(server, player, '/gm criativo');
  expect(player.gamemode).toBe(0);
  server.cfg.allowSelfModeChange = true;
  runCommand(server, player, '/gm criativo');
  expect(player.gamemode).toBe(1);
  expect(player.body.flying).toBe(true);
  runCommand(server, player, '/gm criativo Outro');
  expect(other.gamemode).toBe(0);
  runCommand(server, player, '/gm espectador');
  expect(player.gamemode).toBe(1);
  runCommand(server, player, '/gm sobrevivencia');
  expect(player.body.flying).toBe(false);
  expect(player.gamemode).toBe(0);
});

it('libera a troca individual em mundos novos, preservando restrições existentes', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { loadConfig } = await import('../packages/server/src/config');
  const dir = mkdtempSync(join(tmpdir(), 'modo-marcocraft-'));
  try {
    expect(loadConfig(dir).allowSelfModeChange).toBe(true);
    for (const raw of [{allowSelfModeChange:false},{}]) {
      writeFileSync(join(dir, 'server.config.json'), JSON.stringify(raw));
      expect(loadConfig(dir).allowSelfModeChange).toBe(false);
    }
  } finally {
    rmSync(dir, {recursive:true, force:true});
  }
});
