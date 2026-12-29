import { expect, test, type Page } from '@playwright/test';

const GLASS = 33;
const STONE = 1;
const inventory = '.invpanel';
const slot = (region: number, index: number) => `${inventory} .slot[data-region="${region}"][data-index="${index}"]`;
const stack = (region: number, id: number) => `${inventory} .slot[data-region="${region}"][data-item="${id}"]`;

interface Game {
  playing: boolean;
  net: { sendChat(command: string): void };
  player: {
    gamemode: number;
    yaw: number;
    pitch: number;
    body: { x: number; y: number; z: number };
    rayHit(): { x: number; y: number; z: number; ny: number } | null;
  };
  ui: { inv: { id: number; count: number }[] };
  world: { getBlock(x: number, y: number, z: number): number };
}
type GameWindow = Window & { __blocaria: Game };

async function enter(page: Page, touch: boolean) {
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill('localhost:25566');
  const join = page.getByRole('button', { name: 'Entrar no jogo' });
  if (touch) await join.tap(); else await join.click();
  await page.waitForFunction(() => (window as unknown as GameWindow).__blocaria.playing);
  await page.evaluate(() => {
    const { net } = (window as unknown as GameWindow).__blocaria;
    net.sendChat('/gamemode sobrevivencia');
    net.sendChat('/clear');
    net.sendChat('/give E2ETester vidro 2');
    net.sendChat('/give E2ETester pedra 1');
    net.sendChat('/tp 11.5 73 -52.5');
  });
  await page.waitForFunction(glass => {
    const { player, ui, world } = (window as unknown as GameWindow).__blocaria;
    return player.gamemode === 0 && ui.inv.some(s => s.id === glass && s.count === 2) &&
      Math.hypot(player.body.x - 11.5, player.body.y - 73, player.body.z + 52.5) < 0.4 &&
      world.getBlock(11, 72, -53) !== 0;
  }, GLASS);
}

test.describe('mochila em tela de toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  test('leva uma pilha até a barra, fecha a mochila e usa o bloco selecionado', async ({ page }) => {
    await enter(page, true);
    await page.getByRole('button', { name: 'Mochila' }).tap();
    const footer = page.locator('.invtransfer');
    await expect(footer).toBeInViewport();
    await page.locator(stack(0, GLASS)).tap();
    await expect(footer.getByRole('status')).toContainText(/Movendo 2.*Vidro/i);
    const destination = page.locator(slot(1, 5));
    await expect(destination).toBeInViewport();
    await page.screenshot({ path: test.info().outputPath('mochila.png') });
    await destination.tap();
    await expect(destination).toHaveAttribute('data-item', String(GLASS));
    await expect(destination).toHaveClass(/\bsel\b/);
    await expect(footer.getByRole('status')).not.toContainText('Movendo');
    await page.getByRole('button', { name: 'Fechar inventário' }).tap();
    await expect(page.locator('#hotbar .slot[data-index="5"].sel')).toHaveAttribute('data-item', String(GLASS));

    const aimed = await page.waitForFunction(() => {
      const { player, world } = (window as unknown as GameWindow).__blocaria;
      for (const pitch of [-0.55, -0.75, -0.9]) {
        for (let heading = 0; heading < 8; heading++) {
          player.pitch = pitch;
          player.yaw = heading * Math.PI / 4;
          const hit = player.rayHit();
          if (hit?.z === -53 || hit?.ny !== 1 || world.getBlock(hit.x, hit.y + 1, hit.z) !== 0) continue;
          if (Math.hypot(hit.x + 0.5 - player.body.x, hit.z + 0.5 - player.body.z) < 1.4) continue;
          if (![1, 2, 3, 4].includes(world.getBlock(hit.x, hit.y, hit.z))) continue;
          return { x: hit.x, y: hit.y + 1, z: hit.z };
        }
      }
      return false;
    });
    const target = await aimed.jsonValue();
    if (!target) throw new Error('Sem espaço livre para colocar o bloco.');
    await page.getByRole('button', { name: 'Usar', exact: true }).tap();
    await expect.poll(() => page.evaluate(({ x, y, z }) =>
      (window as unknown as GameWindow).__blocaria.world.getBlock(x, y, z), target)).toBe(GLASS);
    await expect(page.locator('#hotbar .slot[data-index="5"] .cnt')).toHaveCount(0);
  });
});

test('mouse arrasta para a barra e fechar devolve o cursor à mochila', async ({ page }) => {
  await enter(page, false);
  await page.keyboard.press('e');
  await expect(page.locator(inventory)).toBeVisible();
  const destination = page.locator(slot(1, 6));
  await page.locator(stack(0, GLASS)).dragTo(destination);
  await expect(destination).toHaveAttribute('data-item', String(GLASS));
  await expect(destination).toHaveClass(/\bsel\b/);

  await page.locator(stack(0, STONE)).click();
  await expect(page.locator('.invtransfer').getByRole('status')).toContainText(/Movendo 1.*Pedra/i);
  await page.getByRole('button', { name: 'Fechar inventário' }).click();
  await expect(page.locator('#hotbar .slot[data-index="6"].sel')).toHaveAttribute('data-item', String(GLASS));
  await page.keyboard.press('e');
  await expect(page.locator(stack(0, STONE))).toBeVisible();
  await page.locator(stack(0, STONE)).click({ modifiers: ['Shift'] });
  await expect(page.locator(stack(1, STONE))).toBeVisible();
  await expect(page.locator(stack(0, STONE))).toHaveCount(0);
  await page.locator(stack(1, STONE)).click({ modifiers: ['Shift'] });
  await expect(page.locator(stack(0, STONE))).toBeVisible();
  await expect(page.locator(stack(1, STONE))).toHaveCount(0);
  await expect(page.locator('.invtransfer').getByRole('status')).not.toContainText('Movendo');
});
