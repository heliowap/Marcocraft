import { expect, test, type Page } from '@playwright/test';
import { kindOfNo } from '@marcocraft/shared';
import { openMenu } from './helpers.js';

/**
 * Entra no servidor compartilhado da suíte com Tema visual Aurora e descobertas na
 * chave marcocraft.guide. A Pokédex existe no Aurora independente do tema do mundo
 * (o progresso é do jogador), então o INIT chega sem adulteração.
 */
async function openAuroraDex(page: Page, seen = [1, 2, 6]): Promise<void> {
  await page.addInitScript(ids => {
    localStorage.setItem('marcocraft.theme', 'aurora');
    localStorage.setItem('marcocraft.guide', JSON.stringify(ids));
  }, seen);
  await openMenu(page, { viewDistance: 3 });
  await page.getByRole('button', { name: 'Entrar no jogo' }).click();
  await page.waitForFunction(() => (window as any).__marcocraft.playing === true, null, { timeout: 30_000 });
}

async function openPokedex(page: Page): Promise<void> {
  await page.evaluate(() => document.exitPointerLock());
  if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#pausescr')).toBeVisible();
  await page.locator('#openPokedex').click();
  await expect(page.locator('#pokedexscr')).toBeVisible();
}

test('Pokédex existe no Tema Aurora do mundo Clássico compartilhado (sem adulterar o INIT)', async ({ page }) => {
  // Regressão do handoff: o gating por tema de mundo escondia a Pokédex até no Aurora.
  // O servidor compartilhado da suíte é Clássico de verdade; o caderno tem de abrir nele.
  // O diário guarda KINDS, não números: o Pikachu legado é o kind 1.
  await openAuroraDex(page, [1]);
  await openPokedex(page);
  await expect(page.getByRole('heading', { name: 'Pokédex · 1/1025' })).toBeVisible();
});

test('abre a Pokédex virtualizada no Tema Aurora em mundo Pokémon e não revela não vistas', async ({ page }) => {
  await openAuroraDex(page);
  await openPokedex(page);
  await expect(page.getByRole('heading', { name: 'Pokédex · 3/1025' })).toBeVisible();

  const grid = page.locator('#dex-grid');
  const cards = grid.locator('.dex-card');
  const search = page.getByLabel('Buscar na Pokédex');
  const type = page.getByLabel('Filtrar por tipo');
  const status = page.locator('#pokedexscr .dex-status');
  const warning = page.locator('#dex-warning');

  await expect(grid).toHaveAttribute('aria-rowcount', '257');
  await expect(grid).toHaveAttribute('aria-colcount', '4');
  await expect.poll(() => cards.count()).toBeGreaterThan(0);
  expect(await cards.count()).toBeLessThanOrEqual(28);
  expect(await grid.locator('canvas').count()).toBeLessThanOrEqual(28);
  await expect(grid.locator('.unseen').first()).toContainText('???');
  expect(await grid.locator('.unseen').first().getAttribute('aria-label')).not.toMatch(/Bulbasaur|Ivysaur|Venusaur|Planta/i);
  await expect(status).toHaveText('3/1025 espécies descobertas');
  await expect(warning).toBeHidden();

  // Busca aceita nome Aurora, nome clássico, slug e número, só entre as vistas.
  for (const query of ['pikachu', 'vuvu', '25', '#025']) {
    await search.fill(query);
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Pikachu');
    await expect(cards.first()).toContainText('Elétrico');
    await expect(status).toHaveText('3/1025 espécies descobertas · 1 resultado');
    await expect(warning).toBeVisible();
  }
  await search.fill('mewtwo');
  await expect(cards).toHaveCount(0);
  await expect(status).toContainText('0 resultados');
  await expect(warning).toBeVisible();
  await expect(grid).toContainText('Nenhuma espécie descoberta encontrada');
  await expect(page.locator('#pokedexscr')).not.toContainText('Mewtwo');

  await search.fill('');
  await expect(warning).toBeHidden();
  await type.selectOption({ label: 'Elétrico' });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Pikachu');
  await expect(warning).toBeVisible();
  await type.selectOption({ label: 'Fogo' });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Charizard');
  await type.selectOption({ label: 'Dragão' });
  await expect(cards).toHaveCount(0);
  await expect(page.locator('#pokedexscr')).not.toContainText('Dragonite');
  await type.selectOption({ label: 'Todos os tipos' });

  // A grade recicla linhas ao rolar e mantém o DOM limitado.
  const firstKind = await cards.first().getAttribute('data-dex-kind');
  await grid.evaluate(el => { el.scrollTop = el.scrollHeight; el.dispatchEvent(new Event('scroll')); });
  await expect.poll(() => cards.first().getAttribute('data-dex-kind')).not.toBe(firstKind);
  expect(await cards.count()).toBeLessThanOrEqual(28);
  expect(await grid.locator('canvas').count()).toBeLessThanOrEqual(28);
});

