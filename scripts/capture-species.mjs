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
//   opções: --nick Artista  --help
//
// O script sobe um servidor próprio (worldTheme pokemon, seed 1337, tmpdir) e um
// vite dev do cliente, tudo derrubado ao sair. SwiftShader é lento nesta máquina:
// viewport 960×540, ?vd=3&px=1, esperas por condição.

import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import net from 'node:net';
import { tsImport } from 'tsx/esm/api';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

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
  console.log('Uso: node scripts/capture-species.mjs (--kinds 1132,1494 | --auto) --out pasta [--nick Artista]');
  process.exit(0);
}
const OUT = resolve(args.get('out') ?? '/tmp/opencode/em-jogo');
const NICK = args.get('nick') ?? 'Artista';

// ---- catálogo compartilhado + arte autoral ----------------------------------

const catalog = await tsImport('../packages/shared/src/species/index.ts', import.meta.url);
const { WorldDb } = await tsImport('../packages/server/src/db.ts', import.meta.url);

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

const byNo = no => catalog.SPECIES.find(s => s.no === no);
function resolveTarget(token) {
  const kind = catalog.resolveSpeciesKind(String(token));
  if (kind === undefined) return { error: `espécie desconhecida: ${token}` };
  const species = catalog.speciesByKind(kind);
  if (!species) return { error: `fora do catálogo de 1025: ${token}` };
  if (!artNos.has(species.no)) return { error: `#${species.no} ${species.slug} não tem arte autoral em data/art` };
  return { species };
}

