import { expect, it } from 'vitest';
import { B, ITEM, mining, CATALOG_BLOCKS } from '@marcocraft/shared';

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

const HAND = 0, { PIC_MAD, PIC_PED, PIC_FER, PIC_CRI, PA_CRI, MACH_CRI, ENX_FER, ESP_FER, TESOURA } = ITEM;
// Pedra e terra: exemplos de minecraft.wiki/w/Breaking. Os demais: conta à mão com a dureza e a velocidade da mesma página.
it.each([
  ['pedra à mão', B.STONE, HAND, 7.5, false], ['pedra com madeira', B.STONE, PIC_MAD, 1.15, true],
  ['pedra com cristalita', B.STONE, PIC_CRI, 0.3, true], ['terra à mão', B.DIRT, HAND, 0.75, true],
  ['obsidiana à mão', B.OBSIDIANA, HAND, 250, false], ['obsidiana com ferro', B.OBSIDIANA, PIC_FER, 41.7, false],
  ['obsidiana com cristalita', B.OBSIDIANA, PIC_CRI, 9.4, true],
  ['minério de ferro com madeira', B.ORE_IRON, PIC_MAD, 7.5, false], ['minério de ferro com pedra', B.ORE_IRON, PIC_PED, 1.15, true],
  ['tronco com cristalita', B.LOG_TRAU, MACH_CRI, 0.4, true], ['neve à mão', B.SNOW, HAND, 1, false],
  ['netherrocha à mão', B.NETHERROCHA, HAND, 2, false], ['lã com tesoura', B.FIBRA_BLOCK, TESOURA, 0.25, true],
  ['folhas com tesoura', B.LEAVES_TRAU, TESOURA, 0.05, true], ['folhas com espada', B.LEAVES_TRAU, ESP_FER, 0.2, true],
  ['folhas com enxada', B.LEAVES_TRAU, ENX_FER, 0.05, true], ['terra com cristalita', B.DIRT, PA_CRI, 0.1, true],
] as const)('S-54/S-55: %s', (_name, block, item, seconds, harvest) => {
  const result = mining(block, item, ground);
  expect(result.ticks).toBe(Math.round(seconds * 20));
  expect(result.harvest).toBe(harvest);
});

it('S-62: bloco instantâneo não desgasta; espada gasta 2 por bloco', () => {
  expect(mining(B.TORCH, PIC_FER, ground).wear).toBe(0);
  expect(mining(B.STONE, PIC_FER, ground).wear).toBe(1);
  expect(mining(B.STONE, ESP_FER, ground).wear).toBe(2);
  expect(mining(B.STONE, HAND, ground).wear).toBe(0);
});
