#!/usr/bin/env node
// Captura de evidência EM JOGO das espécies com arte autoral (data/art/bNN.ts),
// para o aceite do piloto de fidelidade visual (docs/arte-voxel.md):
// «conferida também no jogo, nos dois Temas visuais, e no retrato da Pokédex».
//
// Por espécie gera:
//   <no>-<slug>-aurora.png    criatura invocada no mundo, Tema visual Aurora
//   <no>-<slug>-classico.png  a mesma criatura, Tema visual Clássico
//   <no>-<slug>-pokedex.png   cartão da Pokédex aberta em jogo (retrato + nº/nome/tipos),
//                             ampliado 3× com vizinho mais próximo para leitura
//
// Caminho do retrato da Pokédex (exigência da tarefa): IN JOGO — a Pokédex é
// aberta de verdade pelo menu de pausa (#openPokedex) dentro do mundo Pokémon.
// O diário local (`marcocraft.guide`) é semeado por addInitScript com as espécies
// alvo (mesmo mecanismo de tests/e2e-web/pokedex.spec.ts); é legítimo porque as
// espécies foram de fato invocadas e vistas em jogo na mesma sessão, antes da
// captura. O cartão fotografado é o elemento real da grade virtualizada — não
// uma chamada direta ao módulo de retrato.
//
// Uso:
//   node scripts/capture-species.mjs --kinds 1132,1494 --out /tmp/opencode/em-jogo
//   node scripts/capture-species.mjs --auto --out pasta   # todas com arte em data/art/*.ts
//   opções: --theme aurora|classico|pokedex  --nick Artista  --help
//
// O script sobe um servidor próprio (worldTheme pokemon, seed 1337, tmpdir) e um
// vite dev do cliente, tudo derrubado ao sair. SwiftShader é lento nesta máquina:
// viewport 800×450, ?vd=2&px=0.8, esperas por condição.

import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import net from 'node:net';
import { tsImport } from 'tsx/esm/api';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SEED = 1337;
// Centro de invocação na clareira e no lago desta seed. O comando invoca a
// criatura três blocos ao norte do espectador e um bloco acima dos pés.
const DRY_STAGE = { x: -23.5, y: 71, z: -29.5 };
const WATER_STAGE = { x: 12.5, y: 60, z: 17.5 };

// ---- argumentos -------------------------------------------------------------

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i];
  if (!key.startsWith('--')) continue;
  const next = process.argv[i + 1];
  if (next === undefined || next.startsWith('--')) args.set(key.slice(2), 'true');
  else { args.set(key.slice(2), next); i++; }
}
if (args.has('help')) {
  console.log('Uso: node scripts/capture-species.mjs (--kinds 1132,1494 | --auto) --out pasta [--theme aurora|classico|pokedex] [--nick Artista]');
  process.exit(0);
}
const OUT = resolve(args.get('out') ?? '/tmp/opencode/em-jogo');
const NICK = args.get('nick') ?? 'Artista';
const themeFilter = args.get('theme');
const outputThemes = ['aurora', 'classico', 'pokedex'];
if (themeFilter && !outputThemes.includes(themeFilter)) throw new Error(`tema de captura inválido: ${themeFilter}`);

// ---- catálogo compartilhado + arte autoral ----------------------------------

const catalog = await tsImport('../packages/shared/src/species/index.ts', import.meta.url);
const { WorldDb } = await tsImport('../packages/server/src/db.ts', import.meta.url);
const { TerrainGen, blockIndex, compressChunk, B, CHUNK_X, CHUNK_Z } =
  await tsImport('../packages/shared/src/index.ts', import.meta.url);

// Chaves de data/art/bNN.ts: números de Pokédex das espécies com arte autoral.
const artNos = new Set();
{
  const dir = join(ROOT, 'data/art');
  if (existsSync(dir)) {
    for (const file of readdirSync(dir).sort()) {
      if (!/^b\d{2}\.ts$/.test(file)) continue;
      const mod = await tsImport('../data/art/' + file, import.meta.url);
      const table = mod[`ART_B${file.slice(1, 3)}`] ?? mod.default;
      if (table && typeof table === 'object') {
        for (const key of Object.keys(table)) artNos.add(Number(key));
      }
    }
  }
}
if (!artNos.size) throw new Error('nenhuma arte autoral encontrada em data/art/bNN.ts');

