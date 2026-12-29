import { test, expect } from '@playwright/test';
import { openMenu } from './helpers.js';

test('fabrica duas Pokébolas pelo livro de receitas em sobrevivência', async ({ page }) => {
  await openMenu(page, { viewDistance: 2 });
  await page.getByRole('combobox', { name: 'Tema visual' }).selectOption('aurora');
  await expect(page.locator('summary')).toContainText('Pokédex');
  await page.getByText('Entrar no jogo').click();
  await page.waitForFunction(() => (window as any).__blocaria.playing);
  await page.evaluate(() => {
    const b = (window as any).__blocaria;
    b.net.sendChat('/tp 0.5 66 -17.5');
    b.net.sendChat('/gamemode sobrevivencia');
    for (const item of ['areia', 'pedregulho', 'graveto']) b.net.sendChat('/give E2ETester ' + item + ' 1');
    b.input.locked = true;
  });
  await page.waitForFunction(() => {
    const b = (window as any).__blocaria;
    return b.player.gamemode === 0 && b.ui.inv.filter((s: any) => s.count).length >= 3;
  });
  await page.keyboard.press('e');
  await page.getByRole('button', { name: 'Livro de receitas', exact: true }).click();
  await page.getByLabel('Buscar receitas').fill('pokebola');
  await page.locator('.recipes').getByRole('button', { name: 'Pokébola', exact: true }).click();
  const result = page.locator('.invpanel [data-region="5"]');
  await expect(result).toHaveText('2');
  // O resultado vai para o Cursor; com Shift, direto para o Inventário.
  await result.click({ modifiers: ['Shift'] });
  await page.waitForFunction(() => (window as any).__blocaria.ui.inv.some(
    (s: any) => s.id === 1600 && s.count === 2));
  await expect(result).toBeEmpty();
});
