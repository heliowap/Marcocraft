import { describe, expect, it } from 'vitest';
import {
  B, ITEM, ITEMS, RECIPES, CATALOG_BLOCKS, REGION, Reader, Writer, MAX_DRAG_SLOTS,
  addToSlots, applyWindowAction, craftResult, emptyStack, isEmpty, maxStack, mkStack, msgWindowAction, readWindowAction,
  type Stack, type WindowAction, type WindowKind, type WindowState,
} from '@marcocraft/shared';

const storage = { inventory: 0, workbench: 0, chest: 27, furnace: 3 };
function open(kind: WindowKind, set: Partial<WindowState> = {}): WindowState {
  const fill = (n: number, from: Stack[] = []) => Array.from({ length: n }, (_, i) => from[i] ?? emptyStack());
  return {
    kind, offhand: emptyStack(), cursor: emptyStack(), ...set,
    inventory: fill(36, set.inventory), armor: fill(4, set.armor),
    grid: fill(kind === 'workbench' ? 9 : 4, set.grid),
    storage: fill(Math.max(storage[kind], set.storage?.length ?? 0), set.storage),
  };
}
const act = (state: WindowState, mode: WindowAction['mode'], region: number = REGION.OUTSIDE, index = 0, button = 0,
  creative = false, slots?: WindowAction['slots']) => applyWindowAction(state, { mode, region, index, button, slots }, creative);
const stone = (n: number) => mkStack(B.STONE, n);
const dirt = (n: number) => mkStack(B.DIRT, n);
const backpack = (...indexes: number[]) => indexes.map(index => ({ region: REGION.BACKPACK, index }));
/** Mochila cheia de terra, menos o que for informado. */
const crowded = (set: Record<number, Stack> = {}) => Array.from({ length: 36 }, (_, i) => set[i] ?? dirt(64));

describe('pegar e colocar', () => {
  it('pega a pilha, coloca, junta até o limite e troca itens diferentes', () => {
    const start = open('inventory', { inventory: [stone(40), stone(30), dirt(5)] });
    let w = act(start, 'pickup').state;
    expect(w).toBe(start); // fora da janela, com o cursor vazio, nada muda
    w = act(start, 'pickup', REGION.BACKPACK, 0).state;
    expect([w.cursor, w.inventory[0]]).toEqual([stone(40), emptyStack()]);
    expect(start.inventory[0].count).toBe(40); // a entrada não é alterada
    w = act(w, 'pickup', REGION.BACKPACK, 1).state;
    expect([w.cursor.count, w.inventory[1].count]).toEqual([6, 64]);
    w = act(w, 'pickup', REGION.BACKPACK, 2).state;
    expect([w.cursor, w.inventory[2]]).toEqual([dirt(5), stone(6)]);
  });

  it('com o direito pega a metade maior, coloca um e troca itens diferentes', () => {
    let w = act(open('inventory', { inventory: [stone(7), dirt(2)] }), 'pickup', REGION.BACKPACK, 0, 1).state;
    expect([w.cursor.count, w.inventory[0].count]).toEqual([4, 3]);
    w = act(w, 'pickup', REGION.HOTBAR, 0, 1).state;
    expect([w.cursor.count, w.inventory[27].count]).toEqual([3, 1]);
    w = act(w, 'pickup', REGION.BACKPACK, 1, 1).state;
    expect([w.cursor, w.inventory[1]]).toEqual([dirt(2), stone(3)]);
  });

  it('leva ao Cursor vazio a quantidade pedida, sem passar do que há', () => {
    const start = open('chest', { storage: [stone(10)] });
    const three = act(start, 'split', REGION.STORAGE, 0, 3).state;
    expect([three.cursor.count, three.storage[0].count]).toEqual([3, 7]);
    expect(act(three, 'split', REGION.STORAGE, 0, 3).state).toBe(three);
    expect(act(start, 'split', REGION.STORAGE, 0, 200).state.cursor.count).toBe(10);
    for (const bad of [0, -1, 1.5, NaN]) expect(act(start, 'split', REGION.STORAGE, 0, bad).state).toBe(start);
  });

  it('fora da janela solta a pilha com o esquerdo e uma unidade com o direito', () => {
    const one = act(open('chest', { cursor: stone(10) }), 'pickup', REGION.OUTSIDE, 0, 1);
    expect([one.dropped, one.state.cursor.count]).toEqual([[stone(1)], 9]);
    const all = act(one.state, 'pickup');
    expect([all.dropped, isEmpty(all.state.cursor)]).toEqual([[stone(9)], true]);
  });

  it('usa o limite de cada item', () => {
    for (const [id, limit] of [[ITEM.CAPSULA_CENTELHA, 48], [ITEM.POKEBOLA, 16], [ITEM.PIC_FER, 1]]) {
      const w = act(open('inventory', { inventory: [mkStack(id, limit)], cursor: mkStack(id, 1) }), 'pickup', REGION.BACKPACK, 0);
      expect(w.state.inventory[0].count).toBe(limit);
    }
  });

  it('só aceita no slot de armadura a peça dele', () => {
    const helmet = mkStack(1310);
    const w = open('inventory', { cursor: helmet });
    expect(act(w, 'pickup', REGION.ARMOR, 1).state).toBe(w);
    expect(act(w, 'pickup', REGION.ARMOR, 0).state.armor[0]).toEqual(helmet);
    const wrong = open('inventory', { cursor: stone(1) });
    expect(act(wrong, 'pickup', REGION.ARMOR, 0).state).toBe(wrong);
  });
});

