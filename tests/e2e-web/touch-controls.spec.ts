import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { join } from './helpers.js';
import { KEY_FWD, KEY_SNEAK, KEY_SPRINT } from '../../packages/client/src/input.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

type Point = { x: number; y: number; id?: number };

const keys = (page: Page) => page.evaluate(() => (window as any).__blocaria.player.keysDown() as number);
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
  await page.evaluate(command => (window as any).__blocaria.net.sendChat(command), `/gamemode ${name}`);
  await page.waitForFunction(value => (window as any).__blocaria.player.gamemode === value, gamemode);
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
  const flying = () => page.evaluate(() => (window as any).__blocaria.player.body.flying as boolean);
  // Trocar para Criativo liga o voo; repetir o modo não, e outro teste pode ter deixado o jogador no chão.
  await mode(page, 'sobrevivencia', 0);
  await mode(page, 'criativo', 1);
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/tp 0.5 200 0.5'));
  await page.waitForFunction(() => Math.abs((window as any).__blocaria.player.body.y - 200) < 3);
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
    await page.evaluate(() => (window as any).__blocaria.net.sendChat('/tp 0.5 66 -17.5'));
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
  await page.addInitScript(() => localStorage.setItem('blocaria.settings',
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
  await expect.poll(() => page.evaluate(() => (window as any).__blocaria.player.camMode)).toBe(1);
});
