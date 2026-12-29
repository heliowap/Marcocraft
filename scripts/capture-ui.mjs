#!/usr/bin/env node
// Capturas da interface num mundo temporário (seed 1337).
// Uso: node scripts/capture-ui.mjs [--out docs/paridade/depois/final] [--only nome,nome] [--viewport nome]
//      node scripts/capture-ui.mjs --out pasta --index   (só refaz o index.md)
// Navega por teclas, window.__marcocraft, nomes acessíveis e protocolo. A base "antes" (f5edf35) usa o roteiro do commit e3d7eb6.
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
const OUT = resolve(arg('out') ?? 'docs/paridade/depois/final');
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
const work = mkdtempSync(join(tmpdir(), 'marcocraft-capturas-'));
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

// relógio do Java: 0 amanhecer, 6000 meio-dia, 18000 meia-noite
const sunny = page => command(page, '/time set 5000');

let lastCommand = 0;
async function command(page, text) {
  await sleep(Math.max(0, 1150 - (Date.now() - lastCommand)));
  await page.evaluate(t => window.__marcocraft.net.sendChat(t), text);
  lastCommand = Date.now();
  await sleep(250);
}
/** O chat some das cenas em que não é o assunto. */
const chatLog = (page, visible) => page.evaluate(visible => {
  const log = document.getElementById('chatlog');
  if (log) log.style.visibility = visible ? '' : 'hidden';
}, visible);
const quiet = async page => { await chatLog(page, false); await sleep(300); };

/** Para o relógio do cliente: nome do item e rachadura não vencem enquanto um quadro sem GPU demora. */
async function frozen(page, fn) {
  await page.evaluate(() => { const t = performance.now(); performance.now = () => t; });
  try { await fn(); } finally { await page.evaluate(() => { delete performance.now; }); }
}

async function newPage(vp, theme) {
  const { name, ...options } = vp;
  const context = await browser.newContext({ ...options, locale: 'pt-BR' });
  await context.addInitScript(([server, player, theme]) => {
    localStorage.setItem('marcocraft.name', player);
    localStorage.setItem('marcocraft.server', server);
    localStorage.setItem('marcocraft.theme', theme);
  }, [`localhost:${gamePort}`, PLAYER, theme]);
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
  await page.waitForFunction(() => window.__marcocraft?.playing === true, null, { timeout: 120_000 });
}
async function settled(page) {
  // Ideal: 3×3 chunks prontos e a contagem de malhas parada. Em máquina carregada, o 3×3 basta.
  const near = () => {
    const b = window.__marcocraft;
    const cx = Math.floor(b.player.body.x / 16), cz = Math.floor(b.player.body.z / 16);
    return [-1, 0, 1].every(dx => [-1, 0, 1].every(dz => b.renderer.meshes.has((cx + dx + 32768) * 65536 + cz + dz + 32768)));
  };
  const state = () => page.evaluate(() => {
    const b = window.__marcocraft;
    return `malhas ${b.renderer.meshes.size}, chunks ${b.world.chunks.size}, ${b.fps.toFixed(1)} fps`;
  });
  await page.waitForFunction(near, null, { timeout: 300_000, polling: 500 })
    .catch(async () => { throw new Error('mundo não terminou de carregar: ' + await state()); });
  await page.waitForFunction(() => {
    const n = window.__marcocraft.renderer.meshes.size;
    if (window.__meshes !== n) { window.__meshes = n; window.__meshesAt = performance.now(); }
    return performance.now() - window.__meshesAt > 4000;
  }, null, { timeout: 90_000, polling: 500 })
    .catch(async () => console.warn('aviso: distância ainda carregando (' + await state() + ')'));
}

const busy = page => page.evaluate(() => {
  const { ui } = window.__marcocraft;
  return !!ui.els.menuroot.childElementCount || ui.invOpen || ui.chatOpen;
});

