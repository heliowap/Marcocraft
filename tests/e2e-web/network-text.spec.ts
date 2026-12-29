import { expect, test } from '@playwright/test';
import { join } from './helpers.js';

const markup = '<img src=x onerror="window.invaded=true"><b>texto</b>';

test('nome, mensagem e causa da morte com marcação aparecem como texto', async ({ page }) => {
  await join(page, { viewDistance: 2 });
  // Entrega direto aos eventos da rede: o servidor pode filtrar o nome antes.
  await page.evaluate(text => {
    const { net } = (window as any).__blocaria;
    // Impede que a lista real substitua a do teste.
    const showPlayers = net.ev.onPlayerList;
    net.ev.onPlayerList = () => {};
    showPlayers([{ id: 987654, name: text, gamemode: 0, ping: 12, op: true }]);
    net.ev.onChat(`<red>${text}</red> &lt;fim`);
    net.ev.onDeath(text);
  }, markup);

  const row = page.locator('#playerlist > div');
  await expect(row).toHaveText(`${markup} ★ · Sobrevivência12ms`);
  await expect(page.locator('#chatlog > div').last()).toHaveText(`${markup} &lt;fim`);
  const death = page.locator('#menuroot .panel');
  await expect(death.locator('h2')).toHaveText(markup);
  await expect(page.locator('#playerlist :is(img, b), #chatlog :is(img, b), #menuroot :is(img, b)')).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).invaded)).toBeUndefined();
});
