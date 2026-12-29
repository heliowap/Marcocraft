import { expect, test, type Page } from '@playwright/test';
import { B, REGION } from '@blocaria/shared';
import { carried, cell, confirmed, cursor, enterWith, openBlock, own, placeNear, setItems } from './window-helpers.js';

const PEDRA = B.STONE;
const press = async (page: Page, ...keys: string[]) => { for (const key of keys) await page.keyboard.press(key); };
const outline = (page: Page) => page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);

test('só com o teclado: abrir, andar pelos slots, mover itens e fechar', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 10], [20, PEDRA, 4]]);
  await press(page, 'e');
  const panel = page.getByRole('dialog', { name: 'Inventário' });
  await expect(panel).toBeFocused();
  expect(await outline(page)).toBe('none');

  await press(page, 'ArrowDown');
  await expect(cell(page, REGION.ARMOR, 0)).toBeFocused();
  expect(await outline(page)).toBe('solid');
  await press(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown');
  await expect(own(page, 0)).toBeFocused();
  await expect(own(page, 0)).toHaveAccessibleName(/^Mochila 1, 10 × /);
  await expect(page.locator('.g-tooltip')).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('foco.png') });

  await press(page, 'Enter');
  expect(await cursor(page)).toEqual([PEDRA, 10]);
  await press(page, 'ArrowRight', 'Space');
  expect(await carried(page)).toEqual([[1, PEDRA, 10], [20, PEDRA, 4]]);
  await expect(own(page, 0)).toHaveAccessibleName('Mochila 1, vazio');

  // Os atalhos agem no slot em foco, mesmo com o mouse parado em outro lugar.
  await press(page, '3');
  expect(await carried(page)).toEqual([[20, PEDRA, 4], [29, PEDRA, 10]]);
  await press(page, '3', 'q');
  expect(await carried(page)).toEqual([[1, PEDRA, 9], [20, PEDRA, 4]]);
  await press(page, 'f');
  expect(await carried(page)).toEqual([[20, PEDRA, 4]]);
  await press(page, 'f', 'Shift+Enter');
  expect(await carried(page)).toEqual([[20, PEDRA, 4], [27, PEDRA, 9]]);
  await confirmed(page);
  await press(page, 'e');
  await expect(panel).toHaveCount(0);
});

test('Tab dá uma parada por região e não sai da Janela', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 1]]);
  await press(page, 'e');
  await expect(page.getByRole('dialog')).toBeFocused();
  const stops: string[] = [];
  for (let i = 0; i < 40; i++) {
    await press(page, 'Tab');
    const name = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return el.closest('.invscreen') ? el.dataset.region ?? el.getAttribute('aria-label')! : 'fora';
    });
    if (name === stops[0]) break;
    stops.push(name);
  }
  expect(stops).not.toContain('fora');
  expect(stops).toContain('Livro de receitas');
  for (const region of [REGION.BACKPACK, REGION.HOTBAR, REGION.ARMOR, REGION.CRAFT, REGION.RESULT, REGION.OFFHAND]) {
    expect(stops.filter(s => s === String(region))).toHaveLength(1);
  }
  // Volta ao slot em que a região foi deixada.
  await own(page, 0).focus();
  await press(page, 'ArrowDown', 'ArrowRight', 'Tab', 'Shift+Tab');
  await expect(own(page, 10)).toBeFocused();
});

test('com o mouse não aparece contorno, e 1–9 seguem o ponteiro', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 10]]);
  await press(page, 'e', 'ArrowDown');
  await own(page, 0).hover();
  await press(page, '2');
  expect(await carried(page)).toEqual([[28, PEDRA, 10]]);
  await own(page, 28).click();
  await own(page, 5).click();
  expect(await carried(page)).toEqual([[5, PEDRA, 10]]);
  expect(await page.locator('.invscreen [data-region]:focus-visible').count()).toBe(0);
  await press(page, 'e');
  await expect(page.locator('.invpanel')).toHaveCount(0);
});

test('catálogo: as setas rolam a lista na mesma coluna e a busca aceita texto', async ({ page }) => {
  await enterWith(page, [], { creative: true });
  await press(page, 'e');
  await expect(page.getByRole('dialog')).toBeFocused();
  await page.locator('.creative-items [data-region]').first().focus();
  const place = () => page.evaluate(() => {
    const { left, top } = document.activeElement!.getBoundingClientRect();
    return { left: Math.round(left), top: Math.round(top), region: (document.activeElement as HTMLElement).dataset.region };
  });
  const start = await place();
  for (let i = 0; i < 7; i++) {
    const before = await page.evaluate(() => (document.activeElement as HTMLElement).dataset.index);
    await press(page, 'ArrowDown');
    await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement).dataset.index)).not.toBe(before);
  }
  expect(await place()).toMatchObject({ left: start.left, region: String(REGION.CATALOG) });
  expect(await page.locator('.creative-items').evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  const id = Number(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.index));
  await press(page, 'Enter');
  expect(await cursor(page)).toEqual([id, 1]);

  await page.getByRole('tab', { name: 'Buscar itens' }).click();
  const search = page.getByRole('searchbox', { name: 'Buscar itens' });
  await expect(search).toBeFocused();
  await page.keyboard.type('fe 12');
  await expect(search).toHaveValue('fe 12');
});

