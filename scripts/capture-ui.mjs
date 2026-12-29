#!/usr/bin/env node
// Capturas da interface num mundo temporário (seed 1337).
// Uso: node scripts/capture-ui.mjs --out docs/paridade/antes [--only nome,nome] [--viewport nome]
//      node scripts/capture-ui.mjs --out pasta --index   (só refaz o index.md)
// Navega por teclas, window.__blocaria e protocolo para sobreviver a mudanças de layout.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import net from 'node:net';
import { WebSocket } from 'ws';
import { tsImport } from 'tsx/esm/api';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// o pacote compartilhado é TypeScript
const shared = () => tsImport('../packages/shared/src/index.ts', import.meta.url);
const arg = name => {
  const i = process.argv.indexOf('--' + name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const OUT = resolve(arg('out') ?? 'docs/paridade/antes');
const ONLY = arg('only')?.split(',');
const VIEWPORTS = [
  { name: '1920x1080', viewport: { width: 1920, height: 1080 } },
  { name: '1366x768', viewport: { width: 1366, height: 768 } },
  { name: '844x390', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
].filter(v => !arg('viewport') || v.name === arg('viewport'));
if (!VIEWPORTS.length) throw new Error('viewport desconhecido: ' + arg('viewport'));

const PLAYER = 'Explorador';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Também usado depois de juntar capturas de várias máquinas (--index).
function writeIndex() {
  mkdirSync(OUT, { recursive: true });
  const files = readdirSync(OUT).filter(f => f.endsWith('.webp')).sort();
  const total = files.reduce((sum, f) => sum + statSync(join(OUT, f)).size, 0);
  writeFileSync(join(OUT, 'index.md'), '# Capturas\n\nGeradas por `scripts/capture-ui.mjs` (mundo temporário, seed 1337, resolução 3D fixa em 1×).\n\n' +
    files.map(f => `- [${f.replace('.webp', '')}](${f}) (${Math.round(statSync(join(OUT, f)).size / 1024)} KB)`).join('\n') + '\n');
  console.log(`${files.length} capturas, ${(total / 1e6).toFixed(2)} MB em ${OUT}`);
}
if (process.argv.includes('--index')) {
  writeIndex();
  process.exit(0);
}

// ---- processos --------------------------------------------------------------

const freePort = () => new Promise((res, rej) => {
  const s = net.createServer();
  s.once('error', rej);
  s.listen(0, () => { const { port } = s.address(); s.close(() => res(port)); });
});
async function waitPort(port, proc) {
  for (let i = 0; i < 300; i++) {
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
const work = mkdtempSync(join(tmpdir(), 'blocaria-capturas-'));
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
    port: gamePort, seed: 1337, maxPlayers: 8, viewDistance: 8,
    difficulty: 'normal', motd: 'Mundo de capturas', worldDir: './world', pvp: true,
  }));
  const server = spawn(process.execPath, ['--import', import.meta.resolve('tsx'), join(ROOT, 'packages/server/src/index.ts')],
    { cwd: work, stdio: 'ignore' });
  procs.push(server);
  const vitePort = await freePort();
  const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--port', String(vitePort), '--strictPort'],
    { cwd: join(ROOT, 'packages/client'), stdio: 'ignore' });
  procs.push(vite);
  baseURL = `http://localhost:${vitePort}`;
  await Promise.all([waitPort(gamePort, server), waitPort(vitePort, vite)]);
}

// Grava o jogador direto no banco (só com ele desconectado), para um estado reproduzível.
function seedPlayer(data) {
  const db = new DatabaseSync(join(work, 'world/world.sqlite'), { timeout: 5000 });
  db.prepare('INSERT OR REPLACE INTO players(name,data) VALUES (?,?)').run(PLAYER.toLowerCase(), JSON.stringify(data));
  db.close();
}

