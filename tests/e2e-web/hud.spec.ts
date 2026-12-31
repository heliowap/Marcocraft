import { expect, test, type Page } from '@playwright/test';
import { closeMenus, join } from './helpers.js';

/** Congela o estado do jogador na página, para o HUD mostrar valores escolhidos. */
async function setState(page: Page, player: Record<string, number>): Promise<void> {
  await page.evaluate(state => {
    const { net, player: self } = (window as any).__marcocraft;
    const empty = { id: 0, count: 0 };
    const inv = Array.from({ length: 36 }, () => empty as { id: number; count: number; durability?: number });
    inv[27] = { id: 1214, count: 1, durability: 100 };
    inv[28] = { id: 1402, count: 12 };
    const giveInventory = net.ev.onInventory;
    net.ev.onPlayerState = () => {};
    net.ev.onInventory = () => {};
    net.ev.onXp = () => {};
    Object.assign(self, { gamemode: 0, health: 20, hunger: 20, saturation: 5, level: 0, xp: 0, oxygen: 20 }, state);
    giveInventory(inv, [{ id: 1310, count: 1 }, empty, empty, empty], { id: 1600, count: 3 }, empty, [empty, empty, empty, empty], empty, 0);
  }, player);
}

/** Retângulo em px de GUI, com x a partir do centro da tela e y a partir da base. */
async function gui(page: Page, selector: string): Promise<[x: number, y: number, w: number, h: number]> {
  return page.locator(selector).first().evaluate(el => {
    const g = parseFloat(document.documentElement.style.getPropertyValue('--g'));
    const r = el.getBoundingClientRect();
    const round = (v: number) => Math.round(v / g * 10) / 10;
    return [round(r.x - innerWidth / 2), round(innerHeight - r.y), round(r.width), round(r.height)];
  });
}

const fillsOf = (page: Page, row: string) =>
  page.locator(`${row} .ic`).evaluateAll(icons => icons.map(i => (i as HTMLElement).dataset.fill![0]).join(''));

