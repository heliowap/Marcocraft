import { expect, test } from '@playwright/test';
import { openMenu } from './helpers.js';

test('alterna tela cheia pelo teclado e mouse no menu inicial', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Tela cheia', exact: true });
  await expect(page.getByRole('button', { name: 'Entrar no jogo' })).toBeFocused();
  // Voltar por Shift+Tab a partir do primeiro botão leva ao último da tela.
  await page.keyboard.press('Shift+Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Sair da tela cheia' })).toHaveAttribute('aria-pressed', 'true');
  await page.waitForFunction(() => document.fullscreenElement === document.documentElement);

  await page.evaluate(() => document.exitFullscreen());
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await page.getByRole('button', { name: 'Sair da tela cheia' }).click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.waitForFunction(() => document.fullscreenElement === null);
});

test('explica quando a tela cheia está indisponível', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false });
    Object.defineProperty(document, 'webkitFullscreenEnabled', { value: false });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Tela cheia', exact: true })).toBeDisabled();
  await expect(page.getByText('Tela cheia indisponível neste navegador.')).toBeVisible();
});

test.describe('Tela cheia por toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('preserva os controles na partida e sai pela pausa', async ({ page }) => {
    await openMenu(page, { viewDistance: 3 });
    await page.getByRole('button', { name: 'Tela cheia', exact: true }).tap();
    await expect(page.getByRole('button', { name: 'Sair da tela cheia' })).toBeVisible();
    await page.getByRole('button', { name: 'Entrar no jogo' }).tap();
    await expect(page.locator('#touch-stick')).toBeVisible();
    await page.locator('[data-code="Escape"]').tap();
    const pause = page.locator('#pausescr');
    await pause.getByRole('button', { name: 'Sair da tela cheia' }).tap();
    await expect(pause.getByRole('button', { name: 'Tela cheia', exact: true })).toHaveAttribute('aria-pressed', 'false');
    await pause.getByRole('button', { name: 'Voltar ao jogo' }).tap();
    await expect(page.locator('#touch-stick')).toBeVisible();
  });
});