const st = (id, count = 1, durability) => ({ id, count, durability });
function playerData(stage, theme) {
  const inventory = Array.from({ length: 36 }, () => st(0, 0));
  // 27..35 = barra rápida; o espaço 8 (35) fica vazio para minerar com a mão
  const hotbar = [st(1210, 1, 90), st(1214, 1, 200), st(20, 64), st(1402, 12), st(1226, 1, 90),
    st(1503), theme === 'aurora' ? st(1600, 9) : st(1502, 3), st(1100, 16), st(0, 0)];
  hotbar.forEach((s, i) => { inventory[27 + i] = s; });
  const bag = [st(4, 64), st(1100, 32), st(1104, 7), st(1110, 21), st(1401, 5), st(68, 2), st(71), st(69),
    st(1216, 1, 700), st(1220, 1, 40), st(1506, 1, 64), st(1500), st(1107, 37), st(1227, 30)];
  if (theme === 'aurora') bag.push(st(1625), st(1601), st(1600, 16));
  bag.forEach((s, i) => { inventory[i] = s; });
  return {
    ...stage, yaw: 0, pitch: -0.25, health: 13, hunger: 15, saturation: 0, xp: 4, level: 7, gamemode: 0,
    inventory, armor: [st(0, 0), st(1311, 1, 150), st(0, 0), st(1303, 1, 40)], offhand: st(0, 0),
  };
}

// ---- página -----------------------------------------------------------------

// O jogo com o relógio do Java (0 = amanhecer) exporta NAMED_TIMES e responde por Marcocraft; a base
// f5edf35 conta o céu desde a meia-noite e ainda se chama Blocária.
const JAVA = 'NAMED_TIMES' in await shared();
const SUN = JAVA ? 5000 : 11000, DUSK = JAVA ? 8000 : 14000;
const sunny = page => command(page, `/time set ${SUN}`);

let lastCommand = 0;
async function command(page, text) {
  await sleep(Math.max(0, 1150 - (Date.now() - lastCommand)));
  await page.evaluate(t => window.__blocaria.net.sendChat(t), text);
  lastCommand = Date.now();
  await sleep(250);
}
/** Esconde o chat antigo para não sujar o HUD; sem o seletor conhecido, espera ele sumir (12 s). */
let lastNoise = 0;
async function quiet(page) {
  const hidden = await page.evaluate(() => {
    const log = document.querySelector('#chatlog, [data-chat-log]');
    for (const line of log?.children ?? []) line.style.opacity = '0';
    return !!log;
  });
  await sleep(hidden ? 500 : Math.max(0, 13_000 - (Date.now() - Math.max(lastCommand, lastNoise))));
}

async function newPage(vp, theme) {
  const { name, ...options } = vp;
  const context = await browser.newContext({ ...options, locale: 'pt-BR' });
  await context.addInitScript(([server, player, theme, java]) => {
    const prefix = java ? 'marcocraft' : 'blocaria';
    localStorage.setItem(`${prefix}.name`, player);
    localStorage.setItem(`${prefix}.server`, server);
    localStorage.setItem(`${prefix}.theme`, theme);
    // as cenas leem a sonda pelo nome antigo
    if (java) Object.defineProperty(window, '__blocaria', { get: () => window.__marcocraft });
  }, [`localhost:${gamePort}`, PLAYER, theme, JAVA]);
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);
  return page;
}
// px=1 fixa a resolução 3D: a adaptativa borraria o mundo no WebGL por software.
const url = (vd = 5) => `${baseURL}/?vd=${vd}&px=1`;

async function enter(page, vd) {
  await page.goto(url(vd));
  const button = page.getByRole('button', { name: /entrar|jogar/i }).first();
  await button.click();
  await page.waitForFunction(() => window.__blocaria?.playing === true, null, { timeout: 120_000 });
  lastNoise = Date.now();
}
async function settled(page) {
  // Ideal: 3×3 chunks prontos e a contagem de malhas parada. Em máquina carregada, o 3×3 basta.
  const near = () => {
    const b = window.__blocaria;
    const cx = Math.floor(b.player.body.x / 16), cz = Math.floor(b.player.body.z / 16);
    return [-1, 0, 1].every(dx => [-1, 0, 1].every(dz => b.renderer.meshes.has((cx + dx + 32768) * 65536 + cz + dz + 32768)));
  };
  const state = () => page.evaluate(() => {
    const b = window.__blocaria;
    return `malhas ${b.renderer.meshes.size}, chunks ${b.world.chunks.size}, ${b.fps.toFixed(1)} fps`;
  });
  await page.waitForFunction(near, null, { timeout: 300_000, polling: 500 })
    .catch(async () => { throw new Error('mundo não terminou de carregar: ' + await state()); });
  await page.waitForFunction(() => {
    const n = window.__blocaria.renderer.meshes.size;
    if (window.__meshes !== n) { window.__meshes = n; window.__meshesAt = performance.now(); }
    return performance.now() - window.__meshesAt > 4000;
  }, null, { timeout: 90_000, polling: 500 })
    .catch(async () => console.warn('aviso: distância ainda carregando (' + await state() + ')'));
}

