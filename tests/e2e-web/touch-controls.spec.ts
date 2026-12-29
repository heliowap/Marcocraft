import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { join, meshesSettled } from './helpers.js';
import { setItems } from './window-helpers.js';
import { B } from '../../packages/shared/src/index.js';
import { C2S } from '../../packages/shared/src/protocol.js';
import { KEY_FWD, KEY_SNEAK, KEY_SPRINT } from '../../packages/client/src/input.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

type Point = { x: number; y: number; id?: number };

const keys = (page: Page) => page.evaluate(() => (window as any).__marcocraft.player.keysDown() as number);
/** No protocolo de depuração, o ponto citado em `touchEnd` é o dedo que sai; sem pontos, saem todos. */
const touch = (cdp: CDPSession, type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', ...points: Point[]) =>
  cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });

async function center(page: Page, selector: string): Promise<Point> {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Os dois toques vão sem espera entre eles: o intervalo do toque duplo é de 350 ms. */
async function doubleTap(cdp: CDPSession, at: Point): Promise<void> {
  await Promise.all([touch(cdp, 'touchStart', at), touch(cdp, 'touchEnd'),
    touch(cdp, 'touchStart', at), touch(cdp, 'touchEnd')]);
}

async function mode(page: Page, name: 'sobrevivencia' | 'criativo', gamemode: number): Promise<void> {
  await page.evaluate(command => (window as any).__marcocraft.net.sendChat(command), `/gamemode ${name}`);
  await page.waitForFunction(value => (window as any).__marcocraft.player.gamemode === value, gamemode);
}

const ITEM_BREAD = 1402;

/** Deixa o Inventário só com o item, no primeiro slot da Barra rápida e na mão. */
async function give(page: Page, id: number, count: number): Promise<void> {
  await mode(page, 'criativo', 1);
  await setItems(page, [[27, id, count]]);
  await mode(page, 'sobrevivencia', 0);
  await page.locator('#hotbar [data-index="0"]').tap();
}

test('joystick corre só empurrado até o fim, e agachar alterna com toque duplo', async ({ page }) => {
  await join(page, { viewDistance: 3, touch: true });
  await mode(page, 'sobrevivencia', 0);
  const cdp = await page.context().newCDPSession(page);
  const stick = await center(page, '#touch-stick');

  await touch(cdp, 'touchStart', stick);
  await touch(cdp, 'touchMove', { x: stick.x, y: stick.y - 40 });
  await expect.poll(() => keys(page)).toBe(KEY_FWD);
  await touch(cdp, 'touchMove', { x: stick.x, y: stick.y - 75 });
  await expect.poll(() => keys(page)).toBe(KEY_FWD | KEY_SPRINT);
  // Depois de correr, basta continuar para a frente.
  await touch(cdp, 'touchMove', { x: stick.x, y: stick.y - 40 });
  expect(await keys(page)).toBe(KEY_FWD | KEY_SPRINT);
  await touch(cdp, 'touchEnd');
  await expect.poll(() => keys(page)).toBe(0);

  const sneak = page.locator('[data-code="ShiftLeft"]');
  const at = await center(page, '[data-code="ShiftLeft"]');
  await doubleTap(cdp, at);
  await expect(sneak).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => keys(page)).toBe(KEY_SNEAK);
  // Girar o aparelho e abrir a pausa não desfazem a trava.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-code="Escape"]').tap();
  await page.getByRole('button', { name: 'Voltar ao jogo' }).tap();
  await expect.poll(() => keys(page)).toBe(KEY_SNEAK);
  await page.screenshot({ path: test.info().outputPath('agachado.png') });
  await doubleTap(cdp, await center(page, '[data-code="ShiftLeft"]'));
  await expect(sneak).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => keys(page)).toBe(0);
});

