import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_VIEW_DISTANCE, MAX_PLAYERS } from '@blocaria/shared';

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
}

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
};

export function loadConfig(dir: string): ServerConfig {
  const path = join(dir, 'server.config.json');
  if (!existsSync(path)) {
    writeFileSync(path, JSON.stringify(DEFAULT_CONFIG, null, 2) + '\n');
    return { ...DEFAULT_CONFIG };
  }
  try {
    const raw = JSON.parse(readFileSync(path, 'utf-8'));
    return { ...DEFAULT_CONFIG, allowSelfModeChange: false, ...raw };
  } catch (e) {
    console.error('server.config.json inválido, usando padrões restritos:', e);
    return { ...DEFAULT_CONFIG, allowSelfModeChange: false };
  }
}
