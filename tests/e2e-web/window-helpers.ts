import { expect, type Page } from '@playwright/test';
import { MOB } from '@marcocraft/shared';
import { chat, join } from './helpers.js';

/** Inventário de quem entra: `[slot 0–35, ID, quantidade]`. */
export type Setup = readonly (readonly [slot: number, id: number, count: number])[];

/** Local plano e livre da seed 1337, longe do nascimento. */
const PLACE = { x: 11.5, y: 73, z: -52.5 };

/** Entra e fica parado num Modo de jogo com exatamente os itens pedidos. */
export async function enterWith(page: Page, items: Setup, { creative = false, touch = false } = {}): Promise<void> {
  page.setDefaultTimeout(10_000);
  await join(page, { viewDistance: 2, touch });
  await chat(page, `/tp ${PLACE.x} ${PLACE.y} ${PLACE.z}`);
  await chat(page, '/gamemode criativo');
  await page.waitForFunction(({ x, z }) => {
    const { player, world } = (window as any).__marcocraft;
    return player.gamemode === 1 && Math.hypot(player.body.x - x, player.body.z - z) < 0.5 && world.getBlock(11, 72, -53);
  }, PLACE);
  await clearGround(page);
  await setItems(page, items);
  if (!creative) {
    await chat(page, '/gamemode sobrevivencia');
    await page.waitForFunction(() => (window as any).__marcocraft.player.gamemode === 0);
  }
}

/** Recolhe o que outro teste soltou aqui: no meio deste, entraria sozinho no Inventário. */
async function clearGround(page: Page): Promise<void> {
  await page.waitForTimeout(300); // as entidades próximas chegam depois do terreno
  const dropped = () => page.evaluate(({ kind, x, z }) => Array.from<any>((window as any).__marcocraft.entities.values())
    .filter(v => v.kind === kind).map(v => v.snapB).filter(at => Math.hypot(at.x - x, at.z - z) < 12)
    .map(({ x, y, z }) => ({ x, y, z })), { kind: MOB.ITEM_DROP, ...PLACE });
  let moved = false;
  for (let i = 0; i < 6; i++) {
    const before = await dropped();
    if (!before.length) break;
    moved = true;
    await chat(page, `/tp ${before[0].x} ${Math.ceil(before[0].y - 0.2)} ${before[0].z}`);
    await expect.poll(async () => (await dropped()).length, { timeout: 4000 }).toBeLessThan(before.length).catch(() => { /* fora de alcance: tenta o próximo */ });
  }
  if (!moved) return;
  await chat(page, `/tp ${PLACE.x} ${PLACE.y} ${PLACE.z}`);
  await page.waitForFunction(({ x, z }) => {
    const { body } = (window as any).__marcocraft.player;
    return Math.hypot(body.x - x, body.z - z) < 0.5;
  }, PLACE);
}

/** Troca o Inventário inteiro pelos próprios gestos do Criativo, para cada item cair no slot pedido. */
export async function setItems(page: Page, items: Setup): Promise<void> {
  await page.evaluate(items => {
    const { net } = (window as any).__marcocraft;
    let seq = 60_000;
    const act = (mode: string, region: number, index: number, button = 0) => net.windowAction(seq++, { mode, region, index, button });
    act('quickMove', 8, 0);
    for (const [slot, id, count] of items) {
      for (let n = 0; n < count; n++) act('pickup', 7, id);
      if (slot < 27) act('pickup', 0, slot); else act('pickup', 1, slot - 27);
    }
  }, items);
  await expect.poll(() => carried(page)).toEqual([...items].sort((a, b) => a[0] - b[0]).map(i => [...i]));
}

/** Slots ocupados: `[slot, ID, quantidade]`. */
export const carried = (page: Page): Promise<number[][]> => page.evaluate(() =>
  (window as any).__marcocraft.ui.inv.flatMap((s: any, i: number) => s.count ? [[i, s.id, s.count]] : []));
export const cursor = (page: Page): Promise<number[] | null> => page.evaluate(() => {
  const { id, count } = (window as any).__marcocraft.ui.cursor;
  return count ? [id, count] : null;
});

/** Espera o servidor confirmar todos os gestos e confere que ele chegou ao mesmo resultado da previsão. */
export async function confirmed(page: Page): Promise<void> {
  const read = () => page.evaluate(() => {
    const { inv, armor, offhand, cursor, craftGrid } = (window as any).__marcocraft.ui;
    return JSON.stringify([inv, armor, offhand, cursor, craftGrid]);
  });
  const predicted = await read();
  await page.waitForTimeout(400);
  expect(await read()).toBe(predicted);
}

/** Quebra um bloco no Criativo. Insiste, porque o servidor ignora quebras seguidas sem a pausa entre elas. */
export async function breakAt(page: Page, at: { x: number; y: number; z: number }): Promise<void> {
  await expect.poll(() => page.evaluate(({ x, y, z }) => {
    const { net, world } = (window as any).__marcocraft;
    const id = world.getBlock(x, y, z);
    if (id) net.breakBlock(x, y, z);
    return id;
  }, at), { intervals: [400], timeout: 20_000 }).toBe(0);
}

/** Coloca um bloco ao lado do jogador, no Criativo, no lugar do que outro teste deixou ali, e devolve onde ficou. */
export async function placeNear(page: Page, id: number, dx = 2, dz = 0): Promise<{ x: number; y: number; z: number }> {
  const at = await page.evaluate(({ dx, dz }) => {
    const { player: { body }, world } = (window as any).__marcocraft;
    const x = Math.floor(body.x) + dx, z = Math.floor(body.z) + dz;
    return { x, y: Math.floor(body.y + 0.01), z, used: world.getBlock(x, Math.floor(body.y + 0.01), z) !== 0 };
  }, { dx, dz });
  if (at.used) await breakAt(page, at);
  await page.evaluate(id => (window as any).__marcocraft.net.pickBlock(id), id);
  await page.waitForFunction(id => {
    const { ui } = (window as any).__marcocraft;
    return ui.inv[27 + ui.hotbarSlot].id === id;
  }, id);
  // Insiste: o servidor recusa enquanto houver uma criatura no lugar.
  await expect.poll(() => page.evaluate(({ x, y, z }) => {
    const { net, world } = (window as any).__marcocraft;
    const placed = world.getBlock(x, y, z) !== 0;
    if (!placed) net.placeBlock(x, y - 1, z, 1);
    return placed;
  }, at), { intervals: [500], timeout: 20_000 }).toBe(true);
  return at;
}

export async function openBlock(page: Page, at: { x: number; y: number; z: number }): Promise<void> {
  await page.evaluate(({ x, y, z }) => (window as any).__marcocraft.net.useBlock(x, y, z), at);
  await expect(page.locator('.invpanel')).toBeVisible();
}

export const cell = (page: Page, region: number, index: number) =>
  page.locator(`.invpanel .cell[data-region="${region}"][data-index="${index}"]`);
/** Slot 0–35 do Inventário na Janela. */
export const own = (page: Page, slot: number) => slot < 27 ? cell(page, 0, slot) : cell(page, 1, slot - 27);