const overlay = page => page.evaluate(() => {
  const b = window.__blocaria;
  return !b.input.enabled || !!b.ui.invOpen || !!b.ui.chatOpen;
});

/** Volta ao jogo limpo, sem telas abertas. */
async function reset(page) {
  await page.keyboard.up('Tab');
  await page.mouse.move(0, 0);
  await page.evaluate(() => {
    const b = window.__blocaria;
    b.input.leftDown = b.input.rightDown = false;
    if (b.ui.chatOpen) b.ui.closeChat?.();
    if (b.ui.invOpen) b.ui.closeInventory?.();
  });
  // sem GPU um quadro passa de um segundo: as tentativas são espaçadas
  for (let i = 0; i < 8 && await overlay(page); i++) {
    const back = page.getByRole('button', { name: /voltar ao jogo|retomar|^voltar$|concluído|renascer|reaparecer/i }).first();
    if (await back.isVisible()) await back.click();
    else await page.keyboard.press('Escape');
    await sleep(1000);
  }
  if (await overlay(page)) {
    const why = await page.evaluate(() => {
      const b = window.__blocaria;
      return JSON.stringify({ morto: b.player.dead, vida: b.player.health, entrada: b.input.enabled, painel: !!b.ui.invOpen, chat: !!b.ui.chatOpen,
        menu: b.ui.els.menuroot?.textContent?.slice(0, 80) });
    });
    throw new Error('não foi possível voltar ao jogo ' + why);
  }
}

const aim = (page, [x, y, z]) => page.evaluate(([x, y, z]) => {
  const p = window.__blocaria.player;
  const dx = x - p.body.x, dy = y - p.eyeY, dz = z - p.body.z;
  p.yaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}, [x, y, z]);

async function goHome(page, stage) {
  const near = await page.evaluate(s => {
    const b = window.__blocaria.player.body;
    return Math.hypot(b.x - s.x, b.y - s.y, b.z - s.z) < 0.2;
  }, stage);
  if (!near) {
    await command(page, `/tp ${stage.x} ${stage.y} ${stage.z}`);
    await page.waitForFunction(s => Math.abs(window.__blocaria.player.body.x - s.x) < 0.5, stage);
    await settled(page);
  }
  await page.evaluate(() => { const p = window.__blocaria.player; p.yaw = 0; p.pitch = -0.25; p.camMode = 0; });
  await sleep(500);
}

async function slot(page, n) {
  await page.keyboard.press('Digit' + (n + 1));
  await sleep(400);
}

/** O nome do item some após 2 s, menos que uma captura sem GPU: o temporizador é renovado até ela terminar. */
async function withItemName(page, fn) {
  await page.evaluate(() => {
    const ui = window.__blocaria.ui;
    window.__keepName = setInterval(() => { ui.itemNameTimer = performance.now() + 60_000; }, 50);
  });
  try { await fn(); } finally {
    await page.evaluate(() => { clearInterval(window.__keepName); window.__blocaria.ui.itemNameTimer = 0; });
  }
}

async function openInventory(page) {
  await page.keyboard.press('e');
  await page.waitForFunction(() => window.__blocaria.ui.invOpen);
  await sleep(500);
}
async function openBlock(page, [x, y, z]) {
  await aim(page, [x + 0.5, y + 0.5, z + 0.5]);
  await sleep(300);
  await page.evaluate(([x, y, z]) => window.__blocaria.net.useBlock(x, y, z), [x, y, z]);
  await page.waitForFunction(() => window.__blocaria.ui.invOpen).catch(async () => {
    const why = await page.evaluate(([x, y, z]) => {
      const { world, player: p } = window.__blocaria;
      return `id ${world.getBlock(x, y, z)}, jogador ${p.body.x.toFixed(1)} ${p.body.y.toFixed(1)} ${p.body.z.toFixed(1)}, modo ${p.gamemode}`;
    }, [x, y, z]);
    throw new Error('o bloco não abriu: ' + why);
  });
  await sleep(700);
}
const click = (page, region, index, button = 0) =>
  page.evaluate(a => window.__blocaria.net.invClick(...a), [region, index, button]).then(() => sleep(250));
