import { spawn, ChildProcess } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, createWriteStream, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import net from 'node:net';
import { WorldDb } from '../../packages/server/src/db.js';
import { GAME_PORT, WEB_PORT, WEB_URL } from './ports.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const ART = join(ROOT, 'tests/e2e-web/.artifacts');


function waitTcp(port: number, ms = 30_000): Promise<void> {
  const t0 = Date.now();
  return new Promise((res, rej) => {
    const tryOnce = () => {
      const s = net.connect(port, '127.0.0.1');
      s.once('connect', () => { s.end(); res(); });
      s.once('error', () => { s.destroy(); Date.now() - t0 > ms ? rej(new Error(`tcp ${port} timeout`)) : setTimeout(tryOnce, 200); });
    };
    tryOnce();
  });
}
function waitHttp(url: string, ms = 30_000): Promise<void> {
  const t0 = Date.now();
  return new Promise((res, rej) => {
    const tryOnce = () => {
      http.get(url, (r) => { r.resume(); res(); }).on('error', () => {
        Date.now() - t0 > ms ? rej(new Error(`http ${url} timeout`)) : setTimeout(tryOnce, 200);
      });
    };
    tryOnce();
  });
}

export default async function globalSetup() {
  mkdirSync(ART, { recursive: true });
  const procs: ChildProcess[] = [];
  const worldCwd = mkdtempSync(join(tmpdir(), 'marcocraft-e2e-'));
  const cleanup = async () => {
    await Promise.all(procs.map(p => new Promise<void>(resolve => {
      if (!p.pid || p.exitCode !== null || p.signalCode !== null) return resolve();
      const fallback = setTimeout(() => p.kill('SIGKILL'), 3000);
      p.once('exit', () => { clearTimeout(fallback); resolve(); });
      p.kill('SIGTERM');
    })));
    rmSync(worldCwd, { recursive: true, force: true });
  };
  try {
    // mundo isolado em tmpdir — config gravada pelo próprio servidor se ausente
    // E2E_WORLD_THEME escolhe o tema do mundo novo (docs/mundo-tema.md); padrão 'classic'.
    const envTheme = process.env.E2E_WORLD_THEME ?? 'classic';
    if (envTheme !== 'classic' && envTheme !== 'pokemon') {
      throw new Error(`E2E_WORLD_THEME inválido: ${envTheme} (use 'classic' ou 'pokemon')`);
    }
    writeFileSync(join(worldCwd, 'server.config.json'), JSON.stringify({
      port: GAME_PORT, seed: 1337, maxPlayers: 8, viewDistance: 8,
      difficulty: 'normal', motd: 'e2e', worldDir: './world', pvp: true,
      worldTheme: envTheme,
    }));
    // Num mundo novo, o primeiro a entrar vira Operador: sem isto, o papel dependeria da ordem dos testes.
    const db = new WorldDb();
    await db.open(join(worldCwd, 'world'));
    db.setMeta('ops', JSON.stringify(['e2etester']));
    db.close();
    const serverLog = createWriteStream(join(ART, 'server.log'));
    const server = spawn(process.execPath, ['--import', import.meta.resolve('tsx'), join(ROOT, 'packages/server/src/index.ts')], {
      cwd: worldCwd,
      env: { ...process.env, MARCOCRAFT_PERF: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    server.stdout.pipe(serverLog); server.stderr.pipe(serverLog);
    procs.push(server);

    const viteLog = createWriteStream(join(ART, 'vite.log'));
    const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--port', String(WEB_PORT), '--strictPort'], {
      cwd: join(ROOT, 'packages/client'),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    vite.stdout.pipe(viteLog); vite.stderr.pipe(viteLog);
    procs.push(vite);

    await Promise.all([waitTcp(GAME_PORT), waitHttp(WEB_URL)]);
    return cleanup;
  } catch (e) {
    await cleanup();
    throw e;
  }
}
