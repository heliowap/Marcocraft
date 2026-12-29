function port(name: string, fallback: number): number {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value < 1 || value > 65535) throw new Error(`${name} inválida: ${process.env[name]}`);
  return value;
}

/** Portas da suíte. Troque as duas para rodar em paralelo com outro worktree. */
export const WEB_PORT = port('MARCOCRAFT_WEB_PORT', 3100);
export const GAME_PORT = port('MARCOCRAFT_GAME_PORT', 25566);
export const WEB_URL = `http://localhost:${WEB_PORT}`;
export const GAME_SERVER = `localhost:${GAME_PORT}`;