describe('Shift + clique', () => {
  it('leva da mochila à barra rápida e de volta', () => {
    let w = act(open('inventory', { inventory: [stone(9)] }), 'quickMove', REGION.BACKPACK, 0).state;
    expect(w.inventory[27]).toEqual(stone(9));
    w = act(w, 'quickMove', REGION.HOTBAR, 0).state;
    expect(w.inventory[0]).toEqual(stone(9));
  });

  it('equipa a armadura e, com o slot ocupado, usa a barra rápida', () => {
    const boots = mkStack(1313);
    let w = act(open('inventory', { inventory: [boots, boots] }), 'quickMove', REGION.BACKPACK, 0).state;
    expect(w.armor[3]).toEqual(boots);
    w = act(w, 'quickMove', REGION.BACKPACK, 1).state;
    expect(w.inventory[27]).toEqual(boots);
    w = act(w, 'quickMove', REGION.ARMOR, 3).state;
    expect([w.armor[3], w.inventory[0]]).toEqual([emptyStack(), boots]);
  });

  it('na fornalha separa fundível de combustível e nunca usa a saída', () => {
    const iron = mkStack(B.ORE_IRON, 8), coal = mkStack(ITEM.CARVAO, 8);
    let w = open('furnace', { inventory: [iron, coal, stone(8), iron] });
    for (let i = 0; i < 4; i++) w = act(w, 'quickMove', REGION.BACKPACK, i).state;
    expect(w.storage).toEqual([mkStack(B.ORE_IRON, 16), coal, emptyStack()]);
    expect(w.inventory[27]).toEqual(stone(8));
    const other = act(open('furnace', { inventory: [mkStack(B.SAND, 3)], storage: [iron] }), 'quickMove', REGION.BACKPACK, 0);
    expect(other.state.inventory[0].count).toBe(3); // entrada ocupada: fica onde está
  });

  it('do recipiente enche a barra rápida da direita para a esquerda', () => {
    const w = act(open('chest', { storage: [stone(64), stone(5)] }), 'quickMove', REGION.STORAGE, 0).state;
    expect(w.inventory[35]).toEqual(stone(64));
    expect(act(w, 'quickMove', REGION.STORAGE, 1).state.inventory[34]).toEqual(stone(5));
  });

  it('alcança a segunda metade do baú duplo', () => {
    const full = Array.from({ length: 54 }, (_, i) => i < 27 ? dirt(64) : emptyStack());
    const w = act(open('chest', { inventory: [stone(5)], storage: full }), 'quickMove', REGION.BACKPACK, 0).state;
    expect(w.storage[27]).toEqual(stone(5));
  });

  it('na mesa de trabalho vai para a grade e a grade volta ao inventário', () => {
    const w = act(open('workbench', { inventory: [stone(5)] }), 'quickMove', REGION.BACKPACK, 0).state;
    expect(w.grid[0]).toEqual(stone(5));
    expect(act(w, 'quickMove', REGION.STORAGE, 0).state.inventory[0]).toEqual(stone(5));
  });
});

