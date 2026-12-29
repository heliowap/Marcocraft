import { test, expect } from '@playwright/test';

test('teclado, roda e câmera funcionam quando o navegador nega Pointer Lock', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new DOMException('Negado', 'NotAllowedError'));
  });
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill('localhost:25566');
  await page.getByText('Entrar no jogo').click();
  await page.waitForFunction(() => (window as any).__blocaria.playing);
  await page.mouse.move(460, 360);
  const look = () => page.evaluate(() => {
    const { yaw, pitch, hotbarSlot } = (window as any).__blocaria.player;
    return { yaw, pitch, hotbarSlot };
  });
  const start = await look();
  await page.mouse.move(530, 320);
  await expect.poll(async () => (await look()).yaw).toBeLessThan(start.yaw);
  await expect.poll(async () => (await look()).pitch).toBeGreaterThan(start.pitch);
  await page.mouse.wheel(0, 120);
  await expect.poll(async () => (await look()).hotbarSlot).toBe((start.hotbarSlot + 1) % 9);
  await page.keyboard.press('e');
  await expect(page.locator('.invscreen')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.invscreen')).toHaveCount(0);
  await page.keyboard.press('t');
  await expect(page.locator('#chatinput')).toBeFocused();
  await page.keyboard.type('wasd');
  expect(await page.evaluate(() => (window as any).__blocaria.player.keysDown())).toBe(0);
  await page.keyboard.press('Escape');
  await page.keyboard.down('w');
  await expect.poll(() => page.evaluate(() => (window as any).__blocaria.player.keysDown() & 1)).toBe(1);
  await page.keyboard.up('w');
  expect(await page.evaluate(() => document.pointerLockElement)).toBeNull();
});
