import { test, expect } from '@playwright/test';
import { chat, GAME_SERVER, look, meshesSettled, openMenu, setTheme, summonAndMount } from './helpers.js';

test('Pokémon · Expedição Aurora conserva os dados, registra uma espécie e volta ao clássico', async ({ page }) => {
  test.setTimeout(120_000);
  await openMenu(page, { viewDistance: 3 });
  await expect(page.locator('#theme')).toHaveText('Tema: Clássico');
  await setTheme(page, 'aurora');
  // O mundo de teste é Clássico, mas o caderno é do jogador: a Pokédex aparece
  // no menu e na pausa mesmo assim (o tema do mundo não a esconde mais).
  await expect(page.locator('#start #openPokedex')).toBeVisible();
  await expect(page.locator('.title-foot')).toContainText(`E2ETester · ${GAME_SERVER}`);
  await page.locator("#start").screenshot({ path: test.info().outputPath("pokemon.png") });
  await page.getByText('Entrar no jogo').click();
  await page.waitForFunction(() => (window as any).__marcocraft.renderer.meshes.size > 5);
  // O teste do portal pode ter deixado o operador no Nether.
  await page.evaluate(() => {
    const b = (window as any).__marcocraft;
    b.player.yaw = 0;
    b.net.sendChat('/gamemode criativo');
    b.net.sendChat('/tp 0.5 67 -17.5');
  });
  await page.waitForFunction(() => {
    const b = (window as any).__marcocraft;
    b.player.yaw = 0;
    const p = b.player.body;
    return Math.hypot(p.x - 0.5, p.y - 67, p.z + 17.5) < 0.1;
  });
  await look(page, 0);
  await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/summon vuvu'));
  // Mira no Pikachu mais próximo e registra com G. Se ele se afastar ou
  // a mira for recusada, aproxima antes de repetir a tecla.
  await page.evaluate(() => {
    const game = (window as any).__marcocraft, { player } = game;
    const label = document.getElementById('actionbar')!;
    let waiting = false, refused = false, pressAt = 0, moveAt = 0;
    const answers = new MutationObserver(() => {
      if (!label.textContent) return;
      waiting = false;
      if (label.textContent.includes('Pikachu')) {
        label.dataset.discovery = label.textContent;
        answers.disconnect();
      } else if (label.textContent.includes('Aproxime-se e mire')) {
        refused = true;
      }
    });
    answers.observe(label, { childList: true });
    const step = (now: number) => {
      if (label.dataset.discovery) return;
      const { visualX, visualEyeY, visualZ } = player;
      const held = game.ui.inv[27 + player.hotbarSlot];
      const reach = player.reach(held?.id).use;
      const [near] = [...game.entities.values()].filter(v => v.kind === 1).map(v => {
        const { x, y, z, height } = v.volume;
        const dx = x - visualX, dy = y + height / 2 - visualEyeY, dz = z - visualZ;
        return { x, y, z, dx, dy, dz, dist: Math.hypot(dx, dy, dz) };
      }).sort((a, b) => a.dist - b.dist);
      if (near && !waiting && now >= pressAt) {
        const horizontal = Math.hypot(near.dx, near.dz);
        if (refused || near.dist >= reach) {
          if (now >= moveAt) {
            // Depois de uma recusa, tenta pelo lado para sair de trás de um bloco.
            const dx = horizontal > 0 ? near.dx / horizontal : 1;
            const dz = horizontal > 0 ? near.dz / horizontal : 0;
            const x = near.x - 1.5 * (refused ? -dz : dx);
            const z = near.z - 1.5 * (refused ? dx : dz);
            game.net.sendChat(`/tp ${x} ${near.y} ${z}`);
            refused = false;
            moveAt = now + 2200;
            pressAt = now + 1000;
          }
        } else {
          player.yaw = Math.atan2(-near.dx, -near.dz);
          player.pitch = Math.atan2(near.dy, horizontal);
          waiting = true;
          pressAt = now + 500;
          for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyG' }));
        }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await expect(page.locator('#actionbar')).toHaveAttribute('data-discovery', /Pikachu/, { timeout: 20_000 });
  await page.screenshot({ path: test.info().outputPath("encontro.png") });
  // Chão aberto da seed 1337.
  await chat(page, '/tp -31.5 70 -27.5');
  await page.waitForFunction(() => {
    const { player, world } = (window as any).__marcocraft;
    return Math.hypot(player.body.x + 31.5, player.body.z + 27.5) < 0.1 && world.getBlock(-32, 69, -28) !== 0;
  });
  await meshesSettled(page);
  await chat(page, '/time set 6000');
  await look(page, -Math.PI / 2);
  await summonAndMount(page, 'charizard', 'Charizard');
  await expect(page.locator('#mount-help')).toContainText('desmontar');
  await page.evaluate(() => { (window as any).__marcocraft.player.pitch = -0.65; });
  await page.waitForFunction(() => (window as any).__marcocraft.renderer.camera.rotation.x < -0.5);
  await page.screenshot({ path: test.info().outputPath('voo.png') });
  await page.keyboard.press('r');
  await page.waitForFunction(() => (window as any).__marcocraft.mountId === 0);
  await page.evaluate(() => document.exitPointerLock());
  if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#pausescr')).toBeVisible();
  await expect(page.locator('#pausescr #openPokedex')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#pausescr')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#start')).toBeVisible();
  await expect(page.locator('#start #openPokedex')).toBeVisible();
  const savedGuide = await page.evaluate(() => JSON.parse(localStorage.getItem('marcocraft.guide') ?? '[]'));
  expect(savedGuide).toContain(1);
  await setTheme(page, 'classic');
  await expect(page.locator('#start h2')).toHaveText('sandbox voxel multiplayer');
  await expect(page.locator('#start #openPokedex')).toHaveCount(0);
});
