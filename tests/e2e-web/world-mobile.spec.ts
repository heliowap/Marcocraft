import { expect, test, type Page } from '@playwright/test';
import { look, openMenu, summonAndMount, tapCenter } from './helpers.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

async function enter(page: Page, name: string) {
  await openMenu(page, { name, viewDistance: 3 });
  await page.locator('select').selectOption('aurora');
  await expect(page.locator('summary')).toContainText('Pokédex');
  await page.getByText('Entrar no jogo').tap();
  await expect(page.locator('#touch-stick')).toBeVisible();
  await page.waitForFunction(() => (window as any).__blocaria.renderer.meshes.size > 5);
}

test('captura e solta pelo toque, com pesquisa sem acento e leitura dos itens', async ({ page }) => {
  page.setDefaultTimeout(8000);
  const button = (code: string) => page.locator(`[data-code="${code}"]`);
  const chat = async (command: string) => {
    await button('KeyT').tap();
    await page.locator('#chatinput').fill(command);
    await page.getByText('Enviar', {exact:true}).tap();
  };
  const held = () => page.evaluate(() => {
    const g = (window as any).__blocaria;
    return g.ui.inv[27 + g.player.hotbarSlot].id;
  });
  await enter(page, 'E2ETester');
  await chat('/gamemode criativo');
  await page.waitForFunction(() => (window as any).__blocaria.player.gamemode === 1);
  await button('KeyE').tap();
  await page.getByPlaceholder('Buscar...').fill('pokebola');
  const ball = page.locator('.creative-items .slot');
  await expect(ball).toHaveCount(1);
  await ball.tap();
  await expect(page.locator('.invdetails')).toContainText('Pokébola');
  await expect.poll(held).toBe(1600);
  await page.getByRole('button', { name: 'Fechar inventário' }).tap();
  // Local aberto da seed 1337. Redefinir a mira herdada dos testes anteriores.
  await chat('/tp -31.5 70 -27.5');
  await page.waitForFunction(() => {
    const g = (window as any).__blocaria;
    return Math.abs(g.player.body.y - 70) < .1 && g.world.getBlock(-31,69,-28) !== 0;
  });
  await look(page, -Math.PI / 2);
  await chat('/summon pikachu');
  await page.waitForFunction(() => {
    const g = (window as any).__blocaria;
    return [...g.entities.values()].some(v => v.kind === 1 && v.group.position.distanceTo(g.player.body) < 5);
  });
  // A mira é a caixa da criatura: acompanhe o Pikachu, que é baixo e anda.
  await page.evaluate(() => {
    const { player, entities } = (window as any).__blocaria;
    const aim = () => {
      const v = Array.from<any>(entities.values()).find(v => v.kind === 1 && v.group.position.distanceTo(player.body) < 5);
      if (!v) return;
      const at = v.group.position, dx = at.x - player.body.x, dz = at.z - player.body.z;
      player.yaw = Math.atan2(-dx, -dz);
      player.pitch = Math.atan2(at.y + (v.box.maxY - v.box.minY) / 2 - player.eyeY, Math.hypot(dx, dz));
      requestAnimationFrame(aim);
    };
    aim();
  });
  // Com a esfera vazia na mão e a criatura na mira, o botão contextual oferece a captura.
  await expect(async () => {
    // O Alcance de criatura é curto: se o Pikachu se afastou, volte para perto dele.
    const far = await page.evaluate(() => {
      const { player, entities } = (window as any).__blocaria;
      const v = Array.from<any>(entities.values()).find(v => v.kind === 1);
      const at = v.group.position;
      return Math.hypot(at.x - player.body.x, at.z - player.body.z) > 2.5 ? [at.x + 1.5, at.y + .1, at.z] : null;
    });
    if (far) await chat(`/tp ${far.join(' ')}`);
    await expect(button('Context')).toHaveText('Capturar', { timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  await button('Context').tap();
  await expect.poll(held).toBe(1601);
  await expect(button('Context')).toBeHidden();
  await page.screenshot({path:test.info().outputPath('captura.png')});
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{x:395,y:115}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchMove',touchPoints:[{x:395,y:322}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
  await page.waitForFunction(() => (window as any).__blocaria.player.lastHit?.ny === 1);
  await tapCenter(page);
  await expect.poll(held).toBe(1600);
  await page.setViewportSize({width:320,height:640});
  await summonAndMount(page, 'charizard', 'Charizard', true);
  await expect(button('KeyR')).toHaveText('Sair');
  await expect(page.locator('#chatlog')).not.toContainText(/Pirrê|Shift|Espaço/);
  await page.screenshot({path:test.info().outputPath('mobile-320.png')});
  await button('KeyR').tap();
  await expect(button('KeyR')).toHaveText('Montar');
});

test('queda na mochila suspende a partida e reconecta com a mesma identidade', async ({ page }) => {
  await enter(page, 'Retorno');
  await page.locator('[data-code="KeyE"]').tap();
  await expect(page.locator('.invscreen')).toBeVisible();
  await page.evaluate(() => (window as any).__blocaria.net.ws.close());
  await expect(page.getByRole('alert')).toContainText('Conexão perdida');
  await expect(page.locator('#touch-controls')).toBeHidden();
  await expect(page.locator('.invscreen')).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).__blocaria.playing)).toBe(false);
  await page.screenshot({path:test.info().outputPath('offline.png')});
  await page.getByText('Reconectar').tap();
  await expect(page.locator('#touch-stick')).toBeVisible({timeout:10000});
  await expect(page.locator('#playerlist')).toContainText('Retorno');
  await page.locator('[data-code="KeyE"]').tap();
  await expect(page.locator('.invscreen')).toBeVisible();
});

test('tablet recupera os ingredientes depois da queda e fabrica duas Pokébolas', async ({ page }) => {
  await page.setViewportSize({width: 768, height: 1024});
  await enter(page, 'E2ETester');
  const totals = () => page.evaluate(() => {
    const { inv } = (window as any).__blocaria.ui;
    return [4, 20, 1107, 1600].map(id => inv.reduce((sum: number, item: any) =>
      sum + (item.id === id ? item.count : 0), 0));
  });
  const before = await totals();
  await page.evaluate(() => {
    const { net } = (window as any).__blocaria;
    net.sendChat('/gamemode sobrevivencia');
    for (const item of ['areia', 'pedregulho', 'graveto']) net.sendChat('/give E2ETester ' + item + ' 1');
  });
  const ready = before.map((count, i) => count + Number(i < 3));
  await expect.poll(totals).toEqual(ready);
  const recipe = async () => {
    await page.locator('[data-code="KeyE"]').tap();
    await page.locator('.recipes .slot[aria-label="Pokébola"]').tap();
    await page.waitForFunction(() => (window as any).__blocaria.ui.craftResult.id === 1600);
    await expect.poll(totals).toEqual(before);
  };
  await recipe();
  await page.evaluate(() => (window as any).__blocaria.net.ws.close());
  await page.getByText('Reconectar').tap();
  await expect(page.locator('#touch-stick')).toBeVisible({timeout: 10000});
  await expect.poll(totals).toEqual(ready);
  await recipe();
  await page.screenshot({path: test.info().outputPath('receita.png')});
  await page.locator('.invpanel [data-region="5"]').tap();
  await expect(page.locator('.invcursor')).toContainText('Movendo 2');
  await page.locator('.invpanel [data-region="0"]:not([data-item])').first().tap();
  await expect.poll(totals).toEqual(before.map((count, i) => count + (i === 3 ? 2 : 0)));
});