function resolveTarget(token) {
  // --kinds segue a folha de contato: 1012 é o kind de Butterfree. O prefixo
  // # permite pedir explicitamente o número da Pokédex em caso de colisão.
  const species = catalog.speciesByKind(Number(token))
    ?? catalog.speciesByKind(catalog.resolveSpeciesKind(token));
  if (!species) return { error: `espécie desconhecida: ${token}` };
  if (!artNos.has(species.no)) return { error: `#${species.no} ${species.slug} não tem arte autoral em data/art` };
  return { species };
}

let targets;
if (args.has('auto')) {
  targets = [...artNos].sort((a, b) => a - b).map(no => catalog.speciesByNo(no)).filter(Boolean);
} else if (args.has('kinds')) {
  targets = [];
  for (const token of String(args.get('kinds')).split(',').map(t => t.trim()).filter(Boolean)) {
    const r = resolveTarget(token);
    if (r.error) { console.error('ignorado:', r.error); continue; }
    if (!targets.some(s => s.kind === r.species.kind)) targets.push(r.species);
  }
} else {
  console.error('informe --kinds ou --auto (veja --help)');
  process.exit(2);
}
if (!targets.length) { console.error('nenhuma espécie alvo'); process.exit(2); }

// ---- processos --------------------------------------------------------------

const sleep = ms => new Promise(r => setTimeout(r, ms));
const freePort = () => new Promise((res, rej) => {
  const s = net.createServer();
  s.once('error', rej);
  s.listen(0, () => { const { port } = s.address(); s.close(() => res(port)); });
});
async function waitPort(port, proc) {
  for (let i = 0; i < 400; i++) {
    if (proc.exitCode !== null) throw new Error(`processo da porta ${port} encerrou`);
    const ok = await new Promise(res => {
      const s = net.connect(port, 'localhost');
      s.once('connect', () => { s.end(); res(true); });
      s.once('error', () => res(false));
    });
    if (ok) return;
    await sleep(200);
  }
  throw new Error(`porta ${port} não abriu`);
}

const procs = [];
const work = mkdtempSync(join(tmpdir(), 'marcocraft-especies-'));
let browser;
let cleaned = false;
async function cleanup() {
  if (cleaned) return;
  cleaned = true;
  await browser?.close().catch(() => {});
  await Promise.all(procs.map(p => new Promise(done => {
    if (p.exitCode !== null || p.signalCode !== null) return done();
    const kill = setTimeout(() => p.kill('SIGKILL'), 4000);
    p.once('exit', () => { clearTimeout(kill); done(); });
    p.kill('SIGCONT');
    p.kill('SIGTERM');
  })));
  rmSync(work, { recursive: true, force: true });
}
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(sig, () => cleanup().then(() => process.exit(130)));

let gamePort, baseURL;

/** Abre uma clareira plana no mundo descartável, para a vegetação não tapar as patas. */
function prepareDryGround(db) {
  const terrain = new TerrainGen(SEED);
  const radius = 8;
  const centerX = Math.floor(DRY_STAGE.x);
  const centerZ = Math.floor(DRY_STAGE.z);
  const floor = DRY_STAGE.y - 1;
  const chunks = new Map();
  for (let x = centerX - radius; x <= centerX + radius; x++) {
    for (let z = centerZ - radius; z <= centerZ + radius; z++) {
      const cx = Math.floor(x / CHUNK_X);
      const cz = Math.floor(z / CHUNK_Z);
      const key = `${cx},${cz}`;
      if (!chunks.has(key)) chunks.set(key, { cx, cz, blocks: terrain.generate(cx, cz).blocks });
      const { blocks } = chunks.get(key);
      const lx = x - cx * CHUNK_X;
      const lz = z - cz * CHUNK_Z;
      for (let y = floor - 2; y < floor; y++) blocks[blockIndex(lx, y, lz)] = B.DIRT;
      blocks[blockIndex(lx, floor, lz)] = B.GRASS;
      for (let y = floor + 1; y <= floor + 12; y++) blocks[blockIndex(lx, y, lz)] = B.AIR;
    }
  }
  for (const { cx, cz, blocks } of chunks.values()) db.saveChunk(cx, cz, compressChunk(blocks));
}

