import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test';
import { B, ITEM } from '@marcocraft/shared';
import { carried, cell, confirmed, cursor, enterWith, openBlock, own, placeNear } from './window-helpers.js';

const PEDRA = B.STONE, VIDRO = B.GLASS;

const middle = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
type Point = { x: number; y: number };
const touch = (cdp: CDPSession, type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: Point[]) =>
  cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
async function openBag(page: Page) {
  await page.getByRole('button', { name: 'Inventário' }).tap();
  await expect(page.locator('.invpanel')).toBeVisible();
}

/** Alvos de pelo menos 44 px, inteiros dentro da tela. */
async function reachable(page: Page, selector: string) {
  const size = page.viewportSize()!;
  const boxes = await page.locator(selector).evaluateAll(els => els.map(el => {
    const { left, top, right, bottom } = el.getBoundingClientRect();
    return { name: el.getAttribute('aria-label'), left, top, right, bottom };
  }).filter(b => b.right > b.left));
  expect(boxes.length).toBeGreaterThan(0);
  expect(boxes.filter(b => b.right - b.left < 43.9 || b.bottom - b.top < 43.9 ||
    b.left < -0.5 || b.top < -0.5 || b.right > size.width + 0.5 || b.bottom > size.height + 0.5)).toEqual([]);
}

for (const [name, width, height] of [['deitado', 844, 390], ['em pé', 390, 844]] as const) test.describe(name, () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width, height } });

  test('Inventário: alvos grandes, arrastar distribui e toque duplo junta', async ({ page }) => {
    await enterWith(page, [[0, PEDRA, 9]], { touch: true });
    await openBag(page);
    await expect(page.locator('.book')).toBeVisible();
    await reachable(page, '.bag .cell, .craft .cell, .win-close, .book-tab, .book-filter');
    await own(page, 0).tap();
    expect(await cursor(page)).toEqual([PEDRA, 9]);
    const cdp = await page.context().newCDPSession(page);
    await touch(cdp, 'touchStart', await middle(own(page, 9)));
    await touch(cdp, 'touchMove', await middle(own(page, 10)));
    await touch(cdp, 'touchMove', await middle(own(page, 11)));
    await expect(own(page, 10).locator('.cnt')).toHaveText('3');
    await touch(cdp, 'touchEnd');
    expect(await carried(page)).toEqual([[9, PEDRA, 3], [10, PEDRA, 3], [11, PEDRA, 3]]);
    const at = await middle(own(page, 10));
    const tap = (timestamp: number) => Promise.all([
      cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at], timestamp }),
      cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: timestamp + 0.04 }),
    ]);
    // Os dois toques ocorreram com 100 ms de intervalo, mas a entrega do segundo atrasou.
    const start = Date.now() / 1000 - 0.15;
    await tap(start);
    await page.waitForTimeout(350);
    await tap(start + 0.1);
    expect(await cursor(page)).toEqual([PEDRA, 9]);
    await own(page, 28).tap();
    await expect(cell(page, 1, 1)).toHaveClass(/\bsel\b/);
    await page.getByRole('button', { name: 'Livro de receitas', exact: true }).tap();
    await expect(page.locator('.doll')).toBeVisible();
    await reachable(page, '.armor .cell, .offhand .cell');
    await confirmed(page);
  });

  test('toque longo abre a barra de dividir e tocar fora solta a pilha', async ({ page }) => {
    await enterWith(page, [[4, PEDRA, 20]], { touch: true });
    await openBag(page);
    const cdp = await page.context().newCDPSession(page);
    const from = await middle(own(page, 4));
    await touch(cdp, 'touchStart', from);
    const bar = page.locator('.split');
    await expect(bar).toHaveText('10 de 20');
    await touch(cdp, 'touchMove', { x: from.x - 35, y: from.y });
    await expect(bar).toHaveText('5 de 20');
    await touch(cdp, 'touchEnd');
    await expect(bar).toHaveCount(0);
    expect(await cursor(page)).toEqual([PEDRA, 5]);
    await expect(page.locator('.invcursor')).toContainText('Movendo 5');
    // Deitado há margem ao lado do painel; em pé, o botão faz o mesmo que tocar fora.
    if (width > height) await page.touchscreen.tap(6, height / 2);
    else await page.getByRole('button', { name: 'Soltar no Mundo' }).tap();
    expect(await cursor(page)).toBeNull();
    expect(await carried(page)).toEqual([[4, PEDRA, 15]]);
    await expect(page.locator('.invpanel')).toBeVisible();
    await confirmed(page);
  });

  test('catálogo: abas, detalhes embaixo e um toque equipa', async ({ page }) => {
    await enterWith(page, [], { touch: true, creative: true });
    await openBag(page);
    await reachable(page, '.win-tab, .bag .cell, .g-field');
    const cut = await page.locator('.creative-items').evaluate(el => {
      const row = parseFloat(getComputedStyle(el).getPropertyValue('--row')), rows = el.getBoundingClientRect().height / row;
      return Math.abs(rows - Math.round(rows)) * row;
    });
    expect(cut, 'pedaço de linha cortado no fim da lista').toBeLessThan(1);
    await page.getByRole('tab', { name: 'Equipamento', exact: true }).tap();
    await page.locator(`.creative-items [data-item="${ITEM.PROPULSOR_CENTELHAS}"]`).tap();
    await expect(page.locator('#hotbar .sel')).toHaveAttribute('data-item', String(ITEM.PROPULSOR_CENTELHAS));
    await expect(page.locator('.invdetails')).toContainText('Dano do disparo');
    await expect(page.locator('.invdetails')).not.toContainText(': ·');
    await page.getByRole('tab', { name: 'Inventário', exact: true }).tap();
    await reachable(page, '.cell');
  });

  test('com item no Cursor, um toque demorado também coloca', async ({ page }) => {
    await enterWith(page, [[0, PEDRA, 5]], { touch: true });
    await openBag(page);
    await own(page, 0).tap();
    const { x, y, width, height } = (await own(page, 5).boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    await touch(cdp, 'touchStart', { x: x + width / 2, y: y + height / 2 });
    await page.waitForTimeout(700);
    await touch(cdp, 'touchEnd');
    await expect.poll(() => carried(page)).toEqual([[5, PEDRA, 5]]);
  });

  test('a Janela cobre a Barra rápida da partida', async ({ page }) => {
    await enterWith(page, [], { touch: true });
    await openBag(page);
    const covered = await page.locator('#hotbar .slot.sel').evaluate(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return !!document.elementFromPoint(x + width / 2, y + height / 2)?.closest('.invscreen');
    });
    expect(covered).toBe(true);
  });

  test('baú duplo: todos os slots alcançáveis e a Barra rápida à vista', async ({ page }) => {
    await enterWith(page, [], { touch: true, creative: true });
    const at = await placeNear(page, B.CHEST, 2, 0);
    await placeNear(page, B.CHEST, 2, 1);
    await openBlock(page, at);
    await reachable(page, '.bag .cell');
    await cell(page, 3, 53).scrollIntoViewIfNeeded();
    await expect(cell(page, 3, 53)).toBeInViewport({ ratio: 0.9 });
  });
});

test.describe('partida', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('segurar um slot da Barra rápida solta a pilha', async ({ page }) => {
    await enterWith(page, [[28, VIDRO, 5]], { touch: true });
    const cdp = await page.context().newCDPSession(page);
    await touch(cdp, 'touchStart', await middle(page.locator('#hotbar .slot').nth(1)));
    await expect.poll(() => carried(page)).toEqual([]);
    await touch(cdp, 'touchEnd');
  });
});