/** Move uma pilha da mochila para um espaço do recipiente. */
async function store(page, id, target) {
  const from = await page.evaluate(id => window.__blocaria.ui.inv.findIndex(s => s?.id === id && s.count), id);
  if (from < 0) return;
  await click(page, from < 27 ? 0 : 1, from < 27 ? from : from - 27);
  await click(page, 3, target);
}

/** Mostra a descrição de um item: ponteiro no desktop, "Detalhes" ou toque longo no celular. */
async function inspect(page, vp, selector) {
  const item = page.locator(selector).first();
  if (!await item.count()) throw new Error('nenhum elemento para inspecionar: ' + selector);
  await item.scrollIntoViewIfNeeded();
  if (!vp.hasTouch) return item.hover();
  const details = page.getByRole('button', { name: /detalhes/i }).first();
  if (await details.isVisible()) {
    await details.tap();
    await item.tap();
  } else {
    const box = await item.boundingBox();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await sleep(900);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
}

/** Segundo jogador pelo protocolo, para a lista e o chat. */
async function companion() {
  const ws = new WebSocket(`ws://localhost:${gamePort}`);
  const { C2S, S2C, Writer, PROTOCOL_VERSION } = await shared();
  await new Promise((res, rej) => {
    ws.once('error', rej);
    ws.once('open', () => ws.send(new Writer().u8(C2S.HELLO).u8(PROTOCOL_VERSION).str('Companheira').out()));
    ws.on('message', d => { if (d[0] === S2C.INIT) res(); });
  });
  lastNoise = Date.now();
  return {
    async say(text) { ws.send(new Writer().u8(C2S.CHAT).str(text).out()); await sleep(1100); lastNoise = Date.now(); },
    async leave() { ws.close(); await sleep(500); lastNoise = Date.now(); },
  };
}

// ---- cenário ----------------------------------------------------------------

/** Monta uma vez o cenário fixo (mesa, fornalha, baú e pedra) e localiza água funda. */
async function buildStage() {
  const page = await newPage({ name: 'preparo', viewport: { width: 640, height: 360 } }, 'classic');
  await enter(page, 3);
  await settled(page);
  console.log('preparo: mundo carregado');
  const stage = await page.evaluate(() => {
    const b = window.__blocaria, w = b.world;
    const x0 = Math.floor(b.player.body.x), z0 = Math.floor(b.player.body.z);
    const top = (x, z) => { let y = 140; while (y > 1 && !w.getBlock(x, y, z)) y--; return y; };
    let best;
    for (let r = 0; r <= 40 && !best; r++) for (let x = x0 - r; x <= x0 + r && !best; x++) for (let z = z0 - r; z <= z0 + r; z++) {
      const y = top(x, z);
      if (w.getBlock(x, y, z) !== 3) continue;
      let flat = true;
      for (let dx = -3; dx <= 3 && flat; dx++) for (let dz = -6; dz <= 1 && flat; dz++) {
        const h = top(x + dx, z + dz);
        // capim e flores (52..55) não atrapalham
        const ground = [52, 53, 54, 55].includes(w.getBlock(x + dx, h, z + dz)) ? h - 1 : h;
        flat = ground === y;
      }
      if (flat) { best = { x, y, z }; break; }
    }
    if (!best) return null;
    let water;
    for (let r = 1; r <= 70 && !water; r++) for (let x = x0 - r; x <= x0 + r && !water; x++) for (let z = z0 - r; z <= z0 + r; z++) {
      const y = top(x, z);
      if (w.getBlock(x, y, z) === 36 && w.getBlock(x, y - 1, z) === 36 && w.getBlock(x, y - 2, z) === 36) {
        let floor = y; while (w.getBlock(x, floor, z) === 36) floor--;
        water = { x: x + 0.5, y: floor + 1, z: z + 0.5 };
        break;
      }
    }
    return { ...best, water };
  });
  if (!stage) throw new Error('nenhum terreno plano perto da entrada');
  const { x, y, z, water } = stage;
  const home = { x: x + 0.5, y: y + 1, z: z + 0.5 };
  await command(page, `/tp ${home.x} ${home.y} ${home.z}`);
  await command(page, '/gamemode criativo');
  await command(page, '/give pedra 1');
  const blocks = { bench: [x - 2, y + 1, z - 3], furnace: [x, y + 1, z - 3], chest: [x + 2, y + 1, z - 3], stone: [x - 1, y + 1, z - 2], slab: [x + 1, y + 1, z - 2], stair: [x - 3, y + 1, z - 2], hard: [x + 3, y + 1, z - 2] };
  const { B } = await shared();
  const ids = { slab: B.SLAB_WOOD, stair: B.STAIR_WOOD_N, hard: B.OBSIDIANA };
  for (const [name, item] of [['bench', 68], ['furnace', 69], ['chest', 71], ['stone', 1], ['slab', ids.slab], ['stair', ids.stair], ['hard', ids.hard]]) {
    const [bx, by, bz] = blocks[name];
    // o criativo põe o item direto na barra rápida
    await page.evaluate(id => window.__blocaria.net.pickBlock(id), item);
    await sleep(500);
    await page.evaluate(a => window.__blocaria.net.placeBlock(...a), [bx, by - 1, bz, 1]);
    await page.waitForFunction(([x, y, z, id]) => window.__blocaria.world.getBlock(x, y, z) === id, [bx, by, bz, item])
      .catch(() => { throw new Error(`cenário: não foi possível colocar ${name}`); });
  }
  console.log('preparo: blocos colocados');
  await command(page, '/gamemode sobrevivencia');
  await page.context().close();
  await sleep(1000);

  // enche o baú com um jogador semeado
  seedPlayer(playerData(home, 'classic'));
  const filler = await newPage({ name: 'preparo', viewport: { width: 640, height: 360 } }, 'classic');
  await enter(filler, 3);
  await settled(filler);
  await openBlock(filler, blocks.chest);
  for (const [i, id] of [4, 1100, 1104, 1401, 1110, 1220].entries()) await store(filler, id, [0, 1, 4, 10, 13, 22][i]);
  await filler.context().close();
  await sleep(1000);
  return { home, water, blocks };
}

// ---- cenas ------------------------------------------------------------------

async function shoot(page, file, captured) {
  const png = await page.screenshot();
  captured?.();
  const encoder = await browser.newPage();
  let data;
  for (const quality of [0.75, 0.6, 0.45]) {
    data = Buffer.from(await encoder.evaluate(async ([src, q]) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', q).split(',')[1];
    }, ['data:image/png;base64,' + png.toString('base64'), quality]), 'base64');
    if (data.length < 150_000) break;
  }
  await encoder.close();
  writeFileSync(join(OUT, file), data);
}