/** Volta ao jogo limpo, sem telas abertas. */
async function reset(page) {
  await page.keyboard.up('Tab');
  await page.mouse.move(0, 0);
  await page.evaluate(() => { const i = window.__marcocraft.input; i.leftDown = i.rightDown = false; });
  // sem GPU um quadro passa de um segundo: as tentativas são espaçadas
  for (let i = 0; i < 8 && await busy(page); i++) {
    const back = page.getByRole('button', { name: /^(voltar ao jogo|renascer)$/i }).first();
    if (await back.isVisible()) await back.click();
    else await page.keyboard.press('Escape');
    await sleep(1000);
  }
  if (await busy(page)) {
    const why = await page.evaluate(() => document.getElementById('menuroot').textContent.slice(0, 80));
    throw new Error('não foi possível voltar ao jogo: ' + why);
  }
}

const aim = (page, [x, y, z]) => page.evaluate(([x, y, z]) => {
  const p = window.__marcocraft.player;
  const dx = x - p.body.x, dy = y - p.eyeY, dz = z - p.body.z;
  p.yaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}, [x, y, z]);

async function goHome(page, stage) {
  const near = await page.evaluate(s => {
    const b = window.__marcocraft.player.body;
    return Math.hypot(b.x - s.x, b.y - s.y, b.z - s.z) < 0.2;
  }, stage);
  if (!near) {
    await command(page, `/tp ${stage.x} ${stage.y} ${stage.z}`);
    await page.waitForFunction(s => Math.abs(window.__marcocraft.player.body.x - s.x) < 0.5, stage);
    await settled(page);
  }
  await page.evaluate(() => { const p = window.__marcocraft.player; p.yaw = 0; p.pitch = -0.25; p.camMode = 0; });
  await sleep(500);
}

async function slot(page, n) {
  await page.keyboard.press('Digit' + (n + 1));
  await sleep(400);
}

async function openInventory(page) {
  await page.keyboard.press('e');
  await page.waitForFunction(() => window.__marcocraft.ui.invOpen);
  await sleep(700);
}
async function openBlock(page, [x, y, z]) {
  await aim(page, [x + 0.5, y + 0.5, z + 0.5]);
  await sleep(300);
  await page.evaluate(([x, y, z]) => window.__marcocraft.net.useBlock(x, y, z), [x, y, z]);
  await page.waitForFunction(() => window.__marcocraft.ui.invOpen).catch(async () => {
    const why = await page.evaluate(([x, y, z]) => {
      const { world, player: p } = window.__marcocraft;
      return `id ${world.getBlock(x, y, z)}, jogador ${p.body.x.toFixed(1)} ${p.body.y.toFixed(1)} ${p.body.z.toFixed(1)}, modo ${p.gamemode}`;
    }, [x, y, z]);
    throw new Error('o bloco não abriu: ' + why);
  });
  await sleep(700);
}
let windowSeq = 60_000;
const act = (page, region, index) =>
  page.evaluate(([seq, region, index]) => window.__marcocraft.net.windowAction(seq, { mode: 'pickup', region, index, button: 0 }),
    [windowSeq++, region, index]).then(() => sleep(250));
/** Move uma pilha da mochila ou da barra rápida para um espaço do recipiente. */
async function store(page, id, target) {
  const from = await page.evaluate(id => window.__marcocraft.ui.inv.findIndex(s => s?.id === id && s.count), id);
  if (from < 0) return;
  await act(page, from < 27 ? 0 : 1, from < 27 ? from : from - 27);
  await act(page, 3, target);
}