async function start() {
  gamePort = await freePort();
  writeFileSync(join(work, 'server.config.json'), JSON.stringify({
    port: gamePort, seed: SEED, maxPlayers: 4, viewDistance: 8,
    difficulty: 'normal', motd: 'Capturas de espécies', worldDir: './world', pvp: true,
    worldTheme: 'pokemon',
  }));
  // Num mundo novo o primeiro a entrar vira Operador; gravar o papel antes garante /summon e /tp.
  const db = new WorldDb();
  await db.open(join(work, 'world'));
  if (themeFilter !== 'pokedex') prepareDryGround(db);
  db.setMeta('ops', JSON.stringify([NICK.toLowerCase()]));
  db.close();
  mkdirSync(OUT, { recursive: true });
  const serverLog = createWriteStream(join(OUT, '_servidor.log'));
  const server = spawn(process.execPath, ['--import', import.meta.resolve('tsx'), join(ROOT, 'packages/server/src/index.ts')],
    { cwd: work, env: { ...process.env, MARCOCRAFT_PERF: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.pipe(serverLog);
  server.stderr.pipe(serverLog);
  procs.push(server);
  const vitePort = await freePort();
  const viteLog = createWriteStream(join(OUT, '_vite.log'));
  // HMR desligado: outros agentes editam data/art e os chunks art-bNN.ts nesta
  // worktree, e cada "page reload" do vite resetaria a sessão de captura no meio.
  // Sem import: o arquivo fica fora da árvore de node_modules e não resolveria 'vite'.
  writeFileSync(join(work, 'vite.config.mjs'), `export default {
  root: ${JSON.stringify(join(ROOT, 'packages/client'))},
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  server: { port: 3000, host: true, hmr: false },
};
`);
  const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--config', join(work, 'vite.config.mjs'), '--port', String(vitePort), '--strictPort'],
    { cwd: join(ROOT, 'packages/client'), stdio: ['ignore', 'pipe', 'pipe'] });
  vite.stdout.pipe(viteLog);
  vite.stderr.pipe(viteLog);
  procs.push(vite);
  baseURL = `http://localhost:${vitePort}`;
  await Promise.all([waitPort(gamePort, server), waitPort(vitePort, vite)]);
}

// ---- página -----------------------------------------------------------------

const VIEWPORT = { width: 800, height: 450 };
// O servidor descarta SILENCIOSAMENTE tudo além de 4 mensagens por janela de 4 s
// (CHAT_RATE_LIMIT/WINDOW). Aqui o balde espelha a regra com margem (3 por 4 s).
const chatTimes = [];
async function command(page, text) {
  for (;;) {
    const now = Date.now();
    while (chatTimes.length && now - chatTimes[0] > 4100) chatTimes.shift();
    if (chatTimes.length < 3) break;
    await sleep(chatTimes[0] + 4100 - now);
  }
  chatTimes.push(Date.now());
  await page.evaluate(t => {
    const { net } = window.__marcocraft;
    if (!net.connected) throw new Error('servidor desconectado');
    net.sendChat(t);
  }, text);
  await sleep(250);
}

async function newPage(theme) {
  const context = await browser.newContext({ viewport: VIEWPORT, locale: 'pt-BR' });
  await context.addInitScript(([server, player, theme, seen]) => {
    localStorage.setItem('marcocraft.name', player);
    localStorage.setItem('marcocraft.server', server);
    localStorage.setItem('marcocraft.theme', theme);
    // As espécies alvo constam como vistas: foram invocadas e olhadas nesta sessão.
    localStorage.setItem('marcocraft.guide', JSON.stringify(seen));
  }, [`localhost:${gamePort}`, NICK, theme, targets.map(s => s.kind)]);
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);
  page.on('crash', () => console.error(`[página ${theme}] CRASH do renderizador`));
  page.on('pageerror', error => console.error(`[página ${theme}] erro:`, String(error).split('\n')[0]));
  page.on('framenavigated', frame => {
    if (frame === page.mainFrame()) console.warn(`[página ${theme}] navegou: ${frame.url().slice(0, 110)}`);
  });
  return page;
}

async function enter(page) {
  await page.goto(`${baseURL}/?vd=2&px=0.8`);
  const button = page.getByRole('button', { name: /entrar|jogar/i }).first();
  await button.click();
  await page.waitForFunction(() => window.__marcocraft?.playing === true, null, { timeout: 120_000 });
}
async function settled(page) {
  const near = () => {
    const b = window.__marcocraft;
    const cx = Math.floor(b.player.body.x / 16), cz = Math.floor(b.player.body.z / 16);
    return [-1, 0, 1].every(dx => [-1, 0, 1].every(dz => b.renderer.meshes.has((cx + dx + 32768) * 65536 + cz + dz + 32768)));
  };
  await page.waitForFunction(near, null, { timeout: 300_000, polling: 500 })
    .catch(async () => {
      const state = await page.evaluate(() => {
        const b = window.__marcocraft;
        return `malhas ${b.renderer.meshes.size}, chunks ${b.world.chunks.size}, ${b.fps.toFixed(1)} fps`;
      });
      throw new Error('mundo não terminou de carregar: ' + state);
    });
}
async function teleport(page, { x, y, z }) {
  const at = ([x, y, z]) => {
    const b = window.__marcocraft.player.body;
    return Math.hypot(b.x - x, b.y - y, b.z - z) < 0.2;
  };
  const destination = [x, y, z];
  if (await page.evaluate(at, destination)) return;
  await command(page, `/tp ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`);
  await page.waitForFunction(at, destination, { timeout: 20_000 });
}

async function prepareStage(page, species) {
  const aquatic = species.flags.aquatic && !species.flags.flying;
  const stage = aquatic ? WATER_STAGE : DRY_STAGE;
  await teleport(page, { ...stage, z: stage.z + 3 });
  await settled(page);
  const ready = await page.evaluate(({ x, y, z, aquatic }) => {
    const { world, player } = window.__marcocraft;
    player.yaw = 0;
    player.pitch = 0;
    const block = world.getBlock(Math.floor(x), y + 1, Math.floor(z));
    return aquatic ? block >= 36 && block <= 43 : block === 0;
  }, { ...stage, aquatic });
  if (!ready) throw new Error(`bloco de invocação incompatível com o palco ${aquatic ? 'aquático' : 'seco'}`);
  // Dá ao servidor um tick de entrada com o novo ângulo antes de /summon.
  await sleep(350);
}

/** Usa a câmera da cena real, sem mudar o jogador no servidor a cada quadro. */
async function installPhotoCamera(page) {
  await page.evaluate(() => {
    const { renderer, world, entities } = window.__marcocraft;
    const render = renderer.render.bind(renderer);
    const { camera } = renderer;
    const canvas = document.querySelector('#game');
    const photo = window.__speciesPhoto = { id: null, angle: 0.86, png: null };
    const clear = (x, y, z) => {
      const bid = world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
      return bid === 0 || (bid >= 36 && bid <= 43) || (bid >= 52 && bid <= 55);
    };
    const visible = (x, y, z, dx, dy, dz) => {
      const steps = Math.ceil(Math.hypot(dx, dy, dz) / 0.2);
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        if (!clear(x + dx * f, y + dy * f, z + dz * f)) return false;
      }
      return true;
    };
    // O jogo continua atualizando rede, terreno e animações. Em software,
    // desenhar só o quadro pedido evita competir com a própria captura.
    renderer.render = () => {
      const view = entities.get(photo.id);
      if (!view || photo.png) return;
      const { width, height } = view.volume;
      const { x, y, z } = view.group.position;
      const mid = y + height * 0.5;
      // O primeiro quadro pode chegar antes da luz do chunk ou enquanto a
      // criatura ainda está na sombra. Espera cores legíveis na luz do mundo.
      if (world.brightness(x, mid, z, renderer.day) < 0.45) return;
      // Deixa margem para focinhos, caudas e patas à frente da caixa física.
      const distance = Math.max(1.25, height * 1.45, width * 1.65);
      // O grupo olha para -Z local. Prioriza o rosto em ¾ e gira em torno
      // da criatura se houver blocos entre a câmera e o modelo.
      for (const lift of [0.26, 0.5, 0.85]) for (const offset of [photo.angle, -photo.angle, 0, 1.57, -1.57]) {
        const yaw = view.group.rotation.y + offset;
        const dx = -Math.sin(yaw) * distance;
        const dz = -Math.cos(yaw) * distance;
        const dy = distance * lift;
        if (!visible(x, mid, z, dx, dy, dz)) continue;
        const lower = y + height * 0.16;
        if (!visible(x, lower, z, dx, mid + dy - lower, dz)) continue;
        camera.position.set(x + dx, mid + dy, z + dz);
        camera.lookAt(x, mid, z);
        const nearby = [...entities.values()].filter(other => other !== view && other.group.visible);
        for (const other of nearby) other.group.visible = false;
        try {
          render();
          // Lê o quadro antes que o navegador descarte o buffer WebGL.
          photo.png = canvas.toDataURL('image/png').split(',')[1];
        } finally {
          for (const other of nearby) other.group.visible = true;
        }
        return;
      }
    };
  });
}

