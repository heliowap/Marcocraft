import { expect, test, type Page } from '@playwright/test';
import { B, ITEM } from '@marcocraft/shared';
import { chat } from './helpers.js';
import { breakAt, cursor, enterWith, openBlock, own, placeNear, setItems, type Setup } from './window-helpers.js';

/** Nome mais longo do catálogo («Bloco estratificado · Calcário de Concha») e descrição mais longa. */
const LONGEST: Setup = [[27, 195, 12], [28, ITEM.PROPULSOR_CENTELHAS, 1]];

/** Posição e tamanho de tudo na Janela, menos o rodapé, que é quem descreve o item. */
const layout = (page: Page) => page.evaluate(() => Object.fromEntries(
  [...document.querySelectorAll<HTMLElement>('.invpanel, .invpanel [data-region], .invpanel button, .invpanel .doll, .invpanel .g-field, .invpanel .win-foot')]
    .filter(el => !el.matches('.win-drop') && el.getClientRects().length)
    .map((el, i) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const name = el.dataset.region ? `${el.dataset.region}:${el.dataset.index}` : `${i} ${el.className}`;
      return [name, [left, top, width, height].map(Math.round).join(' ')];
    })));

/** Pega cada item longo e confere que nada saiu do lugar e que o rodapé cabe. */
async function holdsStill(page: Page, name: string) {
  const { width, height } = page.viewportSize()!;
  await expect(page.locator('.invpanel')).toBeVisible();
  // O catálogo e os Acabamentos desenham as linhas depois de medir a área.
  const list = page.locator('.invpanel .creative-items');
  if (await list.count()) await expect(list.locator('[data-region]').first()).toBeVisible();
  for (const [slot, id, count] of LONGEST) {
    const before = await layout(page);
    await own(page, slot).tap();
    expect(await cursor(page), name).toEqual([id, count]);
    await page.screenshot({ path: test.info().outputPath(`${name}-${slot}.png`) });
    expect.soft(await layout(page), name).toEqual(before);
    const outside = await page.evaluate(({ width, height }) => {
      const box = (el: Element) => el.getBoundingClientRect();
      const foot = box(document.querySelector('.win-foot')!);
      const parts = [...document.querySelectorAll('.win-foot > *')].map(el => ({ name: el.className, ...box(el).toJSON() }));
      const lost = parts.filter((p, i) => p.left < foot.left - 1 || p.right > foot.right + 1 || p.top < foot.top - 1 || p.bottom > foot.bottom + 1 ||
        parts.slice(0, i).some(q => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1));
      const cells = [...document.querySelectorAll<HTMLElement>('.invpanel .cell')].filter(el => !el.closest('.creative-items, .storage') && el.getClientRects().length);
      return [...lost.map(p => p.name), ...cells.filter(el => {
        const b = box(el);
        return b.left < 0 || b.top < 0 || b.right > width || b.bottom > height;
      }).map(el => el.getAttribute('aria-label'))];
    }, { width, height });
    expect.soft(outside, `${name}: fora do lugar`).toEqual([]);
    await page.waitForTimeout(350); // dois toques seguidos juntariam os iguais
    await own(page, slot).tap();
    expect(await cursor(page), name).toBeNull();
    await page.waitForTimeout(350);
  }
}

for (const theme of ['classic', 'aurora'] as const) for (const [width, height] of [[844, 390], [390, 844], [360, 640]] as const) {
  test.describe(`${theme} ${width}×${height}`, () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width, height } });

    test('pegar o item de texto mais longo não muda a Janela de lugar', async ({ page }) => {
      test.setTimeout(240_000);
      await page.addInitScript(theme => localStorage.setItem('marcocraft.theme', theme), theme);
      await enterWith(page, LONGEST, { creative: true, touch: true });
      const bag = page.getByRole('button', { name: 'Inventário' });
      const close = page.getByRole('button', { name: 'Fechar inventário' });
      const book = page.getByRole('button', { name: 'Livro de receitas', exact: true });
      /** Mede com o livro como estiver e depois ao contrário. */
      const bothWays = async (name: string) => {
        await expect(page.locator('.invpanel')).toBeVisible();
        for (let i = 0; i < 2; i++) {
          await holdsStill(page, name + (await page.locator('.book').isVisible() ? '-livro' : ''));
          await book.tap();
        }
      };

      await bag.tap();
      await holdsStill(page, 'criativo');
      await page.getByRole('tab', { name: 'Inventário', exact: true }).tap();
      await holdsStill(page, 'criativo-inventario');
      await close.tap();

      for (const [name, id, dz] of [['mesa', B.WORKBENCH, -2], ['fornalha', B.FURNACE, 0], ['bau', B.CHEST, 2]] as const) {
        const at = await placeNear(page, id, 2, dz);
        await setItems(page, LONGEST);
        await openBlock(page, at);
        if (name === 'mesa') {
          await bothWays(name);
          await page.getByRole('tab', { name: 'Acabamentos de blocos' }).tap();
          await expect.poll(() => page.locator('.creative-items').evaluate(el =>
            el.clientHeight / parseFloat(getComputedStyle(el).getPropertyValue('--row'))), 'linhas de Acabamentos à vista').toBeGreaterThan(1.9);
          await holdsStill(page, 'acabamentos');
        } else await holdsStill(page, name);
        await close.tap();
        await breakAt(page, at); // um baú esquecido faria par com os de outros testes
      }

      await chat(page, '/gamemode sobrevivencia');
      await page.waitForFunction(() => (window as any).__marcocraft.player.gamemode === 0);
      await bag.tap();
      await bothWays('inventario');
    });

    test('o livro da mesa mostra só linhas inteiras de receitas', async ({ page }) => {
      await page.addInitScript(theme => localStorage.setItem('marcocraft.theme', theme), theme);
      await enterWith(page, [], { creative: true, touch: true });
      const at = await placeNear(page, B.WORKBENCH);
      await openBlock(page, at);
      const book = page.getByRole('button', { name: 'Livro de receitas', exact: true });
      if (!await page.locator('.book').isVisible()) await book.tap();
      const list = page.locator('.recipes');
      const rows = () => list.evaluate(el => {
        const recipe = el.querySelector('.recipe')!.getBoundingClientRect();
        return { shown: el.clientHeight / recipe.height, target: Math.min(recipe.height, recipe.width) };
      });
      const { shown, target } = await rows();
      await page.screenshot({ path: test.info().outputPath('livro.png') });
      expect(target).toBeGreaterThanOrEqual(43.9);
      expect(Math.abs(shown - Math.round(shown))).toBeLessThan(0.03);
      expect(Math.round(shown)).toBeGreaterThanOrEqual(3);
      const search = page.getByLabel('Buscar receitas');
      await expect(search).toBeVisible();
      expect((await search.boundingBox())!.width).toBeGreaterThanOrEqual(80);
      await list.locator('.recipe').last().scrollIntoViewIfNeeded();
      await expect(list.locator('.recipe').last()).toBeInViewport({ ratio: 0.95 });
      await breakAt(page, at);
    });
  });
}
