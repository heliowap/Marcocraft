import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_VIEW_DISTANCE, MAX_PLAYERS, normalizeWorldTheme, type WorldTheme } from '@marcocraft/shared';

export interface ServerConfig {
  port: number;
  seed: number;
  maxPlayers: number;
  viewDistance: number;
  difficulty: 'pacifico' | 'facil' | 'normal' | 'dificil';
  motd: string;
  worldDir: string;
  pvp: boolean;
  allowSelfModeChange: boolean;
  /** Qualquer jogador pode se teletransportar; sem isto, só operadores. */
  allowSelfTeleport: boolean;
  /** Tema padrão para mundos criados novos; o tema gravado no mundo tem precedência. */
  worldTheme: WorldTheme;
}

export const MAX_VIEW_DISTANCE = 12;

const DEFAULT_CONFIG: ServerConfig = {
  port: 25565,
  seed: 1337,
  maxPlayers: MAX_PLAYERS,
  viewDistance: DEFAULT_VIEW_DISTANCE,
  difficulty: 'normal',
  motd: 'Servidor Marcocraft',
  worldDir: './world',
  pvp: true,
  allowSelfModeChange: true,
  allowSelfTeleport: true,
  worldTheme: 'classic',
};

export function loadConfig(dir: string): ServerConfig {
  const path = join(dir, 'server.config.json');
  if (!existsSync(path)) {
    writeFileSync(path, JSON.stringify(DEFAULT_CONFIG, null, 2) + '\n');
    return { ...DEFAULT_CONFIG };
  }
  try {
    const raw = JSON.parse(readFileSync(path, 'utf-8'));
    const cfg: ServerConfig = { ...DEFAULT_CONFIG, allowSelfModeChange: false, allowSelfTeleport: false, ...raw };
    const chunks = Math.floor(Number(cfg.viewDistance));
    cfg.viewDistance = Number.isNaN(chunks) ? DEFAULT_CONFIG.viewDistance : Math.max(1, Math.min(MAX_VIEW_DISTANCE, chunks));
    cfg.worldTheme = normalizeWorldTheme(cfg.worldTheme);
    return cfg;
  } catch (e) {
    console.error('server.config.json inválido, usando padrões restritos:', e);
    return { ...DEFAULT_CONFIG, allowSelfModeChange: false, allowSelfTeleport: false };
  }
}