test.describe('HUD no desktop', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('posições em px de GUI e ícones acesos', async ({ page }) => {
    await join(page, { viewDistance: 2 });
    await setState(page, { health: 13, hunger: 15, level: 16, xp: 21, oxygen: 12 });
    await expect(page.locator('#hearts .ic').nth(6)).toHaveAttribute('data-fill', 'half');

    expect(await gui(page, '#hotbar')).toEqual([-91, 22, 182, 22]);
    expect(await gui(page, '#hotbar .slot img')).toEqual([-88, 19, 16, 16]);
    expect(await gui(page, '#offhand')).toEqual([-120, 22, 22, 22]);
    expect(await gui(page, '#xpbar')).toEqual([-91, 29, 182, 5]);
    expect(await gui(page, '#hearts .ic')).toEqual([-91, 39, 9, 9]);
    expect(await gui(page, '#foods .ic')).toEqual([82, 39, 9, 9]);
    expect(await gui(page, '#armorbar .ic')).toEqual([-91, 49, 9, 9]);
    expect(await gui(page, '#oxy .ic')).toEqual([82, 49, 9, 9]);
    expect(await gui(page, '#hotbar .dur')).toEqual([-86, 6, 13, 2]);
    // O nível 16 pede 42 pontos: 21 é metade da barra.
    expect((await gui(page, '#xpfill'))[2]).toBe(91);

    expect(await fillsOf(page, '#hearts')).toBe('ffffffheee');
    expect(await fillsOf(page, '#foods')).toBe('fffffffhee');
    expect(await fillsOf(page, '#armorbar')).toBe('feeeeeeeee');
    expect(await fillsOf(page, '#oxy')).toMatch(/^ffffff(h|e)eee$/);

    const crosshair = await page.locator('#crosshair .cross').boundingBox();
    expect(Math.abs(crosshair!.x + crosshair!.width / 2 - 683)).toBeLessThanOrEqual(1);
    await expect(page.locator('#crosshair')).toHaveCSS('mix-blend-mode', 'difference');

    // Só a troca de item mostra o nome e recomeça a carga.
    await page.keyboard.press('2');
    await expect(page.locator('#itemname')).toHaveText('Pão');
    await expect(page.locator('#itemname')).toHaveCSS('opacity', '0', { timeout: 5000 });
    await page.evaluate(() => (window as any).__marcocraft.ui.hud.refreshItems());
    await expect(page.locator('#itemname')).toHaveCSS('opacity', '0');

    // O Malho leva 19 ticks para carregar: o indicador aparece sob a mira e some.
    await page.evaluate(() => {
      const { ui } = (window as any).__marcocraft;
      const inv = [...ui.inv];
      inv[29] = { id: 1225, count: 1 };
      ui.containers.confirmItems({ inv, armor: ui.armor, offhand: ui.offhand, cursor: ui.cursor, craftGrid: ui.craftGrid });
    });
    // A carga dura menos de 1 s: um observador registra a aparição mesmo com poucos quadros.
    await page.evaluate(() => {
      const bar = document.querySelector<HTMLElement>('#crosshair .charge')!;
      new MutationObserver(() => { if (!bar.hidden) bar.dataset.seen = ''; }).observe(bar, { attributeFilter: ['hidden'] });
    });
    await page.keyboard.press('3');
    await expect(page.locator('#crosshair .charge')).toHaveAttribute('data-seen', '');
    await expect(page.locator('#crosshair .charge')).toBeHidden();

    await page.evaluate(() => { (window as any).__marcocraft.player.gamemode = 1; });
    await expect(page.locator('#stats')).toBeHidden();
    await expect(page.locator('#hotbar')).toBeVisible();
    await expect(page.locator('#hotbar .cnt').first()).toBeHidden();

    await page.keyboard.press('F1');
    for (const id of ['#hotbar', '#crosshair', '#compass', '#chatlog']) await expect(page.locator(id)).toBeHidden();
    await page.keyboard.press('F1');
    await expect(page.locator('#hotbar')).toBeVisible();
  });

  test('chat: geometria, histórico, rolagem, Tab e barra', async ({ page }) => {
    await join(page, { viewDistance: 2 });
    await page.evaluate(() => {
      const { net } = (window as any).__marcocraft;
      for (let i = 0; i < 130; i++) net.ev.onChat(`linha ${i}`);
    });
    await expect(page.locator('#chatlog > div')).toHaveCount(100);
    const [x, , width] = await gui(page, '#chatlog');
    expect([Math.round(x), width]).toEqual([Math.round(-683 / 3), 328]);
    expect((await gui(page, '#chatlog'))[3]).toBe(90);

    await page.keyboard.press('/');
    const input = page.locator('#chatinput');
    await expect(input).toHaveValue('/');
    expect((await gui(page, '#chatlog'))[3]).toBe(180);
    const top = () => page.locator('#chatlog').evaluate(el => el.scrollTop);
    const bottom = await top();
    await page.keyboard.press('PageUp');
    expect(await top()).toBeLessThan(bottom);

    await input.pressSequentially('g');
    await input.press('Tab');
    await expect(input).toHaveValue('/gamemode');
    await input.press('Tab');
    await expect(input).toHaveValue('/give');
    await expect(page.locator('#chatsuggest .on')).toHaveText('/give');
    await input.fill('/seed');
    await input.press('Enter');
    await expect(input).toBeHidden();

    await page.keyboard.press('t');
    await expect(input).toHaveValue('');
    await input.press('ArrowUp');
    await expect(input).toHaveValue('/seed');
    await input.press('ArrowDown');
    await expect(input).toHaveValue('');
    await input.press('Escape');
    await expect(input).toBeHidden();
  });

  test('aviso passageiro do servidor vai acima da barra rápida e não ao chat', async ({ page }) => {
    // O teste do portal pode deixar o jogador padrão salvo dentro do portal.
    await join(page, { name: 'E2EHudNotice', viewDistance: 2 });
    await page.evaluate(() => (window as any).__marcocraft.net.sendChat('/montar 999999'));
    await expect(page.locator('#actionbar')).toContainText('Aproxime-se');
    await expect(page.locator('#chatlog')).not.toContainText('Aproxime-se');
  });

  test('a vinheta acompanha a luz onde o jogador está', async ({ page }) => {
    await join(page, { viewDistance: 2 });
    const light = (value: number) => page.evaluate(v => { (window as any).__marcocraft.world.brightness = () => v; }, value);
    await light(0.2);
    await expect(page.locator('#vign')).toHaveCSS('opacity', '0.8');
    await light(1.1);
    await expect(page.locator('#vign')).toHaveCSS('opacity', '0');
    await light(0.2);
    await expect(page.locator('#vign')).toHaveCSS('opacity', '0.8');
    await page.keyboard.press('Escape');
    for (const name of ['Opções...', 'Acessibilidade...', 'Vinheta: Ligado']) await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('button', { name: 'Vinheta: Desligado' })).toBeVisible();
    await closeMenus(page);
    await expect(page.locator('#vign')).toHaveCSS('opacity', '0');
  });

  test('preferências do chat mudam tamanho, fundo e visibilidade', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('marcocraft.settings',
      JSON.stringify({ chatVisible: false, chatWidth: 160, chatHeightFocused: 45, chatBackground: 0.2, chatScale: 0.5 })));
    await join(page, { viewDistance: 2 });
    await page.evaluate(() => {
      const { ev } = (window as any).__marcocraft.net;
      for (let i = 0; i < 20; i++) ev.onChat(`linha ${i}`);
    });
    const log = page.locator('#chatlog');
    await expect(log).toBeHidden();
    await page.keyboard.press('t');
    await expect(log).toBeVisible();
    // 160 + 8 de margem e 45 de altura, à metade do tamanho.
    expect((await gui(page, '#chatlog')).slice(2)).toEqual([84, 22.5]);
    await expect(log.locator('> div').last()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.2)');
  });

  test('Tab segurado mostra os jogadores com barras de ping', async ({ page }) => {
    await join(page, { viewDistance: 2 });
    await page.evaluate(() => {
      const { ev } = (window as any).__marcocraft.net;
      ev.onPlayerList([{ id: 1001, name: 'Bia', gamemode: 2, ping: 420, op: false }, { id: 1002, name: 'Ana', gamemode: 0, ping: 40, op: true }]);
      ev.onPlayerList = () => {};
    });
    await page.keyboard.down('Tab');
    const rows = page.locator('#playerlist > div');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('Ana');
    await expect(rows.first().locator('.ping')).toHaveAttribute('data-bars', '5');
    await expect(rows.last().locator('.ping')).toHaveAttribute('data-bars', '3');
    await expect(page.locator('#compass')).toBeHidden();
    await page.keyboard.up('Tab');
    await expect(page.locator('#playerlist')).toBeHidden();
  });
});

test.describe('HUD no toque', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test('a barra e o status cabem inteiros na tela', async ({ page }) => {
    await join(page, { viewDistance: 2, touch: true });
    await setState(page, { oxygen: 12 });
    for (const id of ['#hotbar', '#offhand', '#hearts', '#foods', '#armorbar', '#oxy', '#xpbar']) {
      await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
    }
  });
});