test('toque duplo em pular voa, e em descer encerra o voo', async ({ page }) => {
  await join(page, { viewDistance: 3, touch: true });
  const flying = () => page.evaluate(() => (window as any).__marcocraft.player.body.flying as boolean);
  // Trocar para Criativo liga o voo; repetir o modo não, e outro teste pode ter deixado o jogador no chão.
  await mode(page, 'sobrevivencia', 0);
  await mode(page, 'criativo', 1);
  await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/tp 0.5 200 0.5'));
  await page.waitForFunction(() => Math.abs((window as any).__marcocraft.player.body.y - 200) < 3);
  const cdp = await page.context().newCDPSession(page);
  try {
    await expect.poll(flying).toBe(true);
    await expect(page.locator('[data-code="Space"]')).toHaveAttribute('aria-label', 'Subir');
    await doubleTap(cdp, await center(page, '[data-code="ShiftLeft"]'));
    await expect.poll(flying).toBe(false);
    await expect(page.locator('[data-code="Space"]')).toHaveAttribute('aria-label', 'Pular');
    await expect(page.locator('[data-code="ShiftLeft"]')).toHaveAttribute('aria-pressed', 'false');
    await doubleTap(cdp, await center(page, '[data-code="Space"]'));
    await expect.poll(flying).toBe(true);
  } finally {
    await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/tp 0.5 66 -17.5'));
    await mode(page, 'sobrevivencia', 0);
  }
});

test('com o joystick seguro, outro dedo troca o slot e abre o inventário', async ({ page }) => {
  await join(page, { viewDistance: 3, touch: true });
  const cdp = await page.context().newCDPSession(page);
  const stick = { id: 1, ...await center(page, '#touch-stick') };
  const slot = { id: 2, ...await center(page, '#hotbar [data-index="4"]') };
  await touch(cdp, 'touchStart', stick);
  await touch(cdp, 'touchStart', stick, slot);
  await touch(cdp, 'touchEnd', slot);
  await expect(page.locator('#hotbar [data-index="4"]')).toHaveClass(/\bsel\b/);
  const bag = { id: 3, ...await center(page, '[data-code="KeyE"]') };
  await touch(cdp, 'touchStart', stick, bag);
  await touch(cdp, 'touchEnd', bag);
  await expect(page.locator('#invroot .invscreen')).toBeVisible();
  await touch(cdp, 'touchEnd');
  await expect.poll(() => keys(page)).toBe(0);
  // Os alvos de toque têm ao menos 44 px.
  await page.getByRole('button', { name: 'Fechar inventário' }).tap();
  for (const el of await page.locator('#touch-controls button, #touch-stick').filter({ visible: true }).all()) {
    const box = (await el.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
});

test('preferências trocam o esquema, mostram o botão de correr e o de perspectiva', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('marcocraft.settings',
    JSON.stringify({ touchScheme: 'mira', joystickSprint: false, perspectiveButton: true })));
  await join(page, { viewDistance: 3, touch: true });
  await mode(page, 'sobrevivencia', 0);
  await expect(page.locator('[data-code="Mine"]')).toBeVisible();
  await expect(page.locator('[data-code="Use"]')).toBeVisible();
  await expect(page.locator('#crosshair')).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  const stick = { id: 1, ...await center(page, '#touch-stick') };
  const sprint = { id: 2, ...await center(page, '[data-code="Sprint"]') };
  await touch(cdp, 'touchStart', stick);
  await touch(cdp, 'touchMove', { ...stick, y: stick.y - 75 });
  await expect.poll(() => keys(page)).toBe(KEY_FWD);
  await touch(cdp, 'touchStart', { ...stick, y: stick.y - 75 }, sprint);
  await touch(cdp, 'touchEnd', sprint);
  await expect.poll(() => keys(page)).toBe(KEY_FWD | KEY_SPRINT);
  await touch(cdp, 'touchEnd');
  await expect.poll(() => keys(page)).toBe(0);
  await page.screenshot({ path: test.info().outputPath('mira.png') });
  await page.locator('[data-code="F5"]').tap();
  await expect.poll(() => page.evaluate(() => (window as any).__marcocraft.player.camMode)).toBe(1);
});