let targets;
if (args.has('auto')) {
  targets = [...artNos].sort((a, b) => a - b).map(no => byNo(no)).filter(Boolean);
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
async function start() {
  gamePort = await freePort();
  writeFileSync(join(work, 'server.config.json'), JSON.stringify({
    port: gamePort, seed: 1337, maxPlayers: 4, viewDistance: 8,
    difficulty: 'normal', motd: 'Capturas de espécies', worldDir: './world', pvp: true,
    worldTheme: 'pokemon',
  }));
  // Num mundo novo o primeiro a entrar vira Operador; gravar o papel antes garante /summon e /tp.
  const db = new WorldDb();
  await db.open(join(work, 'world'));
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

const VIEWPORT = { width: 960, height: 540 };
// O servidor descarta SILENCIOSAMENTE tudo além de 4 mensagens por janela de 4 s
// (CHAT_RATE_LIMIT/WINDOW). Espaçar por relógio fixo estoura a janela nas sequências
// densas (summon+tp+kill+tp): aqui o balde espelha a regra com margem (3 por 4 s).
const chatTimes = [];
async function command(page, text) {
  for (;;) {
    const now = Date.now();
    while (chatTimes.length && now - chatTimes[0] > 4100) chatTimes.shift();
    if (chatTimes.length < 3) break;
    await sleep(chatTimes[0] + 4100 - now);
  }
  chatTimes.push(Date.now());
  await page.evaluate(t => window.__marcocraft.net.sendChat(t), text);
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
  await page.goto(`${baseURL}/?vd=3&px=1`);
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
const aim = (page, [x, y, z]) => page.evaluate(([x, y, z]) => {
  const p = window.__marcocraft.player;
  const dx = x - p.body.x, dy = y - p.eyeY, dz = z - p.body.z;
  p.yaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}, [x, y, z]);

/** Esconde o registro do chat para não sujar as capturas. */
const quiet = page => page.evaluate(() => {
  const log = document.getElementById('chatlog');
  if (log) log.style.visibility = 'hidden';
});

/** Procura terreno plano perto do jogador, como no preparo do capture-ui. */
async function findSummonSpot(page) {
  return page.evaluate(() => {
    const b = window.__marcocraft, w = b.world;
    const x0 = Math.floor(b.player.body.x), z0 = Math.floor(b.player.body.z);
    // Solo = primeiro bloco sólido de cima para baixo IGNORANDO copas/folhas
    // (elipsóides de folhagem inflam o "topo" e reprovam qualquer clareira).
    const LEAVES = new Set([14, 15, 16]); // folhas_trau/pinho/salix (packages/shared/src/blocks.ts)
    const isWater = bid => bid >= 36 && bid <= 43;
    const ground = (x, z) => {
      for (let y = 140; y > 1; y--) {
        const bid = w.getBlock(x, y, z);
        if (!bid || LEAVES.has(bid) || (bid >= 52 && bid <= 55)) continue;
        return { y, bid };
      }
      return { y: 1, bid: 0 };
    };
    const solid = bid => bid !== 0 && !(bid >= 36 && bid <= 55) && !LEAVES.has(bid);
    for (let r = 0; r <= 90; r++) for (let x = x0 - r; x <= x0 + r; x++) for (let z = z0 - r; z <= z0 + r; z++) {
      if (Math.max(Math.abs(x - x0), Math.abs(z - z0)) !== r) continue;
      const { y, bid } = ground(x, z);
      if (!bid || isWater(bid) || isWater(w.getBlock(x, y + 1, z)) || bid >= 44 && bid <= 51) continue;
      // Miolo 5×5 seco no nível do solo (a criatura não pode nascer na beira de lago).
      let ok = true;
      for (let dx = -2; dx <= 2 && ok; dx++) for (let dz = -2; dz <= 2 && ok; dz++) {
        const g = ground(x + dx, z + dz);
        if (isWater(g.bid) || Math.abs(g.y - y) > 3) { ok = false; break; }
      }
      if (!ok) continue;
      // Volume 3×4×3 livre acima do solo central — a criatura invocada cabe sem
      // nascer dentro de tronco/parede. Folhas não reprovam: são macias na foto.
      for (let dx = -1; dx <= 1 && ok; dx++) for (let dz = -1; dz <= 1 && ok; dz++)
        for (let dy = 1; dy <= 4 && ok; dy++)
          if (solid(w.getBlock(x + dx, y + dy, z + dz))) { ok = false; break; }
      if (ok) return { x: x + 0.5, y: y + 1, z: z + 0.5 };
    }
    return null;
  });
}

/** Posiciona a câmera do espectador (noclip) enquadrando a criatura com linha de visão livre. */
async function frame(page, entityId) {
  // Espectador noclip: a câmera vai para o ar na distância de enquadramento —
  // MAS só vale o ângulo com linha de visão livre até a criatura: bloco opaco
  // no caminho (folhas, tronco, parede) ou câmera dentro de bloco tornam a
  // evidência inútil, mesmo com a projeção matematicamente centrada.
  const spot = await page.evaluate(id => {
    const g = window.__marcocraft;
    const view = g.entities.get(id);
    if (!view) return null;
    const v = view.volume;
    const midY = v.y + v.height / 2;
    const d = Math.max(1.4, Math.min(9, v.height * 1.6, v.width * 1.5));
    const EYE = 1.62;
    const opaque = bid => {
      // ar 0; água 36-43 translúcida; lava 44-51; neve/plantas 52-55 passam na foto
      if (bid === 0 || (bid >= 36 && bid <= 55)) return false;
      return bid > 0; // todo o resto é opaco o bastante para esconder a criatura
    };
    const free = (x, y, z) => !opaque(g.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)));
    const losClear = (x0, y0, z0, x1, y1, z1) => {
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 0.2);
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        if (!free(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f)) return false;
      }
      return true;
    };
    const px = g.player.body.x, pz = g.player.body.z;
    const base = Math.atan2(px - v.x, pz - v.z);
    // Níveis do olho: rente à criatura primeiro (melhor evidência); depois
    // elevados — de cima das copas/bosque a linha de visão costuma abrir.
    for (const scale of [1, 1.35, 0.8]) {
      const dd = d * scale;
      for (const lift of [0, 0, dd * 0.4, dd * 0.9, dd * 1.6]) {
        for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.57, -1.57, Math.PI]) {
          const ux = Math.sin(base + off), uz = Math.cos(base + off);
          const x = v.x + ux * dd, z = v.z + uz * dd;
          const eyeY = midY + lift; // espectador: o corpo fica abaixo do olho
          if (!free(x, eyeY, z) || !free(x, eyeY - 0.5, z)) continue;
          if (!losClear(x, eyeY, z, v.x, midY, v.z)) continue;
          return { x, y: eyeY - EYE + 0.01, z, cx: v.x, cy: midY, cz: v.z, d: dd };
        }
      }
    }
    return null;
  }, entityId);
  if (!spot) return null;
  await command(page, `/tp ${spot.x.toFixed(2)} ${spot.y.toFixed(2)} ${spot.z.toFixed(2)}`);
  await page.waitForFunction(s => Math.hypot(
    window.__marcocraft.player.body.x - s.x, window.__marcocraft.player.body.z - s.z) < 2.5, spot, { timeout: 20_000 })
    .catch(() => console.warn('  aviso: /tp de enquadramento não confirmou posição exata'));
  await aim(page, [spot.cx, spot.cy, spot.cz]);
  return spot;
}