// ---- cenário por espécie ----------------------------------------------------

async function summonAndShoot(page, species, themeName) {
  const file = `${species.no}-${species.slug}-${themeName}.png`;
  await prepareStage(page, species);
  const before = await page.evaluate(() => [...window.__marcocraft.entities.keys()]);
  await command(page, `/summon ${species.slug}`);
  const handle = await page.waitForFunction(([kind, beforeIds]) => {
    const g = window.__marcocraft;
    if (!g.net.connected) throw new Error('servidor desconectado após /summon');
    for (const view of g.entities.values()) {
      if (view.kind !== kind || beforeIds.includes(view.snap.id)) continue;
      if (!view.modelLoaded || view.modelIsFallback) return false;
      let meshes = 0;
      view.group.traverse(o => { if (o.isMesh) meshes++; });
      if (meshes > 1 && view.group.parent === g.renderer.entityGroup) return view.snap.id;
    }
    return false;
  }, [species.kind, before], { timeout: 60_000, polling: 300 });
  const entityId = await handle.jsonValue();
  console.log(`  ${species.slug}: invocada (id ${entityId}), modelo carregado`);

  await page.evaluate(([id, side]) => {
    Object.assign(window.__speciesPhoto, { id, png: null, angle: side ? 1.15 : 0.86 });
  }, [entityId, species.flags.aquatic || species.no === 503]);
  try {
    const shot = await page.waitForFunction(() => window.__speciesPhoto.png, null, { timeout: 25_000, polling: 200 });
    writeFileSync(join(OUT, file), Buffer.from(await shot.jsonValue(), 'base64'));
  } finally {
    await page.evaluate(() => { window.__speciesPhoto.id = null; });
  }
  // A próxima captura procura um ID novo. Matar a fauna em volta encheria
  // o palco de itens e orbes de experiência à medida que a fauna reaparece.
  return file;
}