describe('fabricação', () => {
  const planks = (n: number) => mkStack(B.PLANKS_TRAU, n);

  it('leva o resultado ao cursor, acumula e não aceita depósito', () => {
    let w = open('inventory', { grid: [mkStack(B.LOG_TRAU, 3)] });
    w = act(w, 'pickup', REGION.RESULT, 0).state;
    w = act(w, 'pickup', REGION.RESULT, 0, 1).state;
    expect([w.cursor, w.grid[0].count]).toEqual([planks(8), 1]);
    const blocked = open('inventory', { grid: [mkStack(B.LOG_TRAU, 1)], cursor: planks(62) });
    expect(act(blocked, 'pickup', REGION.RESULT, 0).state).toBe(blocked);
    const other = open('inventory', { cursor: stone(1) });
    expect(act(other, 'pickup', REGION.RESULT, 0).state).toBe(other);
  });

  it('com Shift fabrica tudo o que couber, sem derrubar o resto', () => {
    const w = act(open('inventory', { grid: [mkStack(B.LOG_TRAU, 20)] }), 'quickMove', REGION.RESULT, 0).state;
    expect([w.inventory[35], w.inventory[34], isEmpty(w.grid[0])]).toEqual([planks(64), planks(16), true]);
    const tight = act(open('inventory', { inventory: crowded({ 4: planks(54) }), grid: [mkStack(B.LOG_TRAU, 20)] }),
      'quickMove', REGION.RESULT, 0);
    expect([tight.state.inventory[4].count, tight.state.grid[0].count, tight.dropped]).toEqual([62, 18, []]);
  });

  it('gira a pilha inteira de escadas uma vez e para', () => {
    const w = act(open('inventory', { grid: [mkStack(B.STAIR_WOOD_N, 64)] }), 'quickMove', REGION.RESULT, 0).state;
    expect(w.inventory[35]).toEqual(mkStack(B.STAIR_WOOD_E, 64));
    expect(w.grid.every(isEmpty)).toBe(true);
  });

  it('calcula o resultado da grade 3×3 no slot 9 da mesa', () => {
    const grid = Array.from({ length: 9 }, (_, i) => i === 4 ? emptyStack() : planks(1));
    expect(craftResult(grid)).toEqual(mkStack(B.CHEST));
    expect(act(open('workbench', { grid }), 'pickup', REGION.STORAGE, 9).state.cursor).toEqual(mkStack(B.CHEST));
  });
});

describe('teclas sobre o slot', () => {
  it('1–9 e F trocam com a barra rápida e a mão secundária', () => {
    let w = open('chest', { storage: [stone(3)], inventory: [], offhand: dirt(2) });
    w = act(w, 'swap', REGION.STORAGE, 0, 4).state;
    expect([w.storage[0], w.inventory[31]]).toEqual([emptyStack(), stone(3)]);
    w = act(w, 'swap', REGION.HOTBAR, 4, 40).state;
    expect([w.inventory[31], w.offhand]).toEqual([dirt(2), stone(3)]);
    expect(act(w, 'swap', REGION.HOTBAR, 4, 4).state).toBe(w);
    expect(act(w, 'swap', REGION.HOTBAR, 4, 9).state).toBe(w);
  });

  it('não coloca item trocado em slot que não o aceita', () => {
    const w = open('furnace', { storage: [emptyStack(), emptyStack(), stone(4)], inventory: crowded() });
    expect(act(w, 'swap', REGION.STORAGE, 2, 0).state).toBe(w);
    const free = act({ ...w, inventory: open('chest').inventory }, 'swap', REGION.STORAGE, 2, 0);
    expect([free.state.inventory[27], free.smelted]).toEqual([stone(4), 4]);
  });

  it('Q solta um e Ctrl+Q solta a pilha', () => {
    const w = open('inventory', { inventory: [stone(9)] });
    const one = act(w, 'throw', REGION.BACKPACK, 0);
    expect([one.dropped, one.state.inventory[0].count]).toEqual([[stone(1)], 8]);
    expect(act(w, 'throw', REGION.BACKPACK, 0, 1).dropped).toEqual([stone(9)]);
  });
});

