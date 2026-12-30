// Servidor real em processo separado. Cada execução usa seu próprio SQLite e uma porta do SO.
// O par e2e.mjs + e2e_persist.mjs roda duas vezes, uma por tema de mundo (`worldTheme` na
// server.config.json; ver docs/mundo-tema.md): primeiro no Clássico, depois no Pokémon.
// No tema Pokémon o spawn natural usa a tabela das 1025 espécies, mas as criaturas legadas
// que o e2e invoca e captura (Vuvu, Pirrê, Brasilha, Esquálido) existem nos dois temas.
// Com --bench, o bench-start roda só no tema Clássico: a densidade de spawn não muda a
// inicialização medida e rodar duas vezes só dobraria o custo.
import { fork, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

async function run(world, script, ...args) {
  const server = fork(new URL(import.meta.url), ['--server'], {
    cwd: world, execArgv: ['--import', import.meta.resolve('tsx')],
  });
  const exited = once(server, 'exit');
  try {
    const port = await Promise.race([
      once(server, 'message').then(([port]) => port),
      exited.then(() => { throw new Error('Servidor terminou antes de abrir a porta'); }),
    ]);
    const child = spawn(process.execPath, [fileURLToPath(new URL(script, import.meta.url)), ...args], {
      env: { ...process.env, MARCOCRAFT_TEST_PORT: String(port) },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    let output = '';
    child.stdout.on('data', data => { process.stdout.write(data); output += data; });
    const [code] = await once(child, 'close');
    if (code !== 0) throw new Error(script + ' falhou');
    return output;
  } finally {
    server.kill('SIGTERM');
    const [code] = await exited;
    if (code !== 0) throw new Error('Falha ao encerrar o servidor');
  }
}

if (process.argv[2] === '--server' && process.send) {
  const { GameServer } = await import('../packages/server/src/server.ts');
  const server = new GameServer();
  await server.start();
  if (!server.wss.address()) await once(server.wss, 'listening');
  process.once('disconnect', () => server.shutdown());
  process.send(server.wss.address().port);
} else {
  // Um mundo por tema: o teste de persistência precisa do mesmo save em que o e2e rodou.
  async function inWorld(worldTheme, body) {
    const world = await mkdtemp(join(tmpdir(), 'marcocraft-ws-'));
    try {
      await writeFile(join(world, 'server.config.json'), JSON.stringify({ port: 0, seed: 1337, worldTheme }));
      await body(world);
    } finally {
      await rm(world, { recursive: true, force: true });
    }
  }
  if (process.argv.includes('--bench')) {
    await inWorld('classic', (world) => run(world, 'bench-start.mjs'));
  } else {
    for (const worldTheme of ['classic', 'pokemon']) {
      console.log(`== mundo ${worldTheme} ==`);
      await inWorld(worldTheme, async (world) => {
        const output = await run(world, 'e2e.mjs');
        const marker = /^MARKER=(-?\d+,-?\d+,-?\d+)$/m.exec(output)?.[1];
        if (!marker) throw new Error('Marcador ausente');
        await run(world, 'e2e_persist.mjs', marker);
      });
    }
  }
}
