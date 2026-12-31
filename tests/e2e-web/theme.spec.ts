import { test, expect } from '@playwright/test';
import { GAME_SERVER, look, openMenu, setTheme, summonAndMount } from './helpers.js';

test('Pokémon · Expedição Aurora conserva os dados, registra uma espécie e volta ao clássico', async ({ page }) => {
  await openMenu(page, { viewDistance: 5 });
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
  // Mira no Pikachu mais próximo e registra com G. Ele anda e pode sair da mira ou ficar atrás de um bloco:
  // só depois de o jogo recusar vale apertar outra vez. Uma tecla sem resposta reprova o teste.
  await page.evaluate(() => {
    const game = (window as any).__marcocraft, { player } = game;
    const label = document.getElementById('actionbar')!;
    let waiting = false, pressAt = 0;
    new MutationObserver(() => {
      if (!label.textContent) return;
      waiting = false;
      if (label.textContent.includes('Pikachu')) label.dataset.discovery = label.textContent;
    }).observe(label, { childList: true });
    const step = (now: number) => {
      if (label.dataset.discovery) return;
      const eye = [player.body.x, player.eyeY, player.body.z];
      const [near] = [...game.entities.values()].filter(v => v.kind === 1).map(v => {
        const { x, y, z } = v.group.position;
        const dx = x - eye[0], dy = y + 0.7 - eye[1], dz = z - eye[2];
        return { dx, dy, dz, dist: Math.hypot(dx, dy, dz) };
      }).sort((a, b) => a.dist - b.dist);
      if (near && near.dist < 5) {
        player.yaw = Math.atan2(-near.dx, -near.dz);
        player.pitch = Math.atan2(near.dy, Math.hypot(near.dx, near.dz));
        if (!waiting && now >= pressAt) {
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
  await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/tp -31.5 70 -27.5'));
  await page.waitForFunction(() => {
    const { player, world } = (window as any).__marcocraft;
    return Math.hypot(player.body.x + 31.5, player.body.z + 27.5) < 0.1 && world.getBlock(-32, 69, -28) !== 0;
  });
  await look(page, -Math.PI / 2);
  await summonAndMount(page, 'charizard', 'Charizard');
  await expect(page.locator('#mount-help')).toContainText('desmontar');
  await page.evaluate(() => { (window as any).__marcocraft.player.pitch = -0.65; });
  await page.waitForFunction(() => (window as any).__marcocraft.renderer.camera.rotation.x < -0.5);
  await page.waitForFunction(() => (window as any).__marcocraft.renderer.meshes.size >= 25);
  await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/time set 6000'));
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
