import { expect, test } from '@playwright/test';
import { B, C2S } from '@marcocraft/shared';
import { GAME_SERVER, chat, join, look, meshesSettled } from './helpers.js';

type Game = any;

test('o corpo aparece em F5 e o botão de usar repete, come e para ao soltar', async ({ page }) => {
  test.setTimeout(150_000); // Leva de 20 a 60 s, conforme a máquina.
  const sent: number[] = [];
  page.on('websocket', socket => {
    if (new URL(socket.url()).host !== GAME_SERVER) return;
    socket.on('framesent', ({ payload }) => { if (typeof payload !== 'string') sent.push(payload[0]); });
  });
  const count = (op: number) => sent.filter(o => o === op).length;
  await join(page, { viewDistance: 3 });
  await chat(page, '/gamemode criativo');
  await meshesSettled(page);

  // O próprio corpo é o primeiro do grupo: entra antes de qualquer criatura.
  const ownBody = () => page.evaluate(() => (window as Game).__marcocraft.renderer.entityGroup.children[0].visible);
  expect(await ownBody()).toBe(false);
  await page.keyboard.press('F5');
  await expect.poll(ownBody).toBe(true);
  await page.keyboard.press('F5');
  await look(page, 0, 0.6);
  // De frente, a câmera olha para os olhos do jogador também com a cabeça inclinada.
  await expect.poll(() => page.evaluate(() => {
    const { player, renderer: { camera } } = (window as Game).__marcocraft;
    const toEye = camera.position.clone().set(player.visualX, player.visualEyeY, player.visualZ).sub(camera.position).normalize();
    return toEye.dot(camera.getWorldDirection(camera.position.clone()));
  })).toBeGreaterThan(0.99);
  await page.keyboard.press('F5');
  await expect.poll(ownBody).toBe(false);

  const PAO = 1402;
  const hold = async (id: number) => {
    await page.evaluate(id => (window as Game).__marcocraft.net.pickBlock(id), id);
    await page.waitForFunction(id => {
      const { ui, player } = (window as Game).__marcocraft;
      return ui.inv[27 + player.hotbarSlot]?.id === id;
    }, id);
  };
  const button = (down: boolean) => page.evaluate(down => {
    const { input } = (window as Game).__marcocraft;
    if (!down) { input.keys.delete('Mouse2'); return; }
    input.keys.add('Mouse2');
    input.pressed.add('Mouse2');
  }, down);

  await hold(B.STONE);
  await look(page, 0, -1.2);
  await button(true);
  await expect.poll(() => count(C2S.PLACE_BLOCK)).toBeGreaterThanOrEqual(3);
  await button(false);
  await page.waitForTimeout(300);
  const placed = count(C2S.PLACE_BLOCK);
  await page.waitForTimeout(500);
  expect(count(C2S.PLACE_BLOCK)).toBe(placed);

  // Sem depender de quanto a fome já caiu no mundo de teste.
  await page.evaluate(() => Object.defineProperty((window as Game).__marcocraft.player, 'hunger', { get: () => 10, set() {} }));
  await chat(page, `/give E2ETester ${PAO} 2`);
  await hold(PAO);
  await button(true);
  await expect.poll(() => page.evaluate(() => (window as Game).__marcocraft.player.useTicks)).toBeGreaterThan(8);
  expect(count(C2S.USE_ITEM)).toBe(1);
  expect(count(C2S.USE_STOP)).toBe(0);
  await button(false);
  await expect.poll(() => count(C2S.USE_STOP)).toBe(1);
  expect(await page.evaluate(() => (window as Game).__marcocraft.player.using)).toBe(false);
});