// Cenas sem sessão de jogo.
const menuScenes = {
  'menu-inicial': { theme: 'classic', async run(page, shot) { await page.goto(url()); await sleep(1500); await shot(); } },
  'menu-inicial-aurora': { theme: 'aurora', async run(page, shot) { await page.goto(url()); await sleep(1500); await shot(); } },
  carregamento: {
    theme: 'classic',
    async run(page, shot) {
      // o servidor nunca responde: a tela de conexão fica parada
      await page.routeWebSocket(u => u.port === String(gamePort), () => {});
      await page.goto(url());
      await page.getByRole('button', { name: /entrar|jogar/i }).first().click();
      await sleep(700);
      await shot();
    },
  },
};

// Cenas em jogo, na ordem de execução. Cada uma parte do estado limpo.
const gameScenes = {
  'jogo-hud': async ({ page, shot }) => { await slot(page, 0); await sleep(2500); await quiet(page); await shot(); },
  'controles-toque': async ({ vp, page, shot }) => {
    if (!vp.hasTouch) return;
    await quiet(page);
    if (!await page.locator('#touch-controls, [data-touch-controls]').first().isVisible()) throw new Error('controles de toque invisíveis');
    await shot();
  },
  'nome-do-item': async ({ page, shot }) => {
    await quiet(page); await slot(page, 0);
    await withItemName(page, async () => { await slot(page, 1); await shot(); });
  },
  'contorno-bloco': async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.stone;
    await aim(page, [x + 0.5, y + 0.8, z + 0.5]);
    await quiet(page); await shot();
  },
  'contorno-laje': async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.slab;
    await aim(page, [x + 0.5, y + 0.45, z + 0.5]);
    await quiet(page); await shot();
  },
  'contorno-escada': async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.stair;
    await aim(page, [x + 0.5, y + 0.45, z + 0.7]);
    await quiet(page); await shot();
  },
  'propulsor-na-barra': async ({ page, shot }) => {
    await slot(page, 0); await quiet(page);
    await withItemName(page, async () => { await slot(page, 4); await shot(); });
  },
  minerando: async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.stone;
    await aim(page, [x + 0.5, y + 0.8, z + 0.5]);
    await quiet(page);
    // o estágio vai direto ao renderizador: o cliente apaga a rachadura 300 ms depois do último
    // progresso, menos que um quadro sem GPU, e a pedra quebra em segundos se for minerada
    const crack = stage => page.evaluate(([x, y, z, stage]) => {
      window.__blocaria.player.digProgress = Math.max(0, stage) / 10;
      window.__blocaria.renderer.setCrack(x, y, z, stage);
    }, [x, y, z, stage]);
    await crack(5);
    try {
      await sleep(500); await shot();
    } finally { await crack(-1); }
  },
  'terceira-pessoa': async ({ page, shot }) => {
    await quiet(page);
    await page.keyboard.press('F5'); await sleep(1500); await shot();
    // de costas para o cenário: os blocos à frente encostariam a câmera frontal no jogador
    await page.evaluate(() => { window.__blocaria.player.yaw = Math.PI; });
    await page.keyboard.press('F5'); await sleep(1500); await shot('terceira-pessoa-frente');
    await page.keyboard.press('F5');
  },
  f3: async ({ page, shot }) => {
    await quiet(page);
    await page.keyboard.press('F3'); await sleep(1200); await shot();
    await page.keyboard.press('F3');
  },
  'chat-aberto': async ({ page, shot }) => {
    await quiet(page);
    await page.keyboard.press('t');
    await page.waitForFunction(() => window.__blocaria.ui.chatOpen);
    await page.keyboard.type('Olá, alguém viu minha picareta?');
    await sleep(500); await shot();
  },
  'chat-mensagens': async ({ page, shot }) => {
    const friend = await companion();
    try {
      await friend.say('Oi! Achei um lugar ótimo para a base.');
      await friend.say('<yellow>Coordenadas:</yellow> perto do lago, ao norte.');
      await friend.say('Traga madeira e tochas, vai anoitecer logo e eu não tenho nenhuma ferramenta sobrando aqui.');
      await command(page, '/seed');
      await sleep(800); await shot();
    } finally { await friend.leave(); }
  },
  'lista-tab': async ({ page, shot }) => {
    const friend = await companion();
    try {
      await quiet(page);
      await page.keyboard.down('Tab'); await sleep(900); await shot();
      await page.keyboard.up('Tab');
    } finally { await friend.leave(); }
  },
  pausa: async ({ page, shot }) => { await quiet(page); await openPause(page); await shot(); },
  opcoes: async ({ page, shot }) => {
    await openPause(page);
    await page.getByRole('button', { name: /opções/i }).first().click();
    await sleep(600); await shot();
    const subscreens = ['Vídeo', 'Gráficos', 'Controles', 'Teclas', 'Mouse', 'Toque', 'Música e sons', 'Som', 'Idioma', 'Acessibilidade', 'Bate-papo', 'Chat', 'Pele'];
    for (const name of subscreens) {
      const button = page.getByRole('button', { name: new RegExp(`^${name}[^:]*$`, 'i') }).first();
      if (!await button.isVisible()) continue;
      await button.click(); await sleep(500);
      await shot('opcoes-' + name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll(' ', '-'));
      const back = page.getByRole('button', { name: /^(voltar|concluído)$/i }).first();
      if (await back.isVisible()) await back.click(); else await page.keyboard.press('Escape');
      await sleep(400);
    }
  },
  inventario: async ({ page, shot }) => { await quiet(page); await openInventory(page); await shot(); },
  'inventario-tooltip': async ({ vp, page, shot }) => {
    await openInventory(page);
    await inspect(page, vp, '.invpanel [data-item], [role="dialog"] [data-item]');
    await sleep(600); await shot();
  },
  'mesa-de-trabalho': async ({ page, stage, shot }) => { await quiet(page); await openBlock(page, stage.blocks.bench); await shot(); },
  'livro-de-receitas': async ({ vp, page, stage, shot }) => {
    await openBlock(page, stage.blocks.bench);
    const toggle = page.getByRole('button', { name: /receitas/i }).first();
    if (await toggle.isVisible()) { await toggle.click(); await sleep(600); }
    await inspect(page, vp, '.recipes .slot, [data-recipe], [data-region="-2"]');
    await sleep(600); await shot();
  },
  acabamentos: async ({ page, stage, shot }) => {
    await openBlock(page, stage.blocks.bench);
    const open = page.locator('summary, button, [role="tab"]').filter({ hasText: /acabamentos/i }).first();
    if (!await open.isVisible()) throw new Error('"Acabamentos de blocos" não encontrado');
    await open.click();
    await sleep(700);
    // no celular a lista fica abaixo da dobra
    await open.evaluate(el => el.scrollIntoView({ block: 'start' }));
    await sleep(400); await shot();
  },
  fornalha: async ({ page, stage, shot }) => {
    await openBlock(page, stage.blocks.furnace);
    await store(page, 4, 0);
    await store(page, 1100, 1);
    await sleep(3000);
    await shot();
  },
  bau: async ({ page, stage, shot }) => { await quiet(page); await openBlock(page, stage.blocks.chest); await shot(); },
  criativo: async ({ page, shot }) => {
    await creative(page);
    await quiet(page); await openInventory(page); await shot();
  },
  'criativo-busca': async ({ page, shot }) => {
    await creative(page);
    await openInventory(page);
    const search = page.locator('input[aria-label*="uscar" i], input[placeholder*="usca" i], input[type="search"]').first();
    if (!await search.isVisible()) {
      const tab = page.getByRole('button', { name: /buscar|pesquisar/i }).first();
      if (!await tab.isVisible()) throw new Error('campo de busca não encontrado');
      await tab.click();
    }
    await search.fill('pedr');
    await sleep(600); await shot();
  },
  'criativo-categoria': async ({ vp, page, shot }) => {
    await creative(page);
    await openInventory(page);
    const select = page.locator('select[aria-label*="ategoria" i]').first();
    const tabs = page.locator('.invpanel [role="tab"], [data-creative-tab]');
    let names;
    if (await select.count()) names = await select.locator('option').evaluateAll(o => o.filter(x => x.value).map(x => [x.value, x.value]));
    else names = (await tabs.all()).map((_, i) => [i, 'aba' + (i + 1)]);
    if (!names.length) throw new Error('categorias do catálogo não encontradas');
    // todas no desktop médio; nas outras resoluções, uma amostra
    if (vp.name !== '1366x768') names = names.filter(([key], i) => ['stone', 'weapons'].includes(key) || (typeof key === 'number' && i % 4 === 0));
    for (const [key, label] of names) {
      if (typeof key === 'number') await tabs.nth(key).click(); else await select.selectOption(key);
      await sleep(400);
      await shot('criativo-categoria-' + label);
    }
  },
  'hud-oxigenio': async ({ page, stage, shot }) => {
    const w = stage.water;
    if (!w) throw new Error('nenhuma água funda perto da entrada');
    await command(page, '/gamemode sobrevivencia');
    // o servidor não teleporta para dentro da água; o espectador atravessa
    await command(page, '/gamemode espectador');
    await command(page, `/tp ${w.x} ${w.y} ${w.z}`);
    await page.waitForFunction(w => Math.abs(window.__blocaria.player.body.x - w.x) < 1, w);
    await settled(page);
    await page.evaluate(() => { window.__blocaria.player.pitch = 0.1; });
    // o ar só gasta na sobrevivência, então a distância carrega antes, sem risco de afogar
    await command(page, '/gamemode sobrevivencia');
    await page.waitForFunction(() => { const o = window.__blocaria.player.oxygen; return o > 20 && o < 300; }, null, { polling: 50 });
    // o HUD desta base só desenha bolhas abaixo de 20 (o servidor envia 0 a 300): com o
    // servidor parado, o nível é fixado no cliente e não depende da velocidade da máquina
    const server = procs[0];
    server.kill('SIGSTOP');
    try {
      await page.evaluate(() => { window.__blocaria.player.oxygen = 11; });
      // fica na fila do servidor parado e tira o jogador da água assim que ele volta
      await page.evaluate(t => window.__blocaria.net.sendChat(t), `/tp ${stage.home.x} ${stage.home.y} ${stage.home.z}`);
      await sleep(500);
      await shot(undefined, () => server.kill('SIGCONT'));
    } finally { server.kill('SIGCONT'); }
  },
  morte: async ({ page, shot }) => {
    await command(page, '/kill');
    await page.waitForFunction(() => window.__blocaria.player.dead);
    await sleep(800); await shot();
    await page.getByRole('button', { name: /renascer|reaparecer/i }).first().click();
    await page.waitForFunction(() => !window.__blocaria.player.dead);
  },
};
// Mochila do tema Pokémon, numa sessão própria.
const auroraScenes = {
  'mochila-aurora': async ({ page, shot }) => { await slot(page, 6); await quiet(page); await openInventory(page); await shot(); },
};