describe('arrastar', () => {
  it('divide por igual com o esquerdo e deixa a sobra no cursor', () => {
    const w = act(open('inventory', { cursor: stone(10), inventory: [stone(63), dirt(1)] }), 'drag', undefined, 0, 0, false,
      backpack(0, 1, 2, 2, 3)).state;
    // 10 ÷ 3 slots válidos = 3; o primeiro só tem lugar para 1
    expect([w.inventory[0].count, w.inventory[1], w.inventory[2].count, w.inventory[3].count, w.cursor.count])
      .toEqual([64, dirt(1), 3, 3, 3]);
  });

  it('coloca um em cada com o direito, sem passar da quantidade no cursor', () => {
    const w = act(open('inventory', { cursor: stone(2) }), 'drag', undefined, 0, 1, false, backpack(0, 1, 2)).state;
    expect([w.inventory.slice(0, 3).map(s => s.count), isEmpty(w.cursor)]).toEqual([[1, 1, 0], true]);
  });

  it('preenche pilhas com o meio só no Criativo', () => {
    const start = open('inventory', { cursor: mkStack(ITEM.POKEBOLA, 1) });
    expect(act(start, 'drag', undefined, 0, 2, false, backpack(0, 1)).state).toBe(start);
    const w = act(start, 'drag', undefined, 0, 2, true, backpack(0, 1)).state;
    expect([w.inventory[0].count, w.inventory[1].count, w.cursor.count]).toEqual([16, 16, 1]);
  });

  it('com um só slot vale como um clique', () => {
    const w = act(open('inventory', { cursor: stone(5) }), 'drag', undefined, 0, 0, false, backpack(7)).state;
    expect([w.inventory[7].count, isEmpty(w.cursor)]).toEqual([5, true]);
  });
});

it('duplo clique junta os iguais, primeiro as pilhas incompletas, sem pegar o resultado', () => {
  const start = open('chest', { cursor: stone(10), storage: [stone(64), stone(20)], inventory: [stone(30), dirt(3)] });
  const w = act(start, 'pickupAll', REGION.STORAGE, 5).state;
  expect([w.cursor.count, w.storage[0].count, isEmpty(w.storage[1]), isEmpty(w.inventory[0])]).toEqual([64, 60, true, true]);
  const craft = open('inventory', { cursor: mkStack(B.PLANKS_TRAU, 1), grid: [mkStack(B.LOG_TRAU, 1)] });
  expect(act(craft, 'pickupAll', REGION.BACKPACK, 0).state).toBe(craft);
});

describe('fornalha', () => {
  it('a saída só permite retirar e informa quantas unidades saíram', () => {
    const w = open('furnace', { storage: [emptyStack(), emptyStack(), stone(6)] });
    const half = act(w, 'pickup', REGION.STORAGE, 2, 1);
    expect([half.state.cursor.count, half.smelted]).toEqual([3, 3]);
    const rest = act(half.state, 'pickup', REGION.STORAGE, 2);
    expect([rest.state.cursor.count, rest.smelted]).toEqual([6, 3]);
    expect(act(rest.state, 'pickup', REGION.STORAGE, 2).state).toBe(rest.state);
    expect(act(w, 'quickMove', REGION.STORAGE, 2).smelted).toBe(6);
  });

  it('o slot de baixo só aceita combustível', () => {
    const w = open('furnace', { cursor: stone(1) });
    expect(act(w, 'pickup', REGION.STORAGE, 1).state).toBe(w);
    expect(act({ ...w, cursor: mkStack(ITEM.CARVAO) }, 'pickup', REGION.STORAGE, 1).state.storage[1].id).toBe(ITEM.CARVAO);
  });
});

