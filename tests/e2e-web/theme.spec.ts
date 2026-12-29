import { test, expect } from '@playwright/test';
import { GAME_SERVER } from './helpers.js';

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
  await page.waitForFunction(() => {
    const b = (window as any).__blocaria;
    b.player.yaw = 0;
    return b.player.pending.length && b.player.pending.every((packet: any) => packet.yaw === 0);
  });
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/summon vuvu'));
  await page.waitForFunction(() => {
    const b = (window as any).__blocaria;
    const mob = [...b.entities.values()].find(v => v.kind === 1 &&
      Math.hypot(v.group.position.x - b.player.body.x, v.group.position.z - b.player.body.z) < 5);
    if (!mob) return false;
    const p = b.player, pos = mob.group.position;
    const follow = () => {
      const dx = pos.x - p.body.x, dz = pos.z - p.body.z;
      p.yaw = Math.atan2(-dx, -dz);
      p.pitch = Math.atan2(pos.y + 0.7 - p.eyeY, Math.hypot(dx, dz));
      if (!document.getElementById('actionbar')!.dataset.discovery) requestAnimationFrame(follow);
    };
    follow();
    b.input.locked = true;
    return true;
  });
  // Registre o texto transitório mesmo se o navegador demorar a devolver o evento de teclado.
  await page.evaluate(() => {
    const label = document.getElementById('actionbar')!;
    new MutationObserver(() => {
      if (label.textContent?.includes('Pikachu')) label.dataset.discovery = label.textContent;
    }).observe(label, { childList: true });
  });
  await page.keyboard.press('g');
  await expect(page.locator('#actionbar')).toHaveAttribute('data-discovery', /Pikachu/);
  await page.screenshot({ path: test.info().outputPath("encontro.png") });
  await page.evaluate(() => {
    const b = (window as any).__blocaria;
    b.net.sendChat('/tp 0 76 0');
  });
  await page.waitForFunction(() => (window as any).__blocaria.player.body.y >= 75);
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/summon charizard'));
  await expect(page.locator('#mount-help')).toContainText('Charizard');
  await page.keyboard.press('r');
  await page.waitForFunction(() => (window as any).__blocaria.mountId > 0, null, { timeout: 5000 });
  await expect(page.locator('#mount-help')).toContainText('desmontar');
  await page.evaluate(() => { (window as any).__blocaria.player.pitch = -0.65; });
  await page.waitForFunction(() => (window as any).__blocaria.renderer.camera.rotation.x < -0.5);
  await page.waitForFunction(() => (window as any).__blocaria.renderer.meshes.size >= 25);
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/time set 6000'));
  await page.screenshot({ path: test.info().outputPath('voo.png') });
  await page.keyboard.press('r');
  await page.waitForFunction(() => (window as any).__blocaria.mountId === 0, null, { timeout: 5000 });
  await page.reload();
  await page.locator('summary').click();
  await expect(page.locator('details')).toContainText('Pikachu');
  await theme.selectOption('classic');
  await expect(page.locator('#start h2')).toHaveText('sandbox voxel multiplayer');
  await expect(page.locator('details')).toHaveCount(0);
});