async function openPause(page) {
  await page.evaluate(() => document.exitPointerLock());
  await sleep(300);
  if (!await overlay(page)) await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.__blocaria.input.enabled).catch(() => { throw new Error('a pausa não abriu'); });
  await sleep(500);
}
async function creative(page) {
  await command(page, '/gamemode criativo');
  await page.waitForFunction(() => window.__blocaria.player.gamemode === 1);
}

const failures = [];
const wanted = name => !ONLY || ONLY.includes(name);
const fail = (scene, vp, error) => {
  failures.push(`${scene}-${vp.name}: ${error.message.split('\n')[0]}`);
  console.error('FALHOU', failures.at(-1));
};
const shooter = (page, vp, scene) => async (name = scene, captured) => {
  await shoot(page, `${name}-${vp.name}.webp`, captured);
  console.log('ok', `${name}-${vp.name}`);
};

async function session(vp, theme, scenes, stage) {
  const selected = Object.entries(scenes).filter(([name]) => wanted(name));
  if (!selected.length) return;
  let page;
  const open = async () => {
    await page?.context().close();
    await sleep(1000);
    seedPlayer(playerData(stage.home, theme));
    page = await newPage(vp, theme);
    await enter(page);
    await settled(page);
    await command(page, '/weather limpar');
    await sunny(page);
  };
  for (const [scene, run] of selected) {
    // sem GPU um quadro pode travar por mais de 15 s e o cliente dar a conexão por perdida
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        if (!page) await open();
        await reset(page);
        // o relógio avança durante a sessão: mantém o dia claro
        if (await page.evaluate(dusk => window.__blocaria.timeTicks % 24000 > dusk, DUSK)) await sunny(page);
        // o servidor sorteia o clima a cada cinco minutos
        if (await page.evaluate(() => window.__blocaria.weather !== 0)) await command(page, '/weather limpar');
        if (await page.evaluate(() => window.__blocaria.player.gamemode !== 0)) await command(page, '/gamemode sobrevivencia');
        await goHome(page, stage.home);
        await quiet(page);
        await run({ vp, page, stage, shot: shooter(page, vp, scene) });
        break;
      } catch (error) {
        if (attempt === 3) fail(scene, vp, error);
        else console.warn(`repetindo ${scene}-${vp.name}: ${error.message.split('\n')[0]}`);
        // sessão nova: nem a repetição nem a próxima cena herdam o erro
        await page?.context().close().catch(() => {});
        page = undefined;
      }
    }
  }
  await page?.context().close();
  await sleep(1000);
}

try {
  mkdirSync(OUT, { recursive: true });
  await start();
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const needsWorld = Object.keys({ ...gameScenes, ...auroraScenes }).some(wanted);
  const stage = needsWorld ? await buildStage() : null;
  for (const vp of VIEWPORTS) {
    for (const [scene, { theme, run }] of Object.entries(menuScenes)) {
      if (!wanted(scene)) continue;
      const page = await newPage(vp, theme);
      try { await run(page, shooter(page, vp, scene)); } catch (error) { fail(scene, vp, error); }
      await page.context().close();
    }
    if (!stage) continue;
    await session(vp, 'classic', gameScenes, stage);
    await session(vp, 'aurora', auroraScenes, stage);
  }
} finally {
  await cleanup();
}

writeIndex();
if (failures.length) {
  console.log('Cenas com falha:\n' + failures.join('\n'));
  process.exitCode = 1;
}