test('trocar de aba mantém o foco, e Shift+Enter guarda no baú', async ({ page }) => {
  await enterWith(page, [], { creative: true });
  await press(page, 'e');
  const tab = page.getByRole('tab', { name: 'Natureza' });
  await tab.focus();
  await press(page, 'Enter');
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await expect(tab).toBeFocused();
  await press(page, 'Escape');
  await expect(page.locator('.invpanel')).toHaveCount(0);

  const at = await placeNear(page, B.CHEST);
  await setItems(page, [[3, PEDRA, 6]]);
  await openBlock(page, at);
  await expect(page.getByRole('dialog', { name: 'Baú' })).toBeFocused();
  await own(page, 3).focus();
  await press(page, 'ArrowUp', 'ArrowDown', 'Shift+Enter');
  await expect(cell(page, REGION.STORAGE, 0)).toHaveAccessibleName(/^Baú 1, 6 × /);
  await confirmed(page);
});

test('E fecha a Janela com o foco no botão do livro de receitas', async ({ page }) => {
  await enterWith(page, []);
  await press(page, 'e');
  const book = page.getByRole('button', { name: 'Livro de receitas', exact: true });
  await book.click();
  await expect(page.locator('.book')).toBeVisible();
  await book.focus(); // abrir o livro refaz a Janela
  await press(page, 'e');
  await expect(page.locator('.invpanel')).toBeHidden();
});

for (const [key, code] of [['Enter', 'Enter'], ['Space', 'Space']]) {
  test(`Inventário atribuído a ${key}: num slot só ativa, e a Janela continua aberta`, async ({ page }) => {
    await page.addInitScript(code => localStorage.setItem('blocaria.binds', JSON.stringify({ inventory: code, jump: 'KeyJ' })), code);
    await enterWith(page, [[0, PEDRA, 10]]);
    await press(page, key);
    const panel = page.getByRole('dialog', { name: 'Inventário' });
    await expect(panel).toBeFocused();
    await own(page, 0).focus();
    await press(page, key);
    expect(await cursor(page)).toEqual([PEDRA, 10]);
    await press(page, 'ArrowRight', key);
    expect(await carried(page)).toEqual([[1, PEDRA, 10]]);
    await page.getByRole('button', { name: 'Livro de receitas', exact: true }).focus();
    await press(page, key);
    await expect(page.locator('.book')).toBeVisible();
    await confirmed(page);
    await expect(panel).toBeVisible();
    await press(page, 'Escape');
    await expect(panel).toHaveCount(0);
  });
}

test('refazer a Janela devolve o foco ao botão, sem contorno para quem usou o mouse', async ({ page }) => {
  await enterWith(page, []);
  await press(page, 'e');
  const book = page.getByRole('button', { name: 'Livro de receitas', exact: true });
  const seen = () => page.evaluate(() => document.activeElement!.matches(':focus-visible'));
  await book.click();
  await expect(book).toBeFocused();
  expect(await seen()).toBe(false);
  await press(page, 'Enter');
  await expect(page.locator('.book')).toHaveCount(0);
  await expect(book).toBeFocused();
  expect(await seen()).toBe(true);

  // A seta de página some no fim: o foco fica na que sobrou.
  await press(page, 'Enter');
  const next = page.getByRole('button', { name: 'Próxima página' });
  await next.focus();
  for (let i = 0; i < 40 && await next.isVisible(); i++) await press(page, 'Enter');
  await expect(page.getByRole('button', { name: 'Página anterior' })).toBeFocused();

  // Em tela estreita o livro cobre a Janela, e quem o fecha é o botão de dentro dele.
  await page.setViewportSize({ width: 640, height: 480 });
  const closer = page.getByRole('button', { name: 'Fechar o livro de receitas' });
  await expect(closer).toBeVisible();
  await expect(page.getByRole('button', { name: 'Página anterior' })).toBeFocused();
  await closer.focus();
  await press(page, 'Enter');
  await expect(book).toBeFocused();
  await press(page, 'Enter');
  await expect(closer).toBeFocused();
});
