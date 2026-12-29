import { expect, test, type Page } from '@playwright/test';
import { B, ITEM } from '@blocaria/shared';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

async function prepare(page: Page, items: number[]) {
  page.setDefaultTimeout(8000);
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill('localhost:25566');
  await page.getByText('Entrar no jogo').tap();
  await expect(page.locator('#touch-stick')).toBeVisible();
  await page.evaluate(ids => {
    const {net} = (window as any).__blocaria;
    net.sendChat('/tp 11.5 73 -52.5');
    net.sendChat('/gamemode sobrevivencia');
    net.sendChat('/clear');
    for (const id of ids) net.sendChat('/give E2ETester ' + id + ' 1');
  }, items);
  await page.waitForFunction(ids => {
    const {player, ui, world} = (window as any).__blocaria;
    return player.body.x === 11.5 && player.gamemode === 0 && world.getBlock(11,72,-53) &&
      ids.every((id, i) => ui.inv[i].id === id);
  }, items);
  await page.getByRole('button', {name: 'Mochila'}).tap();
  for (const [i,id] of items.entries()) {
    await page.locator(`.invpanel [data-region="0"][data-item="${id}"]`).tap();
    await expect(page.locator('.invcursor')).toContainText('Movendo');
    const slot = page.locator(`.invtransfer [data-index="${i}"]`);
    await slot.tap();
    await expect(slot).toHaveAttribute('data-item', String(id));
  }
  await page.getByRole('button', {name: 'Fechar inventário'}).tap();
  await page.locator('#hotbar [data-index="0"]').tap();
  await expect(page.locator('#hotbar .sel')).toHaveAttribute('data-item', String(items[0]));
  return page.getByRole('button', {name:'Usar', exact:true});
}

async function aim(page: Page) {
  return page.evaluate(ids => {
    const {player,world} = (window as any).__blocaria;
    for (const pitch of [-.7, -.9, -1.05]) for (let i = 0; i < 16; i++) {
      player.yaw = i * Math.PI / 8;
      player.pitch = pitch;
      const hit = player.rayHit();
      if (hit?.ny !== 1 || hit.z === -53) continue;
      const {x,y,z} = hit;
      if (ids.includes(world.getBlock(x,y,z)) && !world.getBlock(x,y+1,z)) return {x,y,z};
    }
    throw Error('Faltou terreno cultivável');
  }, [B.GRASS, B.DIRT, B.SNOWY_GRASS]);
}

test('usa enxada, troca para as sementes e planta por toque', async ({page}) => {
  const use = await prepare(page, [ITEM.ENX_PED, ITEM.SEMENTES]);
  const target = await aim(page);
  await use.tap();
  await page.waitForFunction(({x,y,z,ids}) => ids.includes((window as any).__blocaria.world.getBlock(x,y,z)),
    {...target, ids:[B.FARMLAND, B.FARMLAND_WET]});
  await page.locator('#hotbar [data-index="1"]').tap();
  await use.tap();
  await page.waitForFunction(({x,y,z,id}) => (window as any).__blocaria.world.getBlock(x,y+1,z) === id, {...target,id:B.TRIGO_0});
  await expect(page.locator('#hotbar .sel')).not.toHaveAttribute('data-item', /.+/);
});

test('balde não despeja no ar e recolhe a água colocada por toque', async ({page}) => {
  const use = await prepare(page, [ITEM.BALDE_AGUA]);
  const selected = page.locator('#hotbar .sel');
  await page.evaluate(() => { (window as any).__blocaria.player.pitch = 1.5; });
  await use.tap();
  await page.waitForFunction(() => !(window as any).__blocaria.input.rightClicked);
  await expect(selected).toHaveAttribute('data-item', String(ITEM.BALDE_AGUA));
  const target = await aim(page);
  await use.tap();
  await expect(selected).toHaveAttribute('data-item', String(ITEM.BALDE));
  await page.evaluate(({x,y,z}) => {
    const {player} = (window as any).__blocaria;
    const dx = x + .5 - player.body.x, dz = z + .5 - player.body.z;
    player.yaw = Math.atan2(-dx, -dz);
    player.pitch = Math.atan2(y + 1.5 - player.eyeY, Math.hypot(dx, dz));
  }, target);
  await use.tap();
  await expect(selected).toHaveAttribute('data-item', String(ITEM.BALDE_AGUA));
  await page.screenshot({path:test.info().outputPath('balde.png')});
});