describe('livro de receitas e Acabamentos', () => {
  const sticks = RECIPES.find(r => r.result === ITEM.GRAVETO)!;
  it('preenche um de cada, soma um a cada clique e com Shift usa o máximo', () => {
    let w = open('inventory', { inventory: [mkStack(B.PLANKS_TRAU, 9)] });
    w = act(w, 'pickup', REGION.RECIPE, sticks.id).state;
    expect([w.grid.map(s => s.count), w.inventory[0].count]).toEqual([[1, 0, 1, 0], 7]);
    w = act(w, 'pickup', REGION.RECIPE, sticks.id).state;
    expect([w.grid[0].count, w.inventory[0].count]).toEqual([2, 5]);
    w = act(w, 'quickMove', REGION.RECIPE, sticks.id).state;
    expect([w.grid[0].count, w.inventory[0].count]).toEqual([4, 1]);
  });

  it('avisa que falta material sem consumir nada', () => {
    const w = open('inventory', { inventory: [mkStack(B.PLANKS_TRAU, 1)], grid: [stone(3)] });
    const out = act(w, 'pickup', REGION.RECIPE, sticks.id);
    expect([out.notice, out.state]).toEqual(['missing', w]);
  });

  it('avisa quando a grade anterior não cabe no inventário', () => {
    const w = open('inventory', { inventory: crowded({ 0: mkStack(B.PLANKS_TRAU, 64) }), grid: [stone(3)] });
    const out = act(w, 'pickup', REGION.RECIPE, sticks.id);
    expect([out.notice, out.state]).toEqual(['full', w]);
  });

  it('ignora receita de mesa na grade pessoal', () => {
    const w = open('inventory', { inventory: [mkStack(B.COBBLE, 64)] });
    const furnace = RECIPES.find(r => r.result === B.FURNACE)!;
    expect(act(w, 'pickup', REGION.RECIPE, furnace.id).state).toBe(w);
  });

  it('converte Acabamento de 1 para 1 e, com Shift, tudo o que couber', () => {
    const block = CATALOG_BLOCKS[0];
    const start = open('workbench', { inventory: [mkStack(block.sourceId, 5), mkStack(block.sourceId, 64)], cursor: dirt(2), grid: [stone(1)] });
    const one = act(start, 'pickup', REGION.FINISH, block.id).state;
    expect([one.inventory[0].count, one.inventory[2]]).toEqual([4, mkStack(block.id)]);
    const all = act(start, 'quickMove', REGION.FINISH, block.id).state;
    const made = all.inventory.filter(s => s.id === block.id).reduce((n, s) => n + s.count, 0);
    expect([made, all.inventory.some(s => s.id === block.sourceId), all.cursor, all.grid[0]]).toEqual([69, false, dirt(2), stone(1)]);
    const tight = act(open('workbench', { inventory: crowded({ 0: mkStack(block.sourceId, 5), 1: mkStack(block.id, 62) }) }),
      'quickMove', REGION.FINISH, block.id).state;
    expect([tight.inventory[0].count, tight.inventory[1].count]).toEqual([3, 64]);
    expect(act(open('workbench'), 'pickup', REGION.FINISH, block.id).notice).toBe('missing');
    expect(act(open('inventory', { inventory: [mkStack(block.sourceId)] }), 'pickup', REGION.FINISH, block.id).state.inventory[0].id).toBe(block.sourceId);
  });
});

describe('Criativo', () => {
  const creative = (w: WindowState, mode: WindowAction['mode'], region: number, index: number, button = 0) =>
    act(w, mode, region, index, button, true);

  it('pega do catálogo para o Cursor sem tocar no inventário', () => {
    const start = open('inventory', { inventory: crowded() });
    let w = creative(start, 'pickup', REGION.CATALOG, ITEM.POKEBOLA).state;
    w = creative(w, 'pickup', REGION.CATALOG, ITEM.POKEBOLA).state;
    expect([w.cursor.count, w.inventory]).toEqual([2, start.inventory]);
    expect(creative(w, 'pickup', REGION.CATALOG, ITEM.POKEBOLA, 1).state.cursor.count).toBe(1);
    expect(creative(w, 'quickMove', REGION.CATALOG, ITEM.POKEBOLA).state.cursor.count).toBe(16);
    expect(isEmpty(creative(w, 'pickup', REGION.CATALOG, B.STONE).state.cursor)).toBe(true); // descarta o que segurava
  });

  it('1–9 no catálogo põe a pilha cheia na barra rápida', () => {
    expect(creative(open('inventory'), 'swap', REGION.CATALOG, ITEM.CAPSULA_CENTELHA, 2).state.inventory[29].count).toBe(48);
  });

  it('o slot de destruição apaga o Cursor e, com Shift, todo o inventário', () => {
    const w = open('inventory', { inventory: crowded(), cursor: stone(4), armor: [mkStack(1310)], offhand: stone(1) });
    expect(isEmpty(creative(w, 'pickup', REGION.DESTROY, 0).state.cursor)).toBe(true);
    const clean = creative(w, 'quickMove', REGION.DESTROY, 0).state;
    expect([...clean.inventory, ...clean.armor, clean.offhand].every(isEmpty)).toBe(true);
  });

  it('o botão do meio copia a pilha cheia sem tirar do slot', () => {
    const w = open('chest', { storage: [stone(2)] });
    const out = creative(w, 'clone', REGION.STORAGE, 0).state;
    expect([out.cursor.count, out.storage[0].count]).toEqual([64, 2]);
  });

  it('nada disso existe fora do Criativo', () => {
    const w = open('inventory', { inventory: [stone(1)], cursor: emptyStack() });
    for (const [mode, region, index] of [['pickup', REGION.CATALOG, B.STONE], ['quickMove', REGION.DESTROY, 0],
      ['swap', REGION.CATALOG, B.STONE], ['clone', REGION.BACKPACK, 0], ['throw', REGION.CATALOG, B.STONE]] as const) {
      expect(act(w, mode, region, index).state, mode).toBe(w);
    }
  });
});

