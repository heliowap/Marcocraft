import { test, expect } from '@playwright/test';
import { GAME_SERVER, look, summonAndMount } from './helpers.js';

test('Pokémon · Expedição Aurora conserva os dados, registra uma espécie e volta ao clássico', async ({ page }) => {
  await page.goto('/?vd=5');
  const theme = page.getByRole('combobox', { name: 'Tema visual' });
  await expect(theme).toHaveValue('classic');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.keyboard.press('Tab');
  const server = page.getByLabel('Servidor (host:porta)');
  await expect(server).toBeFocused();
  await server.fill(GAME_SERVER);
  await theme.selectOption('aurora');
  await expect(page.locator('summary')).toContainText('0/');
  await expect(server).toHaveValue(GAME_SERVER);
  await page.locator("#start").screenshot({ path: test.info().outputPath("pokemon.png") });
  await expect(page.getByLabel('Nome do jogador')).toHaveValue('E2ETester');
  await page.getByText('Entrar no jogo').click();
  await page.waitForFunction(() => (window as any).__blocaria.renderer.meshes.size > 5);
  // O teste do portal pode ter deixado o operador no Nether.
  await page.evaluate(() => {
    const b = (window as any).__blocaria;
    b.player.yaw = 0;
    b.net.sendChat('/gamemode criativo');
    b.net.sendChat('/tp 0.5 67 -17.5');
  });
  await page.waitForFunction(() => {
    const b = (window as any).__blocaria;
    b.player.yaw = 0;
    const p = b.player.body;
    return Math.hypot(p.x - 0.5, p.y - 67, p.z + 17.5) < 0.1;
  });
  await look(page, 0);
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/summon vuvu'));
  // Mira no Pikachu mais próximo e registra com G. Ele anda e pode sair da mira ou ficar atrás de um bloco:
  // só depois de o jogo recusar vale apertar outra vez. Uma tecla sem resposta reprova o teste.
  await page.evaluate(() => {
    const game = (window as any).__blocaria, { player } = game;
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
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/tp -31.5 70 -27.5'));
  await page.waitForFunction(() => {
    const { player, world } = (window as any).__blocaria;
    return Math.hypot(player.body.x + 31.5, player.body.z + 27.5) < 0.1 && world.getBlock(-32, 69, -28) !== 0;
  });
  await look(page, -Math.PI / 2);
  await summonAndMount(page, 'charizard', 'Charizard');
  await expect(page.locator('#mount-help')).toContainText('desmontar');
  await page.evaluate(() => { (window as any).__blocaria.player.pitch = -0.65; });
  await page.waitForFunction(() => (window as any).__blocaria.renderer.camera.rotation.x < -0.5);
  await page.waitForFunction(() => (window as any).__blocaria.renderer.meshes.size >= 25);
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/time set 6000'));
  await page.screenshot({ path: test.info().outputPath('voo.png') });
  await page.keyboard.press('r');
  await page.waitForFunction(() => (window as any).__blocaria.mountId === 0);
  await page.reload();
  await page.locator('summary').click();
  await expect(page.locator('details')).toContainText('Pikachu');
  await theme.selectOption('classic');
  await expect(page.locator('#start h2')).toHaveText('sandbox voxel multiplayer');
  await expect(page.locator('details')).toHaveCount(0);
});
