import { expect, test } from '@playwright/test';
import { join } from './helpers.js';
import { B, ITEM, CATALOG_BLOCKS } from '@blocaria/shared';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

test('navega por categorias, equipa uma arma e coloca um bloco de ID alto por toque', async ({page}) => {
  page.setDefaultTimeout(10000);
  await join(page, { viewDistance: 3, touch: true });
  await expect(page.locator('#touch-stick')).toBeVisible();
  await page.evaluate(() => {
    const {net} = (window as any).__blocaria;
    net.sendChat('/gamemode criativo');
    net.sendChat('/tp 11.5 73 -52.5');
  });
  await page.waitForFunction(() => {
    const {world,player} = (window as any).__blocaria;
    return player.body.x === 11.5 && player.gamemode === 1 && world.getBlock(11,72,-53);
  });
  await page.getByRole('button',{name:'Mochila'}).tap();
  const grid = page.locator('.creative-items');
  const tab = (name: string) => page.getByRole('tab', { name, exact: true }).tap();
  // São centenas de blocos, mas só as linhas à vista existem na página.
  await expect.poll(() => grid.locator('.slot').count()).toBeGreaterThan(20);
  expect(await grid.locator('.slot').count()).toBeLessThan(150);
  const first = await grid.locator('.slot').first().getAttribute('data-item');
  await grid.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(grid.locator('.slot').first()).not.toHaveAttribute('data-item',first!);
  await tab('Equipamento');
  await expect(grid.locator(`[data-item="${ITEM.PROPULSOR_CENTELHAS}"]`)).toHaveCount(1);
  await grid.locator(`[data-item="${ITEM.PROPULSOR_CENTELHAS}"]`).tap();
  await expect(page.locator('#hotbar .sel')).toHaveAttribute('data-item', String(ITEM.PROPULSOR_CENTELHAS));
  await page.getByRole('searchbox', { name: 'Buscar itens' }).fill('circuitos');
  await expect(grid.locator('.slot')).toHaveCount(3);
  await expect(grid.locator(`[data-item="${B.SWITCH}"]`)).toHaveCount(1);
  const target = CATALOG_BLOCKS.find(b => b.group === 'light' && b.variant === 'farol')!;
  await page.getByRole('searchbox', { name: 'Buscar itens' }).fill('farol marfim');
  await expect(grid.locator('.slot')).toHaveCount(1);
  await grid.locator(`[data-item="${target.id}"]`).tap();
  await expect(page.locator('#hotbar .sel')).toHaveAttribute('data-item', String(target.id));
  await page.screenshot({path:test.info().outputPath('catalogo.png')});
  await page.getByRole('button',{name:'Fechar inventário'}).tap();
  const at = await page.evaluate(() => {
    const {player,world} = (window as any).__blocaria;
    for (const pitch of [-.7, -.9, -1.05, -.5]) for (let i = 0; i < 16; i++) {
      player.yaw = i * Math.PI / 8;
      player.pitch = pitch;
      const hit = player.rayHit();
      if (hit?.ny === 1 && hit.z !== -53 && Math.hypot(hit.x + .5 - player.body.x, hit.z + .5 - player.body.z) > 1 && !world.getBlock(hit.x,hit.y+1,hit.z)) {
        return {x:hit.x,y:hit.y+1,z:hit.z};
      }
    }
    throw Error('Sem piso');
  });
  await page.getByRole('button',{name:'Usar', exact:true}).tap();
  await page.waitForFunction(({x,y,z,id}) => (window as any).__blocaria.world.getBlock(x,y,z) === id, {...at,id:target.id});
  await page.waitForFunction(() => (window as any).__blocaria.meshIdle);
  await page.screenshot({path:test.info().outputPath('farol.png')});
});