/** Projeção da criatura na câmera (NDC): centro dentro do quadro e tamanho visível. */
function framingOk(page, entityId) {
  return page.evaluate(id => {
    const g = window.__marcocraft;
    const view = g.entities.get(id);
    if (!view) return { ok: false, why: 'sumiu' };
    const v = view.volume;
    const cam = g.renderer.camera;
    cam.updateMatrixWorld();
    const cx = v.x, cy = v.y + v.height / 2, cz = v.z;
    const e = cam.matrixWorldInverse.elements;
    const x = e[0] * cx + e[4] * cy + e[8] * cz + e[12];
    const y = e[1] * cx + e[5] * cy + e[9] * cz + e[13];
    const z = e[2] * cx + e[6] * cy + e[10] * cz + e[14];
    if (z > -0.5) return { ok: false, why: 'atrás da câmera' };
    const tanV = Math.tan(cam.fov * Math.PI / 360);
    const tanH = tanV * cam.aspect;
    const ny = y / (-z * tanV);
    const nx = x / (-z * tanH);
    const halfH = v.height / 2 / (-z * tanV);
    return { ok: Math.abs(nx) < 0.55 && Math.abs(ny) < 0.6 && halfH > 0.10, nx, ny, halfH };
  }, entityId);
}

// ---- cenário por espécie ----------------------------------------------------