describe('protocolo da ação', () => {
  const wire = (seq: number, action: WindowAction) => { const w = new Writer(); msgWindowAction(w, seq, action); return w.out(); };

  it('vai e volta, com índice acima de 255', () => {
    const action: WindowAction = { mode: 'pickup', region: REGION.CATALOG, index: ITEM.POKEBOLA, button: 1, slots: [] };
    expect(readWindowAction(new Reader(wire(65535, action)))).toEqual({ seq: 65535, action });
    const drag: WindowAction = { mode: 'drag', region: REGION.OUTSIDE, index: 0, button: 0, slots: backpack(1, 2) };
    expect(readWindowAction(new Reader(wire(1, drag)))).toEqual({ seq: 1, action: drag });
  });

  it('recusa pacote cortado, com sobra, modo desconhecido ou lista enorme', () => {
    const good = wire(1, { mode: 'drag', region: 255, index: 0, button: 0, slots: backpack(1, 2) });
    for (let n = 0; n < good.length; n++) expect(readWindowAction(new Reader(good.slice(0, n)))).toBeNull();
    expect(readWindowAction(new Reader(new Uint8Array([...good, 0])))).toBeNull();
    const mode = good.slice(); mode[2] = 99;
    expect(readWindowAction(new Reader(mode))).toBeNull();
    const many = Array.from({ length: MAX_DRAG_SLOTS + 1 }, () => ({ region: 0, index: 0 }));
    expect(readWindowAction(new Reader(wire(1, { mode: 'drag', region: 255, index: 0, button: 0, slots: many })))).toBeNull();
  });
});

