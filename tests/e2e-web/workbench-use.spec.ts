import { expect, test } from '@playwright/test';
import { B, ITEM } from '@blocaria/shared';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 768, height: 1024 } });

test('fabrica e coloca uma mesa, cria uma porta e abre pela metade superior', async ({ page }) => {
  page.setDefaultTimeout(8000);
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill('localhost:25566');
  await page.getByText('Entrar no jogo').tap();
  const use = page.getByRole('button', { name: 'Usar', exact: true });
  await expect(use).toBeVisible();
  await page.evaluate(() => {
    const { net } = (window as any).__blocaria;
    net.sendChat('/gamemode sobrevivencia');
    net.sendChat('/tp -31.5 70 -27.5');
    net.sendChat('/clear');
    net.sendChat('/give E2ETester tabuas_trau 11');
  });
  await page.waitForFunction(id => {
    const { player, ui } = (window as any).__blocaria;
    return player.gamemode === 0 && player.body.x === -31.5 && ui.inv[0].id === id;
  }, B.PLANKS_TRAU);

  async function craft(id: number, output: string) {
    await page.locator(`.recipes [data-item="${id}"]`).first().tap();
    await page.locator(`.invpanel ${output}[data-item="${id}"]`).tap();
    await page.locator(`.invpanel [data-region="0"][data-item="${id}"]`).tap();
    await expect(page.locator('.invcursor')).toContainText('Movendo');
    await page.locator('.invpanel [data-region="1"][data-index="3"]').tap();
    await expect(page.locator('.invtransfer .sel')).toHaveAttribute('data-item', String(id));
    await page.getByRole('button', {name:'Fechar inventário'}).tap();
    await expect(page.locator('#hotbar .sel')).toHaveAttribute('data-item', String(id));
  }

  async function place(id: number) {
    const target = await page.evaluate(() => {
      const { player, world } = (window as any).__blocaria;
      for (const yaw of [0, Math.PI, Math.PI / 2, -Math.PI / 4, Math.PI / 4]) {
        player.yaw = yaw;
        player.pitch = -0.65;
        const hit = player.rayHit();
        if (!hit || hit.ny !== 1) continue;
        const { x, y, z } = hit;
        if (y === 69 && !world.getBlock(x, y + 1, z) && !world.getBlock(x, y + 2, z)) return { x, y: y + 1, z };
      }
      throw Error('Nenhum espaço livre para construir');
    });
    await use.tap();
    await page.waitForFunction(({x, y, z, id}) => (window as any).__blocaria.world.getBlock(x, y, z) === id, { ...target, id });
    await expect(page.locator('#hotbar .sel')).not.toHaveAttribute('data-item', /.+/);
    return target;
  }

  await page.getByRole('button', {name:'Mochila'}).tap();
  await craft(B.WORKBENCH, '[data-region="5"]');
  await place(B.WORKBENCH);
  await use.tap();
  await page.getByText('Acabamentos de blocos').tap();
  await page.getByLabel('Buscar itens').fill('parquete trau');
  const finish = page.locator('.creative-items .slot').first();
  const finishId = await finish.getAttribute('data-item');
  await finish.tap();
  await page.locator('.workshop button.px').tap();
  await expect(page.locator(`.invpanel [data-region="0"][data-item="${finishId}"]`)).toBeVisible();
  await page.getByText('Acabamentos de blocos').tap();
  await craft(ITEM.PORTA, '[data-region="3"][data-index="9"]');
  const door = await place(B.DOOR_C_B);
  await page.evaluate(({x, z}) => {
    const { player } = (window as any).__blocaria;
    player.yaw = Math.atan2(player.body.x - x - .5, player.body.z - z - .5);
    player.pitch = 0;
  }, door);
  await use.tap();
  await expect.poll(() => page.evaluate(({x, y, z}) => {
    const {world} = (window as any).__blocaria;
    return [world.getBlock(x,y,z), world.getBlock(x,y+1,z)];
  }, door)).toEqual([B.DOOR_O_B, B.DOOR_O_T]);
});
