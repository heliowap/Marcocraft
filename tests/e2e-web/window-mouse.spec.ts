import { expect, test, type Locator, type Page } from '@playwright/test';
import { B, ITEM } from '@marcocraft/shared';
import { breakAt, carried, cell, confirmed, cursor, enterWith, openBlock, own, placeNear, setItems } from './window-helpers.js';

const PEDRA = B.STONE, VIDRO = B.GLASS;

async function hover(page: Page, target: Locator) {
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
}
async function drag(page: Page, button: 'left' | 'right' | 'middle', targets: Locator[]) {
  await hover(page, targets[0]);
  await page.mouse.down({ button });
  for (const target of targets.slice(1)) await hover(page, target);
}
test('botões esquerdo e direito pegam, dividem, colocam e trocam', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 7], [1, VIDRO, 2]]);
  await page.keyboard.press('e');
  await own(page, 0).click({ button: 'right' });
  expect(await cursor(page)).toEqual([PEDRA, 4]);
  await expect(page.locator('.win-cursor .cnt')).toHaveText('4');
  await own(page, 5).click({ button: 'right' });
  expect(await carried(page)).toEqual([[0, PEDRA, 3], [1, VIDRO, 2], [5, PEDRA, 1]]);
  await own(page, 1).click();
  expect(await cursor(page)).toEqual([VIDRO, 2]);
  await own(page, 8).click();
  expect(await carried(page)).toEqual([[0, PEDRA, 3], [1, PEDRA, 3], [5, PEDRA, 1], [8, VIDRO, 2]]);
  await confirmed(page);
});

test('arrastar divide por igual, um a um, e mostra a prévia antes de soltar', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 10]]);
  await page.keyboard.press('e');
  await own(page, 0).click();
  await drag(page, 'left', [own(page, 9), own(page, 10), own(page, 11)]);
  await expect(own(page, 10).locator('.cnt')).toHaveText('3');
  await expect(own(page, 10)).toHaveClass(/dragged/);
  expect(await carried(page)).toEqual([]);
  await page.mouse.up();
  expect(await carried(page)).toEqual([[9, PEDRA, 3], [10, PEDRA, 3], [11, PEDRA, 3]]);
  expect(await cursor(page)).toEqual([PEDRA, 1]);
  await own(page, 9).click();
  await page.waitForTimeout(300); // dois cliques seguidos seriam um duplo clique
  await own(page, 9).click();
  await drag(page, 'right', [own(page, 18), own(page, 19)]);
  await page.mouse.up({ button: 'right' });
  expect(await carried(page)).toEqual([[10, PEDRA, 3], [11, PEDRA, 3], [18, PEDRA, 1], [19, PEDRA, 1]]);
  expect(await cursor(page)).toEqual([PEDRA, 2]);
  await confirmed(page);
});

test('duplo clique junta os iguais e Shift+duplo clique passa todos para o baú', async ({ page }) => {
  await enterWith(page, [[27, B.STONE_BRICKS, 1]], { creative: true });
  const at = await placeNear(page, B.CHEST);
  await setItems(page, [[0, PEDRA, 5], [4, PEDRA, 6], [30, PEDRA, 7], [8, VIDRO, 1]]);
  await openBlock(page, at);
  await own(page, 0).dblclick();
  expect(await cursor(page)).toEqual([PEDRA, 18]);
  await own(page, 0).click({ button: 'right' });
  await own(page, 1).click({ button: 'right' });
  await own(page, 2).click();
  await own(page, 0).dblclick({ modifiers: ['Shift'] });
  expect(await carried(page)).toEqual([[8, VIDRO, 1]]);
  await expect(cell(page, 3, 0).locator('.cnt')).toHaveText('18');
  await confirmed(page);
});

test('1–9, F, Q e Ctrl+Q agem no slot sob o ponteiro', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 7], [29, VIDRO, 2]]);
  await page.keyboard.press('e');
  await hover(page, own(page, 0));
  await page.keyboard.press('3');
  expect(await carried(page)).toEqual([[0, VIDRO, 2], [29, PEDRA, 7]]);
  await page.keyboard.press('f');
  expect(await carried(page)).toEqual([[29, PEDRA, 7]]);
  await expect(cell(page, 6, 0)).toHaveAttribute('data-item', String(VIDRO));
  await hover(page, own(page, 29));
  await page.keyboard.press('q');
  expect(await carried(page)).toEqual([[29, PEDRA, 6]]);
  await page.keyboard.press('Control+q');
  expect(await carried(page)).toEqual([]);
  await confirmed(page);
});

