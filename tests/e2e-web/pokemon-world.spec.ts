// Mundo de tema Pokémon de verdade: este spec sobe o PRÓPRIO servidor com
// `worldTheme: "pokemon"` no server.config.json (docs/mundo-tema.md), numa porta livre,
// e aponta o cliente para ele. O INIT chega sem adulteração: o tema vem do mundo, não do cliente.
// Por isso o spec não depende de E2E_WORLD_THEME e não interfere no servidor compartilhado da suíte.
import { spawn, type ChildProcess } from 'node:child_process';
import { createWriteStream, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { ITEM, MOBS, speciesBySlug } from '@marcocraft/shared';
import { WorldDb } from '../../packages/server/src/db.js';
import { chat, look, openMenu, setTheme, toHotbar } from './helpers.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ART = join(ROOT, 'tests/e2e-web/.artifacts');

// Roggenrola (#524): espécie nova concluída, de corpo terrestre — nasce e fica no chão à vista.
const SPECIES = speciesBySlug('roggenrola')!;
const KIND = SPECIES.kind;
const FULL_BALL = ITEM.POKEBOLA + KIND;

let server: ChildProcess;
let worldCwd = '';
let address = '';

async function freePort(): Promise<number> {
  const probe = net.createServer();
  await new Promise<void>((res, rej) => { probe.once('error', rej); probe.listen(0, '127.0.0.1', () => res()); });
  const port = (probe.address() as net.AddressInfo).port;
  await new Promise<void>(res => probe.close(() => res()));
  return port;
}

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

test.beforeAll(async () => {
  mkdirSync(ART, { recursive: true });
  const port = await freePort();
  address = `localhost:${port}`;
  worldCwd = mkdtempSync(join(tmpdir(), 'marcocraft-pokemon-'));
  writeFileSync(join(worldCwd, 'server.config.json'), JSON.stringify({
    port, seed: 1337, maxPlayers: 4, viewDistance: 8,
    difficulty: 'normal', motd: 'e2e-pokemon', worldDir: './world', pvp: true,
    worldTheme: 'pokemon',
  }));
  // Num mundo novo o primeiro a entrar vira Operador; gravar o papel antes garante o /summon e o /give.
  const db = new WorldDb();
  await db.open(join(worldCwd, 'world'));
  db.setMeta('ops', JSON.stringify(['e2etester']));
  db.close();
  const serverLog = createWriteStream(join(ART, 'pokemon-server.log'));
  server = spawn(process.execPath, ['--import', import.meta.resolve('tsx'), join(ROOT, 'packages/server/src/index.ts')], {
    cwd: worldCwd,
    env: { ...process.env, MARCOCRAFT_PERF: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout!.pipe(serverLog);
  server.stderr!.pipe(serverLog);
  await waitTcp(port);
});

test.afterAll(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const done = new Promise<void>(res => {
      const fallback = setTimeout(() => { server.kill('SIGKILL'); res(); }, 3000);
      server.once('exit', () => { clearTimeout(fallback); res(); });
    });
    server.kill('SIGTERM');
    await done;
  }
  if (worldCwd) rmSync(worldCwd, { recursive: true, force: true });
});

/** Direção livre para invocar, medida no estado atual do mundo (versão simples da do battle.spec). */
async function clearYaw(page: Page, height: number): Promise<number> {
  return page.evaluate(h => {
    const { player, world } = (window as any).__marcocraft;
    for (let turn = 0; turn < 16; turn++) {
      const yaw = -Math.PI + turn * Math.PI / 8;
      const sx = player.body.x - Math.sin(yaw) * 3;
      const sz = player.body.z - Math.cos(yaw) * 3;
      let free = true;
      for (const oy of [.1, h / 2, h - .1]) {
        if (world.getBlock(Math.floor(sx), Math.floor(player.body.y + 1 + oy), Math.floor(sz)) !== 0) { free = false; break; }
      }
      if (!free) continue;
      for (let by = Math.floor(player.body.y + 1); by >= Math.floor(player.body.y) - 4; by--) {
        if (world.getBlock(Math.floor(sx), by, Math.floor(sz)) !== 0) return yaw;
      }
    }
    throw new Error('Nenhuma direção livre para invocar');
  }, height);
}

test('mundo Pokémon invoca, renderiza e captura uma espécie nova', async ({ page }) => {
  test.setTimeout(150_000);
  await openMenu(page, { viewDistance: 3, server: address });
  // Trocar o Tema recarrega a página: espere o documento novo inicializar antes de entrar (como no battle.spec).
  const themeButton = page.locator('#start #theme');
  const reloading = !/Expedição Aurora/.test(await themeButton.innerText());
  if (reloading) await page.evaluate(() => { (window as any).__beforeTheme = true; });
  await setTheme(page, 'aurora');
  if (reloading) {
    await page.waitForFunction(() => !(window as any).__beforeTheme, null, { timeout: 20_000 });
    await page.waitForFunction(() => !!(window as any).__marcocraft, null, { timeout: 20_000 });
  }
  await page.getByText('Entrar no jogo').click();
  await page.waitForFunction(() => (window as any).__marcocraft.playing === true, null, { timeout: 30_000 });
  // O tema veio do INIT do mundo, sem adulteração no cliente.
  const theme = await page.evaluate(async () => {
    const mod = await (new Function('return import("/src/world-theme.ts")')() as Promise<{ worldTheme(): string }>);
    return mod.worldTheme();
  });
  expect(theme).toBe('pokemon');

  await chat(page, '/gamemode criativo');
  await chat(page, `/give E2ETester ${ITEM.POKEBOLA} 1`);
  await chat(page, '/tp -31.5 70 -27.5');
  await chat(page, '/time set dia');
  await page.waitForFunction(() => {
    const g = (window as any).__marcocraft;
    return g.player.gamemode === 1 && Math.abs(g.player.body.y - 70) < .1 && g.world.getBlock(-31, 69, -28) !== 0;
  });
  await toHotbar(page, 0, 0);
  await page.waitForFunction((pokebola) => {
    const g = (window as any).__marcocraft;
    return g.ui.inv[27 + g.player.hotbarSlot]?.id === pokebola;
  }, ITEM.POKEBOLA);

  const yaw = await clearYaw(page, MOBS[KIND]!.height);
  await look(page, yaw);
  const beforeSummon = await page.evaluate(() => new Set((window as any).__marcocraft.entities.keys()));
  await chat(page, '/summon roggenrola');
  // A criatura invocada (id novo) existe na cena e o modelo carrega de verdade — não é a caixa substituta.
  const summoned = await page.waitForFunction(([kind, before]) => {
    const g = (window as any).__marcocraft;
    for (const view of g.entities.values() as Iterable<any>) {
      if (view.kind !== kind || (before as number[]).includes(view.snap.id)) continue;
      if (!view.modelLoaded || view.modelIsFallback) return false;
      let meshes = 0;
      view.group.traverse((o: any) => { if (o.isMesh) meshes++; });
      if (meshes > 1 && view.group.parent === g.renderer.entityGroup) return view.snap.id;
    }
    return false;
  }, [KIND, [...beforeSummon]] as const, { timeout: 30_000 });
  const summonedId = await summoned.jsonValue() as number;
  await page.screenshot({ path: join(ART, 'pokemon-world-invocado.png') });

  // Ela anda: a mira a acompanha até a esfera na mão capturá-la. Mira e clique no mesmo quadro,
  // como no duelo: em WebGL por software o alvo se move entre quadros lentos. Se ela vagar para
  // longe, o jogador vai até ela em vez de invocar outra.
  const aiming = await page.evaluate(id => {
    const { entities, player, net } = (window as any).__marcocraft;
    let moveAt = 0;
    return window.setInterval(() => {
      const target = entities.get(id) as any;
      if (!target) return;
      const { x, y, z, height } = target.volume;
      const dx = x - player.visualX, dy = y + height / 2 - player.visualEyeY, dz = z - player.visualZ;
      player.yaw = Math.atan2(-dx, -dz);
      player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      const now = performance.now();
      if (Math.hypot(dx, dy, dz) > 4 && now >= moveAt) {
        moveAt = now + 3000;
        net.sendChat(`/tp ${x} ${y} ${z}`);
      }
    }, 30);
  }, summonedId);
  const heldId = () => page.evaluate(() => {
    const g = (window as any).__marcocraft;
    return g.ui.inv[27 + g.player.hotbarSlot]?.id;
  });
  try {
    // Um gesto pode falhar se ela sai da mira no meio do quadro ou foge do Alcance: tenta de novo.
    await expect(async () => {
      if (await heldId() !== FULL_BALL) {
        await page.evaluate(id => {
          const g = (window as any).__marcocraft;
          const { player, entities, input } = g;
          const target = entities.get(id) as any;
          if (!target) return;
          const { x, y, z, height } = target.volume;
          const dx = x - player.visualX, dy = y + height / 2 - player.visualEyeY, dz = z - player.visualZ;
          if (Math.hypot(dx, dy, dz) > 4) return;
          player.yaw = Math.atan2(-dx, -dz);
          player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
          input.pressed.add('Mouse2');
        }, summonedId);
        await page.waitForTimeout(500);
      }
      // A esfera vazia vira a esfera ocupada da espécie no slot ativo.
      await expect.poll(heldId, { timeout: 2000 }).toBe(FULL_BALL);
    }).toPass({ timeout: 30_000 });
    // A criatura capturada sai da cena.
    await page.waitForFunction(id => !(window as any).__marcocraft.entities.has(id), summonedId);
  } finally {
    await page.evaluate(id => clearInterval(id), aiming);
  }
  const held = await page.evaluate(() => {
    const g = (window as any).__marcocraft;
    return g.ui.inv[27 + g.player.hotbarSlot];
  });
  expect(held).toMatchObject({ id: FULL_BALL, count: 1 });
  await page.screenshot({ path: join(ART, 'pokemon-world-captura.png') });
});