test('comida: o toque curto não come, segurar come com a animação e soltar para', async ({ page }) => {
  const sent: number[] = [];
  page.on('websocket', socket => socket.on('framesent', ({ payload }) => {
    if (typeof payload !== 'string' && (payload[0] === C2S.USE_ITEM || payload[0] === C2S.USE_STOP)) sent.push(payload[0]);
  }));
  await join(page, { viewDistance: 3, touch: true });
  await mode(page, 'sobrevivencia', 0);
  // Sem depender de quanto a fome já caiu no mundo de teste.
  await page.evaluate(() => Object.defineProperty((window as any).__marcocraft.player, 'hunger', { get: () => 10, set() {} }));
  await give(page, ITEM_BREAD, 2);
  await page.evaluate(() => { (window as any).__marcocraft.player.pitch = 1.4; });
  const eating = () => page.evaluate(() => (window as any).__marcocraft.player.using as boolean);
  const cdp = await page.context().newCDPSession(page);
  const at = { x: 422, y: 150 };

  await page.touchscreen.tap(at.x, at.y);
  await page.waitForTimeout(500);
  expect(sent).toEqual([]);
  await touch(cdp, 'touchStart', at);
  await page.waitForFunction(() => (window as any).__marcocraft.player.useTicks > 8);
  expect(await eating()).toBe(true);
  await touch(cdp, 'touchEnd');
  await expect.poll(() => sent).toEqual([C2S.USE_ITEM, C2S.USE_STOP]);
  expect(await eating()).toBe(false);
});

test('em terceira pessoa, de costas e de frente, o bloco vai para o ponto tocado', async ({ page }) => {
  await join(page, { viewDistance: 3, touch: true });
  await mode(page, 'sobrevivencia', 0);
  await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/tp 11.5 73 -52.5'));
  await page.waitForFunction(() => (window as any).__marcocraft.player.body.x === 11.5);
  await meshesSettled(page);
  await give(page, B.STONE, 4);
  for (const camMode of [1, 2]) {
    await page.evaluate(value => {
      const { player } = (window as any).__marcocraft;
      player.camMode = value;
      player.yaw = -Math.PI / 2;
      // De frente a câmera inverte a inclinação: olhar para cima a põe acima do chão olhando para baixo.
      player.pitch = value === 1 ? -.7 : .7;
    }, camMode);
    await page.waitForTimeout(600);
    // Um topo de chão que a câmera enxerga, ao Alcance dos olhos e fora da coluna do jogador.
    const spot = await page.evaluate(() => {
      const { world, player, renderer } = (window as any).__marcocraft;
      const V = renderer.camera.position.constructor;
      const px = Math.floor(player.body.x), py = Math.floor(player.body.y), pz = Math.floor(player.body.z);
      for (let y = py - 1; y >= py - 3; y--) for (const dz of [1, -1, 2, -2]) for (const dx of [1, -1, 2, -2, 0]) {
        const x = px + dx, z = pz + dz;
        // Só chão sólido: numa planta o bloco entraria no lugar dela.
        if (!player.solid(x, y, z) || world.getBlock(x, y + 1, z) || Math.hypot(dx, dz) > 3) continue;
        const v = new V(x + .5, y + 1, z + .5).project(renderer.camera);
        const at = { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
        if (v.z > 1 || document.elementFromPoint(at.x, at.y)?.id !== 'game') continue;
        const dir = new V(v.x, v.y, .5).unproject(renderer.camera).sub(renderer.camera.position).normalize();
        const hit = player.rayHit(undefined, false, { origin: renderer.camera.position.toArray(), dir: dir.toArray() });
        if (hit?.x === x && hit.y === y && hit.z === z && hit.ny === 1) return { block: [x, y + 1, z], at };
      }
      throw new Error('Faltou chão visível');
    });
    await page.touchscreen.tap(spot.at.x, spot.at.y);
    await expect.poll(() => page.evaluate(([x, y, z]) => (window as any).__marcocraft.world.getBlock(x, y, z), spot.block),
      { message: `câmera ${camMode}` }).toBe(B.STONE);
  }
});