test('clicar fora solta o Cursor sem fechar; no painel não acontece nada', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 7]]);
  await page.keyboard.press('e');
  await own(page, 0).click();
  await page.mouse.click(20, 20, { button: 'right' });
  expect(await cursor(page)).toEqual([PEDRA, 6]);
  const panel = (await page.locator('.invpanel').boundingBox())!;
  await page.mouse.click(panel.x + 3, panel.y + 3);
  expect(await cursor(page)).toEqual([PEDRA, 6]);
  await page.mouse.click(20, 20);
  expect(await cursor(page)).toBeNull();
  await expect(page.locator('.invpanel')).toBeVisible();
  await confirmed(page);
});

test('no jogo, F troca as mãos e segurar Q solta um a um', async ({ page }) => {
  await enterWith(page, [[27, PEDRA, 40]]);
  await page.evaluate(() => { const b = (window as any).__marcocraft; b.input.locked = true; });
  await page.locator('#hotbar .slot').first().click({ force: true });
  await page.keyboard.press('f');
  await expect.poll(() => page.evaluate(() => (window as any).__marcocraft.ui.offhand.count)).toBe(40);
  await page.keyboard.press('f');
  await expect.poll(() => carried(page)).toEqual([[27, PEDRA, 40]]);
  // Conta os pedidos: com poucos quadros por segundo, o jogador recolhe parte do que soltou.
  await page.evaluate(() => {
    const w = window as any, { net } = w.__marcocraft, drop = net.dropItem.bind(net);
    w.drops = [];
    net.dropItem = (count: number) => { w.drops.push(count); drop(count); };
  });
  await page.keyboard.down('q');
  await expect.poll(() => page.evaluate(() => (window as any).drops)).toEqual([1]);
  await expect.poll(async () => (await carried(page))[0]?.[2]).toBe(39);
  // Com a tecla já abaixada, cada `down` é uma repetição do teclado; o jogo lê uma por quadro.
  for (const total of [2, 3, 4]) {
    await page.keyboard.down('q');
    await page.waitForFunction(total => (window as any).drops.length === total, total);
  }
  await page.keyboard.up('q');
  expect(await page.evaluate(() => (window as any).drops.every((count: number) => count === 1))).toBe(true);
});

test('criativo: abas, soma no Cursor, botão do meio e slot de destruir', async ({ page }) => {
  await enterWith(page, [[27, PEDRA, 3]], { creative: true });
  await page.keyboard.press('e');
  const panel = (await page.locator('.invpanel').boundingBox())!;
  expect(panel.width / panel.height).toBeCloseTo(195 / 136, 2);
  expect(await page.locator('.creative-items .cell').count()).toBeLessThanOrEqual(54);
  await page.getByRole('tab', { name: 'Buscar itens' }).click();
  await page.getByRole('searchbox').fill('Pokebola');
  const ball = page.locator('.creative-items .cell');
  await expect(ball).toHaveCount(1);
  await ball.click();
  await ball.click();
  expect(await cursor(page)).toEqual([ITEM.POKEBOLA, 2]);
  await own(page, 28).click();
  expect(await carried(page)).toEqual([[27, PEDRA, 3], [28, ITEM.POKEBOLA, 2]]);

  await page.getByRole('tab', { name: 'Inventário', exact: true }).click();
  await own(page, 27).click({ button: 'middle' });
  expect(await cursor(page)).toEqual([PEDRA, 64]);
  await drag(page, 'middle', [own(page, 0), own(page, 1)]);
  await page.mouse.up({ button: 'middle' });
  expect((await carried(page)).slice(0, 2)).toEqual([[0, PEDRA, 64], [1, PEDRA, 64]]);
  await cell(page, 8, 0).click();
  expect(await cursor(page)).toBeNull();
  await cell(page, 8, 0).click({ modifiers: ['Shift'] });
  expect(await carried(page)).toEqual([]);
  await confirmed(page);
});

test('livro: variantes num botão, receita fantasma e Shift fabrica o máximo', async ({ page }) => {
  await enterWith(page, [[0, B.PLANKS_TRAU, 40]]);
  await page.keyboard.press('e');
  await expect(page.locator('.book')).toHaveCount(0);
  await page.getByRole('button', { name: 'Livro de receitas', exact: true }).click();
  const recipe = (id: number) => page.locator(`.recipes [data-item="${id}"]`);
  await page.getByLabel('Buscar receitas').fill('pokebola');
  await expect(recipe(ITEM.POKEBOLA)).toHaveClass(/missing/);
  await recipe(ITEM.POKEBOLA).click();
  await expect(page.locator('.cell.ghost').first()).toBeVisible();
  expect(await carried(page)).toEqual([[0, B.PLANKS_TRAU, 40]]);
  await page.getByLabel('Buscar receitas').fill('');
  await page.locator('.book-filter').click();
  await expect(recipe(ITEM.POKEBOLA)).toHaveCount(0);
  await expect(recipe(B.WORKBENCH)).toHaveCount(1);
  await recipe(B.WORKBENCH).click({ modifiers: ['Shift'] });
  await expect(page.locator('.cell.ghost')).toHaveCount(0);
  await expect(cell(page, 2, 0).locator('.cnt')).toHaveText('10');
  await cell(page, 5, 0).click();
  await cell(page, 5, 0).click();
  expect(await cursor(page)).toEqual([B.WORKBENCH, 2]);
  await confirmed(page);
});

