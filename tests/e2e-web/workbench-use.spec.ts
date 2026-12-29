import { expect, test } from '@playwright/test';
import { join, tapCenter } from './helpers.js';
import { B, ITEM } from '@marcocraft/shared';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 768, height: 1024 } });

test('fabrica e coloca uma mesa, cria uma porta e abre pela metade superior', async ({ page }) => {
  page.setDefaultTimeout(8000);
  await join(page, { viewDistance: 3, touch: true });
  await expect(page.locator('#touch-stick')).toBeVisible();
  await page.evaluate(() => {
    const { net } = (window as any).__marcocraft;
    net.sendChat('/gamemode sobrevivencia');
    net.sendChat('/tp -31.5 70 -27.5');
    net.sendChat('/clear');
    net.sendChat('/give E2ETester tabuas_trau 11');
  });
  await page.waitForFunction(id => {
    const { player, ui } = (window as any).__marcocraft;
    return player.gamemode === 0 && player.body.x === -31.5 &&
      ui.inv.every((s: any, i: number) => i ? !s.count : s.id === id && s.count === 11);
  }, B.PLANKS_TRAU);

  async function craft(id: number, output: string) {
    await page.locator(`.recipes [data-item="${id}"]`).tap();
    await page.locator(`.invpanel ${output}[data-item="${id}"]`).tap();
    await expect(page.locator('.invcursor')).toContainText('Movendo');
    await page.locator('.invpanel [data-region="1"][data-index="3"]').tap();
    await expect(page.locator('.hotbar .sel')).toHaveAttribute('data-item', String(id));
    await page.getByRole('button', {name:'Fechar inventário'}).tap();
    await expect(page.locator('#hotbar .sel')).toHaveAttribute('data-item', String(id));
  }

  async function place(id: number) {
    const target = await page.evaluate(() => {
      const { player, world } = (window as any).__marcocraft;
      const seen: string[] = [];
      for (const pitch of [-0.65, -0.8, -0.5]) for (let turn = 0; turn < 16; turn++) {
        player.yaw = turn * Math.PI / 8;
        player.pitch = pitch;
        const hit = player.rayHit();
        if (!hit) continue;
        const { x, y, z } = hit;
        if (hit.ny === 1 && y === 69 && !world.getBlock(x, y + 1, z) && !world.getBlock(x, y + 2, z)) return { x, y: y + 1, z };
        seen.push(`${world.getBlock(x, y, z)}@${x},${y},${z}`);
      }
      const { x, y, z } = player.body;
      throw Error(`Nenhum espaço livre para construir em volta de ${x},${y},${z}: ${[...new Set(seen)].join(' ')}`);
    });
    await tapCenter(page);
    await page.waitForFunction(({x, y, z, id}) => (window as any).__marcocraft.world.getBlock(x, y, z) === id, { ...target, id });
    await expect(page.locator('#hotbar .sel')).not.toHaveAttribute('data-item', /.+/);
    return target;
  }

  await page.getByRole('button', {name:'Inventário'}).tap();
  await craft(B.WORKBENCH, '[data-region="5"]');
  await place(B.WORKBENCH);
  await tapCenter(page);
  await page.getByRole('tab', { name: 'Acabamentos de blocos' }).tap();
  await page.getByLabel('Buscar acabamentos').fill('parquete trau');
  const finish = page.locator('.creative-items .slot').first();
  const finishId = await finish.getAttribute('data-item');
  await finish.tap();
  await page.locator('.finish-output').tap();
  await expect(page.locator(`.invpanel [data-region="0"][data-item="${finishId}"]`)).toBeVisible();
  await page.getByRole('tab', { name: 'Fabricação' }).tap();
  await craft(ITEM.PORTA, '[data-region="3"][data-index="9"]');
  const door = await place(B.DOOR_C_B);
  await page.evaluate(({x, z}) => {
    const { player } = (window as any).__marcocraft;
    // A folha fechada fica junto à face Norte do bloco; de lado, a mira no centro passaria por ela.
    player.yaw = Math.atan2(player.body.x - x - .5, player.body.z - z - .1);
    player.pitch = 0;
  }, door);
  await tapCenter(page);
  await expect.poll(() => page.evaluate(({x, y, z}) => {
    const {world} = (window as any).__marcocraft;
    return [world.getBlock(x,y,z), world.getBlock(x,y+1,z)];
  }, door)).toEqual([B.DOOR_O_B, B.DOOR_O_T]);
});