test('teclado, foco ao reciclar/filtrar/reabrir e retorno ao botão da pausa', async ({ page }) => {
  await openAuroraDex(page);
  await openPokedex(page);
  const grid = page.locator('#dex-grid');
  const cards = grid.locator('.dex-card');
  const search = page.getByLabel('Buscar na Pokédex');
  await expect(grid).toHaveAttribute('aria-rowcount', '257');
  await expect.poll(() => cards.count()).toBeGreaterThan(0);
  await search.focus();
  await page.keyboard.press('Tab'); // filtro de tipo
  await page.keyboard.press('Tab'); // primeiro cartão ativo
  await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.dexKind))
    .toBe(String(kindOfNo(1)));

  await page.keyboard.press('ArrowRight');
  await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.dexKind))
    .toBe(String(kindOfNo(2)));
  await page.keyboard.press('End');
  await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.dexKind))
    .toBe(String(kindOfNo(1025)));
  expect(await cards.count()).toBeLessThanOrEqual(28);
  expect(await page.evaluate(() => !!document.activeElement?.closest('#dex-grid'))).toBe(true);

  await page.keyboard.press('Home');
  await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.dexKind))
    .toBe(String(kindOfNo(1)));

  // Rolar longe do foco recicla a linha: o foco fica num cartão visível.
  await grid.evaluate(el => { el.scrollTop = 50 * 100; el.dispatchEvent(new Event('scroll')); });
  await expect.poll(() => page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    return !!active && active.classList.contains('dex-card') && !!active.closest('#dex-grid');
  })).toBe(true);

  // Filtrar deixa a parada de Tab no resultado; sem resultado, o foco vai para a busca.
  await search.fill('pikachu');
  await expect(cards).toHaveCount(1);
  await search.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.dexKind))
    .toBe(String(kindOfNo(25)));
  await search.fill('mewtwo');
  await expect(cards).toHaveCount(0);
  await expect(search).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page.locator('#pokedexscr')).toHaveCount(0);
  await expect(page.locator('#openPokedex')).toBeFocused();
  await page.locator('#openPokedex').click();
  await expect(page.locator('#pokedexscr')).toBeVisible();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
});

test.describe('toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('Pokédex cabe, busca/filtra por toque e os alvos têm 44 px', async ({ page }) => {
    await openAuroraDex(page, [1]);
    await page.locator('[data-code="Escape"]').tap();
    await expect(page.locator('#pausescr')).toBeVisible();
    await page.locator('#openPokedex').tap();
    await expect(page.locator('#pokedexscr')).toBeVisible();
    const search = page.getByLabel('Buscar na Pokédex');
    const type = page.getByLabel('Filtrar por tipo');
    const cards = page.locator('#dex-grid .dex-card');
    expect((await search.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await type.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect.poll(() => cards.count()).toBeGreaterThan(0);
    expect((await cards.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await cards.count()).toBeLessThanOrEqual(28);
    await search.tap();
    await search.fill('pikachu');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Pikachu');
    await type.selectOption({ label: 'Elétrico' });
    await expect(cards).toHaveCount(1);
    await page.getByRole('button', { name: 'Concluído' }).tap();
    await expect(page.locator('#pokedexscr')).toHaveCount(0);
    await expect(page.locator('#pausescr')).toBeVisible();
  });
});