test('baú duplo mostra 54 slots e fecha quando o bloco some; o novo baú começa vazio', async ({ page }) => {
  await enterWith(page, [], { creative: true });
  const a = await placeNear(page, B.CHEST, 2, 0);
  await placeNear(page, B.CHEST, 2, 1);
  await setItems(page, [[0, PEDRA, 9]]);
  await openBlock(page, a);
  await expect(page.locator('.cell[data-region="3"]')).toHaveCount(54);
  const panel = (await page.locator('.invpanel').boundingBox())!;
  expect(panel.height / panel.width).toBeCloseTo(222 / 176, 2);
  await own(page, 0).click({ modifiers: ['Shift'] });
  await expect(cell(page, 3, 0)).toHaveAttribute('data-item', String(PEDRA));
  await confirmed(page);
  await breakAt(page, a);
  await expect(page.locator('.invpanel')).toHaveCount(0);
  await placeNear(page, B.CHEST, 2, 0);
  await openBlock(page, a);
  await expect(page.locator('.cell[data-region="3"][data-item]')).toHaveCount(0);
});

test('fornalha: Shift escolhe o slot, e chama e seta seguem o progresso real', async ({ page }) => {
  await enterWith(page, [], { creative: true });
  const at = await placeNear(page, B.FURNACE);
  await setItems(page, [[0, B.SAND, 3], [1, ITEM.CARVAO, 2]]);
  await openBlock(page, at);
  await own(page, 0).click({ modifiers: ['Shift'] });
  await own(page, 1).click({ modifiers: ['Shift'] });
  await expect(cell(page, 3, 0)).toHaveAttribute('data-item', String(B.SAND));
  const fill = (part: string) => page.locator(part).evaluate(el => Number(getComputedStyle(el).getPropertyValue('--fill')));
  await expect.poll(() => fill('.flame')).toBeGreaterThan(10);
  await expect.poll(() => fill('.arrow.cook')).toBeGreaterThan(4);
  await expect(cell(page, 3, 2)).toHaveAttribute('data-item', String(VIDRO), { timeout: 15_000 });
});

test('dica aparece com o Cursor vazio, some com item nele e cabe na tela', async ({ page }) => {
  await enterWith(page, [[8, ITEM.PIC_FER, 1], [0, PEDRA, 1]]);
  await page.keyboard.press('e');
  const tip = page.locator('.g-tooltip');
  await hover(page, own(page, 8));
  await expect(tip).toContainText('Quando na mão principal');
  await expect(tip).not.toContainText('#' + ITEM.PIC_FER);
  await page.keyboard.down('F3');
  await page.keyboard.press('h');
  await page.keyboard.up('F3');
  await expect(tip).toContainText('#' + ITEM.PIC_FER);
  await page.setViewportSize({ width: 400, height: 720 });
  // A Janela só se rearruma no quadro seguinte à mudança de tamanho.
  await expect(async () => {
    await hover(page, own(page, 8));
    const box = (await tip.boundingBox({ timeout: 500 }))!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(400);
  }).toPass({ timeout: 10_000 });
  await own(page, 0).click();
  await expect(tip).toBeHidden();
});

test('guardar, fechar e reabrir antes da resposta do servidor não devolve os itens ao Cursor', async ({ page }) => {
  await enterWith(page, [[0, PEDRA, 10]]);
  await page.keyboard.press('e');
  await own(page, 0).click();
  await confirmed(page);
  await hover(page, own(page, 5));
  // Tudo na mesma tarefa: nenhuma resposta chega no meio.
  const held = await own(page, 5).evaluate(el => {
    const { ui } = (window as any).__marcocraft;
    const { left, top } = el.getBoundingClientRect();
    for (const type of ['mousedown', 'mouseup']) {
      el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: left + 5, clientY: top + 5 }));
    }
    ui.containers.close();
    ui.containers.openInventory();
    return ui.cursor.count;
  });
  expect(held).toBe(0);
  expect(await carried(page)).toEqual([[5, PEDRA, 10]]);
  await confirmed(page);
});