describe('conservação', () => {
  // Gerador próprio: a falha se repete com a mesma semente.
  const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const stacks = (w: WindowState) => [...w.inventory, ...w.armor, w.offhand, ...w.grid, ...w.storage, w.cursor];
  function totals(list: Stack[]): Map<string, number> {
    const sum = new Map<string, number>();
    for (const s of list) if (!isEmpty(s)) {
      const key = `${s.id}/${s.durability ?? 0}`;
      sum.set(key, (sum.get(key) ?? 0) + s.count);
    }
    return sum;
  }
  // Sem receita possível entre eles, o total de cada item é constante.
  const inert = [B.DIRT, B.GLASS, ITEM.POKEBOLA, ITEM.CAPSULA_CENTELHA, ITEM.OSSO, ITEM.PIC_FER, 1310, 1313, B.ORE_IRON, ITEM.PLUMA];
  const modes = ['pickup', 'quickMove', 'swap', 'clone', 'throw', 'drag', 'pickupAll', 'split'] as const;
  const regions = [...Object.values(REGION), 77, NaN, -1];

  it.each(['inventory', 'workbench', 'chest', 'furnace'] as const)('milhares de ações em %s não criam nem perdem itens', kind => {
    const rnd = random(kind.length * 7919);
    const pick = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
    const stack = () => { const id = pick(inert); return rnd() < 0.4 ? emptyStack() : mkStack(id, 1 + Math.floor(rnd() * maxStack(id))); };
    let changed = 0;
    for (let round = 0; round < 90; round++) {
      let w = open(kind, { inventory: Array.from({ length: 36 }, stack), storage: kind === 'chest' && round % 2 ? Array.from({ length: 54 }, stack) : undefined });
      const summary = (list: Stack[]) => [...totals(list)].sort().join();
      const before = summary(stacks(w));
      let ground: Stack[] = [];
      for (let i = 0; i < 400; i++) {
        const at = () => {
          const region = rnd() < 0.95 ? pick([0, 1, 2, 3, 3, 3, 4, 6]) : pick(regions);
          const size = [27, 9, 4, w.storage.length || 10, 4, 0, 1][region] ?? 2000;
          return { region, index: rnd() < 0.02 ? pick([NaN, -1, 1e9, 0.5]) : Math.floor(rnd() * (size + 1)) };
        };
        const mode = pick(modes);
        const target = mode === 'drag' ? { region: REGION.OUTSIDE, index: 0 } : at();
        const button = rnd() < 0.05 ? pick([NaN, -1, 9, 255]) : mode === 'swap' ? pick([0, 3, 8, 40]) : pick([0, 1, 2]);
        const out = applyWindowAction(w, { mode, ...target, button, slots: Array.from({ length: Math.floor(rnd() * 12) }, at) }, false);
        if (out.state !== w) changed++;
        w = out.state;
        ground.push(...out.dropped);
        const now = summary([...stacks(w), ...ground]);
        if (now !== before) expect(now).toBe(before);
        const over = stacks(w).find(s => s.count > (s.id ? maxStack(s.id) : 0));
        if (over) expect(over).toBeUndefined();
        // Recolhe o que soltou, para a janela não esvaziar.
        const inventory = w.inventory.map(s => ({ ...s }));
        ground = ground.map(s => addToSlots(inventory, s)).filter(s => !isEmpty(s));
        w = { ...w, inventory };
      }
    }
    expect(changed).toBeGreaterThan(3000);
  });

  it('fabricar, girar e converter troca exatamente ingrediente por resultado', () => {
    // Peso de cada item em "unidades de tábua": toda troca destas mantém a soma.
    const finish = CATALOG_BLOCKS.find(b => b.sourceId === B.PLANKS_TRAU)!;
    const weight = new Map<number, number>([[B.LOG_TRAU, 4], [finish.id, 1]]);
    const known = () => RECIPES.filter(r => r.pattern.every(id => !id || weight.has(id)));
    for (let size = 0; size !== weight.size;) {
      size = weight.size;
      for (const r of known()) if (!weight.has(r.result)) {
        weight.set(r.result, r.pattern.reduce((n, id) => n + (weight.get(id) ?? 0), 0) / r.resultCount);
      }
    }
    const books = known();
    const rnd = random(42);
    const pick = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
    for (let round = 0; round < 40; round++) {
      let w = open('workbench', { inventory: [mkStack(B.LOG_TRAU, 40), mkStack(B.PLANKS_TRAU, 64), mkStack(B.STAIR_WOOD_N, 30)] });
      const value = (list: Stack[]) => list.reduce((n, s) => n + (isEmpty(s) ? 0 : (weight.get(s.id) ?? NaN) * s.count), 0);
      const before = value(stacks(w));
      let ground = 0;
      for (let i = 0; i < 300; i++) {
        const kind = rnd();
        const [region, index] = kind < 0.25 ? [REGION.RECIPE, pick(books).id] : kind < 0.35 ? [REGION.FINISH, finish.id]
          : kind < 0.6 ? [REGION.STORAGE, 9] : [pick([0, 1, 3]), Math.floor(rnd() * 27)];
        const out = applyWindowAction(w, { mode: pick(modes), region, index, button: pick([0, 1]), slots: [] }, false);
        w = out.state;
        ground += value(out.dropped);
        const now = value(stacks(w)) + ground;
        if (!(Math.abs(now - before) < 1e-6)) expect(now).toBe(before);
      }
    }
  });
});

it('todo item do catálogo respeita o próprio limite no Cursor', () => {
  for (const item of ITEMS) if (item) {
    expect(act(open('inventory'), 'quickMove', REGION.CATALOG, item.id, 0, true).state.cursor).toEqual(mkStack(item.id, item.stack));
  }
});