async function summonAndShoot(page, species, themeName) {
  const file = `${species.no}-${species.slug}-${themeName}.png`;
  const before = await page.evaluate(() => [...window.__marcocraft.entities.keys()]);
  await command(page, `/summon ${species.slug}`);
  const handle = await page.waitForFunction(([kind, beforeIds]) => {
    const g = window.__marcocraft;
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

  let shot = false;
  for (let attempt = 0; attempt < 6 && !shot; attempt++) {
    if (!await frame(page, entityId)) {
      console.warn(`  ${species.slug}: sem lugar seguro na tentativa ${attempt + 1}`);
      if (attempt === 5) throw new Error('sem lugar seguro para enquadrar');
      continue;
    }
    // A criatura VAGA durante a espera (IA de passeio): qualquer pausa longa a
    // tira do quadro. Assenta só 4 quadros de animação e re-mira na posição ATUAL
    // imediatamente antes de conferir e fotografar, sem intervalo morto.
    await page.evaluate(() => { window.__frames0 = window.__marcocraft.perf.frames; });
    await page.waitForFunction(() => window.__marcocraft.perf.frames - window.__frames0 >= 4, null, { timeout: 60_000, polling: 200 });
    await aim(page, await page.evaluate(id => {
      const v = window.__marcocraft.entities.get(id)?.volume;
      return v ? [v.x, v.y + v.height / 2, v.z] : [0, 0, 0];
    }, entityId));
    const check = await framingOk(page, entityId);
    if (!check.ok) {
      console.warn(`  reenquadrando ${species.slug} (${check.why ?? `nx=${check.nx?.toFixed(2)} ny=${check.ny?.toFixed(2)} h=${check.halfH?.toFixed(2)}`})`);
      continue;
    }
    await page.screenshot({ path: join(OUT, file) });
    shot = true;
  }
  if (!shot) throw new Error('a criatura não ficou enquadrada em 6 tentativas');
  // Limpa a cena: mata criaturas num raio de 64 blocos (nome de jogador inexistente = alvo nas criaturas).
  await command(page, '/kill zzz-limpeza');
  return file;
}

async function session(themeName) {
  const page = await newPage(themeName === 'aurora' ? 'aurora' : 'classic');
  const files = [];
  try {
    await enter(page);
    await settled(page);
    await command(page, '/gamemode espectador');
    await command(page, '/weather limpar');
    await command(page, '/time set 5000');
    const spot = await findSummonSpot(page);
    if (!spot) throw new Error('nenhum palco seco perto da entrada');
    await command(page, `/tp ${spot.x} ${spot.y} ${spot.z}`);
    await page.waitForFunction(s => Math.abs(window.__marcocraft.player.body.x - s.x) < 0.5, spot, { timeout: 20_000 })
      .catch(async () => {
        const at = await page.evaluate(() => {
          const b = window.__marcocraft.player.body;
          return `${b.x.toFixed(1)} ${b.y.toFixed(1)} ${b.z.toFixed(1)} modo ${window.__marcocraft.player.gamemode}`;
        });
        throw new Error(`/tp inicial ${spot.x} ${spot.y} ${spot.z} não pegou; jogador em ${at}`);
      });
    await settled(page);
    await quiet(page);
    for (const species of targets) {
      // Mantém o dia claro entre espécies (o relógio avança durante a sessão).
      if (await page.evaluate(() => window.__marcocraft.timeTicks % 24000 > 9000)) await command(page, '/time set 5000');
      // Aquáticas: leva o jogador à margem — a invocação (3 blocos à frente do
      // olhar) precisa cair na água; em terra seca o peixe nasce asfixiando e
      // se debate para longe, inenquadrável. Espectador noclip: qualquer /tp cola.
      if (species.flags?.aquatic && !species.flags?.flying) {
        const shore = await page.evaluate(() => {
          const b = window.__marcocraft, w = b.world;
          const x0 = Math.floor(b.player.body.x), z0 = Math.floor(b.player.body.z);
          const isWater = bid => bid >= 36 && bid <= 43;
          // Procura coluna de água com ao menos 2 de profundidade e margem seca ao lado.
          for (let r = 4; r <= 90; r++) for (let x = x0 - r; x <= x0 + r; x++) for (let z = z0 - r; z <= z0 + r; z++) {
            if (Math.max(Math.abs(x - x0), Math.abs(z - z0)) !== r) continue;
            for (let y = 70; y > 50; y--) {
              if (!isWater(w.getBlock(x, y, z))) continue;
              if (!isWater(w.getBlock(x, y - 1, z)) || !isWater(w.getBlock(x, y - 2, z))) continue;
              // Margem seca adjacente para posicionar o olhar.
              for (const [ox, oz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
                const gx = x + ox, gz = z + oz;
                let gy = 80;
                while (gy > 1 && !w.getBlock(gx, gy, gz)) gy--;
                if (w.getBlock(gx, gy, gz) && !isWater(w.getBlock(gx, gy, gz))) {
                  return { x: gx + 0.5, y: gy + 1, z: gz + 0.5, wx: x + 0.5, wz: z + 0.5 };
                }
              }
              break;
            }
          }
          return null;
        });
        if (shore) {
          await command(page, `/tp ${shore.x} ${shore.y} ${shore.z}`);
          await sleep(700);
          await page.evaluate(w => {
            const p = window.__marcocraft.player;
            const dx = w.wx - p.body.x, dz = w.wz - p.body.z;
            p.yaw = Math.atan2(-dx, -dz);
            p.pitch = 0.2;
          }, shore);
          await sleep(500);
        }
      }
      files.push(await summonAndShoot(page, species, themeName));
      console.log('ok', files.at(-1));
    }

    if (themeName === 'aurora') {
      // Pokédex aberta em jogo pelo menu de pausa; o diário foi semeado com as
      // espécies invocadas e o cartão real da grade é fotografado por espécie.
      await page.evaluate(() => document.exitPointerLock());
      await sleep(600);
      if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
      await page.locator('#pausescr').waitFor({ timeout: 30_000 });
      await page.locator('#openPokedex').click();
      await page.locator('#pokedexscr').waitFor({ timeout: 30_000 });
      await page.locator('#dex-grid .dex-card').first().waitFor({ timeout: 60_000 });
      const search = page.getByLabel('Buscar na Pokédex');
      for (const species of targets) {
        await search.fill(species.slug);
        const card = page.locator(`#dex-grid .dex-card[data-dex-kind="${species.kind}"]`);
        await card.waitFor({ timeout: 30_000 });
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
  return files;
}

// ---- execução ---------------------------------------------------------------

const files = [];
const failures = [];
try {
  mkdirSync(OUT, { recursive: true });
  await start();
  console.log(`servidor :${gamePort} (${work}) — ${targets.length} espécie(s): ${targets.map(s => s.slug).join(', ')}`);
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  for (const theme of ['aurora', 'classico']) {
    try {
      files.push(...await session(theme));
    } catch (error) {
      failures.push(`${theme}: ${error.message.split('\n')[0]}`);
      console.error('FALHOU', failures.at(-1));
    }
  }
} finally {
  await cleanup();
}

const missing = targets.flatMap(s =>
  ['aurora', 'classico', 'pokedex'].map(t => `${s.no}-${s.slug}-${t}.png`).filter(f => !files.includes(f)));
const result = { out: OUT, files, missing, failures };
console.log(JSON.stringify(result, null, 1));
if (failures.length || missing.length) process.exitCode = 1;
