import { expect, test, type Page } from '@playwright/test';
import { KEY_FWD, KEY_LEFT } from '../../packages/client/src/input.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

type GameProbe = {
  playing: boolean;
  world: { chunks: Map<number, unknown> };
  input: { locked: boolean };
  player: { yaw: number; pitch: number; keysDown(): number };
};

function controls(page: Page) {
  return page.evaluate(() => {
    const game = (window as Window & { __blocaria?: GameProbe }).__blocaria!;
    return {
      keys: game.player.keysDown(),
      yaw: game.player.yaw,
      pitch: game.player.pitch,
      locked: game.input.locked && document.pointerLockElement?.id === 'game',
      pointerLockFree: document.pointerLockElement === null,
    };
  });
}

test('alterna entre toque, mouse e teclado sem soltar uma tecla física', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Nome do jogador' }).fill('E2ETester');
  await page.getByRole('textbox', { name: 'Servidor (host:porta)' }).fill('localhost:25566');
  await page.getByRole('button', { name: 'Entrar no jogo' }).tap();
  await page.waitForFunction(() => {
    const game = (window as Window & { __blocaria?: GameProbe }).__blocaria;
    return !!game?.playing && game.world.chunks.size > 0;
  });

  const stick = page.locator('#touch-stick');
  const gameCanvas = await page.locator('#game').boundingBox();
  if (!gameCanvas) throw new Error('Canvas do jogo sem posição na tela');
  const aim = {
    x: Math.round(gameCanvas.x + gameCanvas.width * 0.52),
    y: Math.round(gameCanvas.y + gameCanvas.height * 0.42),
  };
  await expect(stick).toBeVisible();
  expect((await controls(page)).pointerLockFree).toBe(true);

  await page.keyboard.down('w');
  try {
    await expect.poll(async () => (await controls(page)).keys & KEY_FWD).toBe(KEY_FWD);
  } finally {
    await page.keyboard.up('w');
  }

  await page.mouse.click(aim.x, aim.y);
  await expect.poll(async () => (await controls(page)).locked).toBe(true);
  await expect(stick).toBeHidden();
  const before = await controls(page);
  // Sob Pointer Lock, Chromium headless devolve cada movimento absoluto do CDP
  // com o deslocamento inverso. Envie o delta relativo pelo evento do canvas.
  await page.locator('#game').dispatchEvent('mousemove', { movementX: 75, movementY: 32 });
  await expect.poll(async () => {
    const { yaw, pitch } = await controls(page);
    return Math.hypot(yaw - before.yaw, pitch - before.pitch);
  }).toBeGreaterThan(0.05);

  await page.keyboard.press('e');
  const inventory = page.locator('#invroot .invscreen');
  await expect(inventory).toBeVisible();
  await expect.poll(async () => (await controls(page)).pointerLockFree).toBe(true);
  await page.keyboard.press('e');
  await expect(inventory).toBeHidden();

  if (!(await controls(page)).locked) await page.mouse.click(aim.x, aim.y);
  await expect.poll(async () => (await controls(page)).locked).toBe(true);
  await page.keyboard.down('w');
  try {
    await expect.poll(async () => (await controls(page)).keys & KEY_FWD).toBe(KEY_FWD);
    await page.touchscreen.tap(aim.x, aim.y);
    await expect.poll(async () => (await controls(page)).pointerLockFree).toBe(true);
    await expect(page.locator('#pausescr')).toBeHidden();
    await expect(stick).toBeVisible();

    const box = await stick.boundingBox();
    if (!box) throw new Error('Joystick sem posição na tela');
    const cdp = await page.context().newCDPSession(page);
    try {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: box.x + box.width * 0.28, y: box.y + box.height * 0.28 }],
      });
      const directionMask = KEY_FWD | KEY_LEFT;
      await expect.poll(async () => (await controls(page)).keys & directionMask).toBe(directionMask);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect.poll(async () => (await controls(page)).keys & directionMask).toBe(KEY_FWD);
    } finally {
      await cdp.detach();
    }
  } finally {
    await page.keyboard.up('w');
  }
  await expect.poll(async () => (await controls(page)).keys & KEY_FWD).toBe(0);
});
