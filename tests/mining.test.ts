import { expect, it } from 'vitest';
import { B, ITEM, mining, CATALOG_BLOCKS } from '@blocaria/shared';

const ground = { onGround: true, submerged: false };
it('S-54/S-56: usa a ferramenta do catálogo, inclusive para Acabamentos', () => {
  expect(mining(B.STONE, 0, ground).harvest).toBe(false);
  expect(mining(B.STONE, ITEM.PIC_VEIO, ground).harvest).toBe(true);
  for (const [id, tool] of [[B.STONE, ITEM.PIC_VEIO], [B.LOG_TRAU, ITEM.MACH_CUNHA], [B.DIRT, ITEM.PA_FENDA]]) {
    expect(mining(id, tool, ground).ticks).toBeLessThan(mining(id, 0, ground).ticks);
  }
  for (const block of CATALOG_BLOCKS) {
    expect(mining(block.id, 0, ground).ticks).toBeGreaterThan(0);
  }
});

it('S-57/S-58: acumula penalidades no ar e na água; rachaduras acompanham o progresso', () => {
  const base = mining(B.DIRT, 0, ground);
  expect(mining(B.DIRT, 0, { onGround: false, submerged: true }).ticks).toBe(base.ticks * 25);
  expect(mining(B.DIRT, 0, ground, .5).stage).toBeGreaterThanOrEqual(5);
  expect(mining(B.DIRT, 0, ground, 1).stage).toBe(9);
});

it('S-60: espada e Lâmina de Maré não quebram no Criativo', () => {
  for (const id of [ITEM.ESP_PED, ITEM.LAMINA_MARE]) {
    expect(mining(B.STONE, id, { ...ground, creative: true }).ticks).toBe(Infinity);
  }
});

it('S-59: espera seis ticks depois de uma quebra demorada e zero após uma instantânea', () => {
  expect(mining(B.STONE, ITEM.PIC_VEIO, ground).delay).toBe(6);
  expect(mining(B.DIRT, 0, { ...ground, creative: true }).delay).toBe(4);
  expect(mining(B.TORCH, 0, ground).delay).toBe(0);
});