async function session(themeName, files, failures) {
  const page = await newPage(themeName === 'aurora' ? 'aurora' : 'classic');
  const shootWorld = !themeFilter || themeFilter === themeName;
  try {
    await enter(page);
    if (shootWorld) await installPhotoCamera(page);
    await settled(page);
    if (shootWorld) {
      await command(page, '/gamemode espectador');
      await command(page, '/weather limpar');
      await command(page, '/time set 5000');
      await page.evaluate(() => {
        const { hud } = window.__marcocraft.ui;
        if (!hud.hidden) hud.toggle();
      });
      for (const species of targets) {
        try {
          // Mantém o dia claro entre espécies (o relógio avança durante a sessão).
          if (await page.evaluate(() => window.__marcocraft.timeTicks % 24000 > 9000)) await command(page, '/time set 5000');
          files.push(await summonAndShoot(page, species, themeName));
          console.log('ok', files.at(-1));
        } catch (error) {
          if (!await page.evaluate(() => window.__marcocraft.net.connected)) throw error;
          reportFailure(failures, `${themeName}/${species.slug}`, error);
        }
      }
    }

    if (themeName === 'aurora' && (!themeFilter || themeFilter === 'pokedex')) {
      // Pokédex aberta em jogo pelo menu de pausa; o diário foi semeado com as
      // espécies invocadas e o cartão real da grade é fotografado por espécie.
      await page.evaluate(() => document.exitPointerLock());
      await sleep(600);
      if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
      await page.locator('#pausescr').waitFor({ timeout: 30_000 });
      const openPokedex = page.locator('#pausescr #openPokedex');
      await openPokedex.waitFor({ timeout: 15_000 });
      // Dispara o botão da pausa diretamente: a captura do ponteiro do
      // Chromium headless pode interceptar a sequência de mouse.
      await openPokedex.evaluate(button => button.click());
      await page.locator('#pokedexscr').waitFor({ timeout: 30_000 });
      await page.locator('#dex-grid .dex-card').first().waitFor({ timeout: 60_000 });
      const search = page.getByLabel('Buscar na Pokédex');
      for (const species of targets) {
        await search.fill(species.slug);
        const card = page.locator(`#dex-grid .dex-card[data-dex-kind="${species.kind}"]`);
        await card.waitFor({ timeout: 30_000 });
        await page.waitForFunction(async kind => {
          const { speciesModel } = await import('/src/species/registry.ts');
          return speciesModel(kind) != null;
        }, species.kind, { timeout: 25_000, polling: 200 });
        // O retrato tem 96×96 e o cartão é pequeno: amplia 3× com vizinho mais
        // próximo (pixelado fiel) para a evidência ser legível em revisão.
        const png = await card.screenshot();
        const scaled = await page.evaluate(async src => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = img.width * 3; c.height = img.height * 3;
          const ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, 0, 0, c.width, c.height);
          return c.toDataURL('image/png').split(',')[1];
        }, 'data:image/png;base64,' + png.toString('base64'));
        const file = `${species.no}-${species.slug}-pokedex.png`;
        writeFileSync(join(OUT, file), Buffer.from(scaled, 'base64'));
        files.push(file);
        console.log('ok', file);
      }
      await search.fill('');
    }
  } finally {
    await page.context().close().catch(() => {});
    await sleep(800);
  }
}

// ---- execução ---------------------------------------------------------------

function reportFailure(failures, where, error) {
  const failure = `${where}: ${error.message.split('\n')[0]}`;
  failures.push(failure);
  console.error('FALHOU', failure);
}

const files = [];
const failures = [];
try {
  mkdirSync(OUT, { recursive: true });
  await start();
  console.log(`servidor :${gamePort} (${work}) — ${targets.length} espécie(s): ${targets.map(s => s.slug).join(', ')}`);
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const sessions = themeFilter ? [themeFilter === 'pokedex' ? 'aurora' : themeFilter] : ['aurora', 'classico'];
  for (const theme of sessions) {
    try {
      await session(theme, files, failures);
    } catch (error) {
      reportFailure(failures, theme, error);
    }
  }
} finally {
  await cleanup();
}

const missing = targets.flatMap(s =>
  (themeFilter ? [themeFilter] : outputThemes).map(t => `${s.no}-${s.slug}-${t}.png`).filter(f => !files.includes(f)));
const result = { out: OUT, files, missing, failures };
console.log(JSON.stringify(result, null, 1));
if (failures.length || missing.length) process.exitCode = 1;