/** Mostra a descrição de um item: ponteiro no desktop, toque no celular. */
async function inspect(page, vp, selector) {
  const item = page.locator(selector).first();
  if (!await item.count()) throw new Error('nenhum elemento para inspecionar: ' + selector);
  if (vp.hasTouch) await item.tap(); else await item.hover();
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
  return {
    async say(text) { ws.send(new Writer().u8(C2S.CHAT).str(text).out()); await sleep(1100); },
    async leave() { ws.close(); await sleep(500); },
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
    const b = window.__marcocraft, w = b.world;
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
    // o criativo põe o item direto na barra rápida; só se coloca depois que ele chega à mão
    for (let attempt = 1; ; attempt++) {
      await page.evaluate(id => window.__marcocraft.net.pickBlock(id), item);
      try {
        await page.waitForFunction(id => { const { ui } = window.__marcocraft; return ui.inv[27 + ui.hotbarSlot]?.id === id; }, item, { timeout: 15_000 });
        await sleep(300);
        await page.evaluate(a => window.__marcocraft.net.placeBlock(...a), [bx, by - 1, bz, 1]);
        await page.waitForFunction(([x, y, z, id]) => window.__marcocraft.world.getBlock(x, y, z) === id, [bx, by, bz, item], { timeout: 15_000 });
        break;
      } catch {
        if (attempt === 4) throw new Error(`cenário: não foi possível colocar ${name}`);
      }
    }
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
const openMenu = async page => {
  await page.goto(url());
  await page.locator('#start').waitFor();
  await page.waitForFunction(() => document.body.classList.contains('scene'), null, { timeout: 60_000 })
    .catch(() => console.warn('aviso: panorama não ficou pronto'));
  await sleep(1500);
};
const menuScenes = {
  'menu-inicial': { theme: 'classic', async run(page, shot) { await openMenu(page); await shot(); } },
  'menu-inicial-aurora': { theme: 'aurora', async run(page, shot) { await openMenu(page); await shot(); } },
  'menu-multijogador': {
    theme: 'classic',
    async run(page, shot) { await openMenu(page); await page.getByRole('button', { name: 'Multijogador...' }).click(); await sleep(600); await shot(); },
  },
  'menu-opcoes': {
    theme: 'classic',
    async run(page, shot) { await openMenu(page); await page.getByRole('button', { name: 'Opções...' }).click(); await sleep(600); await shot(); },
  },
  conectando: {
    theme: 'classic',
    async run(page, shot) {
      // o servidor nunca responde: a tela de conexão fica parada
      await page.routeWebSocket(u => u.port === String(gamePort), () => {});
      await openMenu(page);
      await page.getByRole('button', { name: 'Entrar no jogo' }).click();
      await page.locator('#connectingscr').waitFor();
      await sleep(700); await shot();
    },
  },
  carregamento: {
    theme: 'classic',
    async run(page, shot) {
      await openMenu(page);
      await page.getByRole('button', { name: 'Entrar no jogo' }).click();
      await page.locator('#loadingscr').waitFor();
      await shot();
    },
  },
};

/** Abre cada subtela das Opções e fotografa também o fim das que rolam. */
async function optionPages(page, shot, vp) {
  const open = async name => { await page.getByRole('button', { name, exact: true }).click(); await sleep(600); };
  const done = () => open('Concluído');
  const capture = async name => {
    await shot(name);
    const scrolled = await page.evaluate(() => [...document.querySelectorAll('#menuroot *')].filter(el =>
      el.scrollHeight > el.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(el).overflowY))
      .map(el => { el.scrollTop = el.scrollHeight; }).length);
    if (scrolled) { await sleep(500); await shot(name + '-fim'); }
  };
  await capture('opcoes');
  for (const [name, button] of [['opcoes-sons', 'Música e sons...'], ['opcoes-video', 'Configurações de vídeo...'],
    ['opcoes-chat', 'Configurações do chat...'], ['opcoes-acessibilidade', 'Acessibilidade...'],
    ...(vp.hasTouch ? [['opcoes-toque', 'Toque...']] : [])]) {
    await open(button); await capture(name); await done();
  }
  await open('Controles...'); await capture('opcoes-controles');
  await open('Configurações do mouse...'); await capture('opcoes-mouse'); await done();
  await open('Atribuição de teclas...'); await capture('opcoes-teclas'); await done();
  await done();
}

/** Procura, no terreno carregado, o vão escuro e mais aberto abaixo da superfície. */
const findCave = page => page.evaluate(() => {
  const { world: w, player } = window.__marcocraft;
  const x0 = Math.floor(player.body.x), z0 = Math.floor(player.body.z);
  const solid = id => id && id !== 36 && id !== 37;
  let best;
  for (let x = x0 - 48; x <= x0 + 48; x++) for (let z = z0 - 48; z <= z0 + 48; z++) {
    let top = 140; while (top > 1 && !w.getBlock(x, top, z)) top--;
    for (let y = 8; y < top - 5; y++) {
      if (w.getBlock(x, y, z) || w.getBlock(x, y + 1, z) || !solid(w.getBlock(x, y - 1, z)) || w.brightness(x, y + 1, z, 1) > 0.2) continue;
      // yaw 0 olha para -z
      for (const [dx, dz, yaw] of [[0, -1, 0], [-1, 0, Math.PI / 2], [0, 1, Math.PI], [1, 0, -Math.PI / 2]]) {
        let open = 0; while (open < 8 && !w.getBlock(x + dx * (open + 1), y + 1, z + dz * (open + 1))) open++;
        if (!best || open > best.open) best = { x: x + 0.5, y, z: z + 0.5, yaw, open };
      }
    }
  }
  return best;
});

async function teleportThroughBlocks(page, { x, y, z }) {
  // o servidor não teleporta para dentro de água ou rocha; o espectador atravessa
  await command(page, '/gamemode espectador');
  await command(page, `/tp ${x} ${y} ${z}`);
  await page.waitForFunction(p => Math.abs(window.__marcocraft.player.body.x - p.x) < 1, { x });
  await settled(page);
}

// Cenas em jogo, na ordem de execução. Cada uma parte do estado limpo.
const gameScenes = {
  'jogo-hud': async ({ page, shot }) => { await slot(page, 0); await sleep(2500); await quiet(page); await shot(); },
  'controles-toque': async ({ vp, page, shot }) => {
    if (!vp.hasTouch) return;
    if (!await page.locator('#touch-controls').isVisible()) throw new Error('controles de toque invisíveis');
    await shot();
  },
  'nome-do-item': async ({ page, shot }) => {
    await slot(page, 0);
    await frozen(page, async () => { await slot(page, 1); await sleep(800); await shot(); });
  },
  'propulsor-na-barra': async ({ page, shot }) => {
    await slot(page, 0);
    await frozen(page, async () => { await slot(page, 4); await sleep(800); await shot(); });
  },
  'contorno-bloco': async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.stone;
    await aim(page, [x + 0.5, y + 0.8, z + 0.5]);
    await sleep(500); await shot();
  },
  'contorno-laje': async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.slab;
    await aim(page, [x + 0.5, y + 0.45, z + 0.5]);
    await sleep(500); await shot();
  },
  'contorno-escada': async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.stair;
    await aim(page, [x + 0.5, y + 0.45, z + 0.7]);
    await sleep(500); await shot();
  },
  minerando: async ({ page, stage, shot }) => {
    await slot(page, 8);
    const [x, y, z] = stage.blocks.stone;
    await aim(page, [x + 0.5, y + 0.8, z + 0.5]);
    // o estágio entra pelo mesmo evento da rede; minerar de verdade quebraria a pedra em segundos
    const crack = stage => page.evaluate(a => window.__marcocraft.net.ev.onDigProgress(...a), [x, y, z, stage]);
    await frozen(page, async () => { await crack(5); await sleep(800); await shot(); });
    await crack(10);
  },
  'terceira-pessoa': async ({ page, shot }) => {
    await page.keyboard.press('F5'); await sleep(1500); await shot();
    // de costas para o cenário: os blocos à frente encostariam a câmera frontal no jogador
    await page.evaluate(() => { window.__marcocraft.player.yaw = Math.PI; });
    await page.keyboard.press('F5'); await sleep(1500); await shot('terceira-pessoa-frente');
    await page.keyboard.press('F5');
  },
  'mao-secundaria': async ({ page, shot }) => {
    const swap = async () => { await slot(page, 2); await page.keyboard.press('f'); await sleep(1500); };
    await swap();
    await page.waitForFunction(() => window.__marcocraft.ui.offhand.count > 0);
    await slot(page, 0); await sleep(1500); await shot();
    await page.keyboard.press('F5');
    await page.evaluate(() => { window.__marcocraft.player.yaw = Math.PI; });
    await page.keyboard.press('F5'); await sleep(1500); await shot('mao-secundaria-terceira');
    await page.keyboard.press('F5'); await sleep(500);
    await swap();
  },
  f3: async ({ page, shot }) => {
    await page.keyboard.press('F3'); await sleep(1200); await shot();
    await page.keyboard.press('F3');
  },
  'chat-aberto': async ({ page, shot }) => {
    await chatLog(page, true);
    await page.keyboard.press('t');
    await page.waitForFunction(() => window.__marcocraft.ui.chatOpen);
    await page.keyboard.type('Olá, alguém viu minha picareta?');
    await sleep(800); await shot();
  },
  'chat-mensagens': async ({ page, shot }) => {
    await chatLog(page, true);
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
      await page.keyboard.down('Tab'); await sleep(900); await shot();
      await page.keyboard.up('Tab');
    } finally { await friend.leave(); }
  },
  pausa: async ({ page, shot }) => { await openPause(page); await shot(); },
  opcoes: async ({ vp, page, shot }) => {
    await openPause(page);
    await page.getByRole('button', { name: 'Opções...' }).click();
    await sleep(600);
    await optionPages(page, shot, vp);
  },
  inventario: async ({ page, shot }) => { await openInventory(page); await shot(); },
  'inventario-boneco': async ({ vp, page, shot }) => {
    // no toque o livro abre junto e cobre a armadura e o boneco
    if (!vp.hasTouch) return;
    await openInventory(page);
    if (await page.locator('.book').isVisible()) { await page.locator('.book-closer, .book-button').first().tap(); await sleep(700); }
    await shot();
  },
  'inventario-tooltip': async ({ vp, page, shot }) => {
    await openInventory(page);
    await inspect(page, vp, '.invpanel .hotbar [data-item]');
    await sleep(800); await shot();
  },
  'mesa-de-trabalho': async ({ page, stage, shot }) => { await openBlock(page, stage.blocks.bench); await shot(); },
  'livro-de-receitas': async ({ vp, page, stage, shot }) => {
    await openBlock(page, stage.blocks.bench);
    if (!await page.locator('.book').isVisible()) { await page.locator('.book-button').first().click(); await sleep(700); }
    await inspect(page, vp, '.book .recipes .recipe');
    await sleep(800); await shot();
  },
  acabamentos: async ({ page, stage, shot }) => {
    await openBlock(page, stage.blocks.bench);
    await page.getByRole('tab', { name: /acabamentos/i }).click();
    await sleep(900); await shot();
  },
  fornalha: async ({ page, stage, shot }) => {
    await openBlock(page, stage.blocks.furnace);
    await store(page, 4, 0);
    await store(page, 1100, 1);
    await sleep(3000);
    await shot();
  },
  bau: async ({ page, stage, shot }) => { await openBlock(page, stage.blocks.chest); await shot(); },
  criativo: async ({ page, shot }) => { await creative(page); await openInventory(page); await shot(); },
  'criativo-busca': async ({ page, shot }) => {
    await creative(page);
    await openInventory(page);
    await page.locator('[data-tab="busca"]').click();
    await page.locator('.invpanel input[type="search"]').fill('pedr');
    await sleep(700); await shot();
  },
  'criativo-categoria': async ({ vp, page, shot }) => {
    await creative(page);
    await openInventory(page);
    let names = await page.locator('[data-tab]').evaluateAll(tabs => tabs.map(t => t.dataset.tab));
    if (!names.length) throw new Error('abas do catálogo não encontradas');
    // todas no desktop médio; nas outras resoluções, uma amostra
    if (vp.name !== '1366x768') names = names.filter(n => ['construcao', 'combate', 'equipamento', 'inventario'].includes(n));
    for (const name of names) {
      await page.locator(`[data-tab="${name}"]`).click();
      await sleep(600);
      await shot('criativo-categoria-' + name);
    }
  },
  'vinheta-noite': async ({ page, shot }) => {
    await command(page, '/time set 18000');
    await page.waitForFunction(() => window.__marcocraft.timeTicks % 24000 > 17000);
    await sleep(3000); await shot();
  },
  'vinheta-caverna': async ({ page, shot }) => {
    const cave = await findCave(page);
    if (!cave) throw new Error('nenhum vão escuro no terreno carregado');
    await teleportThroughBlocks(page, cave);
    await command(page, '/gamemode sobrevivencia');
    await page.evaluate(yaw => { const p = window.__marcocraft.player; p.yaw = yaw; p.pitch = -0.1; }, cave.yaw);
    await sleep(2500); await shot();
  },
  'hud-oxigenio': async ({ page, stage, shot }) => {
    if (!stage.water) throw new Error('nenhuma água funda perto da entrada');
    await teleportThroughBlocks(page, stage.water);
    await page.evaluate(() => { window.__marcocraft.player.pitch = 0.1; });
    await command(page, '/gamemode sobrevivencia');
    await page.waitForFunction(() => window.__marcocraft.player.oxygen < 15, null, { polling: 100 });
    await shot();
    await command(page, `/tp ${stage.home.x} ${stage.home.y} ${stage.home.z}`);
  },
  'itens-no-chao': async ({ page, shot }) => {
    // para trás do cenário e para longe o bastante para não recolher de volta
    await page.evaluate(() => { const p = window.__marcocraft.player; p.yaw = Math.PI; p.pitch = 0; });
    await sleep(800);
    for (const n of [2, 3, 0, 7]) { await slot(page, n); await page.evaluate(() => window.__marcocraft.net.dropItem(64)); await sleep(500); }
    await sleep(3000);
    await page.evaluate(() => { window.__marcocraft.player.pitch = -0.55; });
    await sleep(800); await shot();
  },
  morte: async ({ page, shot }) => {
    await command(page, '/kill');
    await page.locator('#deathscr').waitFor();
    // os botões só valem depois de 1 s
    await sleep(2500); await shot();
    await page.getByRole('button', { name: 'Renascer' }).click();
    await page.waitForFunction(() => !window.__marcocraft.player.dead);
  },
};
// Mochila do tema Pokémon, numa sessão própria.
const auroraScenes = {
  'mochila-aurora': async ({ page, shot }) => { await slot(page, 6); await openInventory(page); await shot(); },
  // a ajuda da montaria fica sob a bússola; o nome "Charizard" é do Tema aurora
  montado: async ({ vp, page, shot }) => {
    const mounted = () => page.evaluate(() => window.__marcocraft.mountId > 0);
    for (let attempt = 0; attempt < 8 && !await mounted(); attempt++) {
      if (!await page.evaluate(() => document.getElementById('mount-help')?.textContent.includes('Charizard'))) {
        await command(page, '/summon charizard');
        await sleep(2000);
      }
      if (vp.hasTouch) await page.locator('[data-code="KeyR"]').tap({ timeout: 3000 }).catch(() => {});
      else await page.keyboard.press('r');
      await sleep(2000);
    }
    if (!await mounted()) throw new Error('não foi possível montar no Charizard');
    await sleep(1500); await shot();
  },
};

async function openPause(page) {
  await page.evaluate(() => document.exitPointerLock());
  await sleep(500);
  if (!await busy(page)) await page.keyboard.press('Escape');
  await page.locator('#pausescr').waitFor();
  await sleep(500);
}
async function creative(page) {
  await command(page, '/gamemode criativo');
  await page.waitForFunction(() => window.__marcocraft.player.gamemode === 1);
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
        if (await page.evaluate(() => window.__marcocraft.timeTicks % 24000 > 8000)) await sunny(page);
        // o servidor sorteia o clima a cada cinco minutos
        if (await page.evaluate(() => window.__marcocraft.weather !== 0)) await command(page, '/weather limpar');
        if (await page.evaluate(() => window.__marcocraft.player.gamemode !== 0)) await command(page, '/gamemode sobrevivencia');
        await goHome(page, stage.home);
        await quiet(page);
        await run({ vp, page, stage, shot: shooter(page, vp, scene) });
        // esvaziam a Barra rápida ou quase afogam: a próxima cena parte de um jogador semeado de novo
        if (scene === 'itens-no-chao' || scene === 'hud-oxigenio') { await page.context().close(); page = undefined; }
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
