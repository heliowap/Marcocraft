// Regras de clique de todas as janelas. O servidor aplica e o cliente prevê com a mesma função.

import { finishes, makeFinish } from './finishes.js';
import { addToSlots, craftResult, removeItems } from './inventory.js';
import { Stack, emptyStack, isEmpty, itemDef, maxStack, mkStack } from './items.js';
import { FUEL_BURN_TICKS, RECIPES, smeltResult } from './recipes.js';

export type WindowKind = 'inventory' | 'workbench' | 'chest' | 'furnace';

/** Onde o clique acontece. Os números vão na rede e nos `data-region` do cliente. */
export const REGION = {
  BACKPACK: 0,  // Mochila, 0–26
  HOTBAR: 1,    // Barra rápida, 0–8
  CRAFT: 2,     // grade pessoal, 0–3
  STORAGE: 3,   // baú 0–26 ou 0–53; fornalha 0 entrada, 1 combustível, 2 saída; mesa 0–8 grade, 9 resultado
  ARMOR: 4,     // 0 capacete, 1 peitoral, 2 calças, 3 botas
  RESULT: 5,    // resultado da grade pessoal, 0
  OFFHAND: 6,   // mão secundária, 0
  CATALOG: 7,   // catálogo do Criativo; o índice é o ID do item
  DESTROY: 8,   // slot de destruição do Criativo, 0
  RECIPE: 9,    // livro de receitas; o índice é o ID da receita
  FINISH: 10,   // Acabamentos na mesa; o índice é o ID do bloco
  OUTSIDE: 255, // fora da janela; também a região de `drag`
} as const;

export const WINDOW_MODES = ['pickup', 'quickMove', 'swap', 'clone', 'throw', 'drag', 'pickupAll', 'split'] as const;
export type WindowMode = typeof WINDOW_MODES[number];
/** `button` de `swap` para a mão secundária (tecla F). 0–8 são os slots da Barra rápida. */
export const SWAP_OFFHAND = 40;

export interface SlotRef { region: number; index: number }

/**
 * Um gesto do jogador. `button` depende do modo:
 * - `pickup` 0 esquerdo, 1 direito; `drag` 0 divide, 1 um em cada, 2 enche (Criativo);
 * - `swap` 0–8 ou SWAP_OFFHAND; `throw` 0 solta um, 1 solta a pilha;
 * - `split` quantas unidades levar ao Cursor vazio (barra de dividir do toque);
 * - `quickMove` (Shift), `clone` (botão do meio) e `pickupAll` (duplo clique) ignoram.
 * No livro e nos Acabamentos, `pickup` faz um e `quickMove` faz o máximo.
 */
export interface WindowAction extends SlotRef {
  mode: WindowMode;
  button: number;
  /** Slots percorridos, só para `drag`. */
  slots?: readonly SlotRef[];
}

/** Tudo o que uma janela aberta pode mover. `storage` tem 27, 54 ou 3 slots e fica vazio sem Recipiente. */
export interface WindowState {
  kind: WindowKind;
  inventory: Stack[]; // 0–26 Mochila, 27–35 Barra rápida
  armor: Stack[];
  offhand: Stack;
  grid: Stack[];      // 4, ou 9 na mesa de trabalho
  storage: Stack[];
  cursor: Stack;
}

export interface WindowOutcome {
  /** A mesma referência recebida quando nada mudou. */
  state: WindowState;
  /** Pilhas que saíram da janela e devem cair no Mundo. */
  dropped: Stack[];
  /** Unidades retiradas da saída da fornalha; entregue a parte do XP acumulado que cabe a elas. */
  smelted: number;
  /** O livro ou o Acabamento não pôde ser feito: falta material ou espaço. */
  notice?: 'missing' | 'full';
}

// ---- definição das janelas ------------------------------------------------

type Section = 'backpack' | 'hotbar' | 'armor' | 'offhand' | 'grid' | 'result' | 'storage' | 'input' | 'fuel' | 'output';

interface Slot {
  section: Section;
  get(): Stack;
  set(s: Stack): void;
  accepts(s: Stack): boolean;
}

/** Destinos do Shift: cada etapa recebe o que sobrou da anterior. */
type Route = { to: readonly Section[]; reversed?: boolean };

interface Layout {
  /** Seções na ordem em que o duplo clique as percorre. */
  sections: ReadonlyArray<{ section: Section; region: number; first?: number }>;
  quickMove(from: Section, s: Stack): readonly Route[];
}

const ARMOR_ORDER = ['head', 'chest', 'legs', 'feet'];
const CARRIED = ['backpack', 'hotbar'] as const;
const toPlayer: Route[] = [{ to: CARRIED }];
// Do recipiente e do resultado, a Barra rápida enche primeiro, da direita para a esquerda.
const toPlayerReversed: Route[] = [{ to: CARRIED, reversed: true }];
const otherHalf = (from: Section): Route[] =>
  from === 'backpack' ? [{ to: ['hotbar'] }] : from === 'hotbar' ? [{ to: ['backpack'] }] : toPlayer;
const isCarried = (from: Section): boolean => from === 'backpack' || from === 'hotbar';
const PLAYER_SECTIONS = [{ section: 'backpack', region: REGION.BACKPACK }, { section: 'hotbar', region: REGION.HOTBAR }] as const;

const LAYOUTS: Record<WindowKind, Layout> = {
  inventory: {
    sections: [
      { section: 'result', region: REGION.RESULT }, { section: 'grid', region: REGION.CRAFT },
      { section: 'armor', region: REGION.ARMOR }, ...PLAYER_SECTIONS, { section: 'offhand', region: REGION.OFFHAND },
    ],
    quickMove: (from, s) => from === 'result' ? toPlayerReversed
      : from !== 'armor' && itemDef(s.id)?.armorSlot ? [{ to: ['armor'] }, ...otherHalf(from)] : otherHalf(from),
  },
  workbench: {
    sections: [
      { section: 'result', region: REGION.STORAGE, first: 9 }, { section: 'grid', region: REGION.STORAGE }, ...PLAYER_SECTIONS,
    ],
    quickMove: from => from === 'result' ? toPlayerReversed
      : isCarried(from) ? [{ to: ['grid'] }, ...otherHalf(from)] : toPlayer,
  },
  chest: {
    sections: [{ section: 'storage', region: REGION.STORAGE }, ...PLAYER_SECTIONS],
    quickMove: from => isCarried(from) ? [{ to: ['storage'] }] : toPlayerReversed,
  },
  furnace: {
    sections: [
      { section: 'input', region: REGION.STORAGE }, { section: 'fuel', region: REGION.STORAGE, first: 1 },
      { section: 'output', region: REGION.STORAGE, first: 2 }, ...PLAYER_SECTIONS,
    ],
    quickMove: (from, s) => from === 'output' ? toPlayerReversed : !isCarried(from) ? toPlayer
      : smeltResult(s.id) ? [{ to: ['input'] }] : FUEL_BURN_TICKS[s.id] ? [{ to: ['fuel'] }] : otherHalf(from),
  },
};

function sectionSlots(w: WindowState, section: Section): Slot[] {
  const cells = (list: Stack[], from = 0, to = list.length, accepts: (s: Stack, i: number) => boolean = () => true): Slot[] =>
    Array.from({ length: to - from }, (_, i) => ({
      section, get: () => list[from + i], set: s => { list[from + i] = s; }, accepts: s => accepts(s, i),
    }));
  switch (section) {
    case 'backpack': return cells(w.inventory, 0, 27);
    case 'hotbar': return cells(w.inventory, 27, 36);
    case 'armor': return cells(w.armor, 0, 4, (s, i) => itemDef(s.id)?.armorSlot === ARMOR_ORDER[i]);
    case 'grid': return cells(w.grid);
    case 'storage': return cells(w.storage);
    case 'input': return cells(w.storage, 0, 1);
    case 'fuel': return cells(w.storage, 1, 2, s => FUEL_BURN_TICKS[s.id] > 0);
    case 'output': return cells(w.storage, 2, 3, () => false);
    case 'offhand': return [{ section, get: () => w.offhand, set: s => { w.offhand = s; }, accepts: () => true }];
    // Retirar o resultado consome um ingrediente de cada slot da grade.
    case 'result': return [{
      section, get: () => craftResult(w.grid), accepts: () => false,
      set: () => { w.grid.forEach((s, i) => { if (!isEmpty(s)) w.grid[i] = sized(s, s.count - 1); }); },
    }];
  }
}

// ---- operações sobre pilhas -------------------------------------------------

const sized = (s: Stack, count: number): Stack => count > 0 ? { ...s, count } : emptyStack();
const alike = (a: Stack, b: Stack): boolean => a.id === b.id && (a.durability ?? 0) === (b.durability ?? 0);
const copy = (s: Stack | null | undefined): Stack => isEmpty(s) ? emptyStack() : { ...s! };
const cloneWindow = (w: WindowState): WindowState => ({
  kind: w.kind, inventory: w.inventory.map(copy), armor: w.armor.map(copy), offhand: copy(w.offhand),
  grid: w.grid.map(copy), storage: w.storage.map(copy), cursor: copy(w.cursor),
});
const allStacks = (w: WindowState): Stack[] => [w.cursor, w.offhand, ...w.inventory, ...w.armor, ...w.grid, ...w.storage];

function sameContents(a: WindowState, b: WindowState): boolean {
  const other = allStacks(b);
  return allStacks(a).every((s, i) => isEmpty(s) ? isEmpty(other[i]) : alike(s, other[i]) && s.count === other[i].count);
}

/** Quanto de `s` ainda cabe no slot. */
function room(slot: Slot, s: Stack): number {
  const here = slot.get();
  if (!slot.accepts(s) || (!isEmpty(here) && !alike(here, s))) return 0;
  return Math.max(0, maxStack(s.id) - here.count);
}

/** Uma ação em andamento sobre uma cópia da janela. */
class Turn {
  readonly dropped: Stack[] = [];
  smelted = 0;
  notice?: WindowOutcome['notice'];
  private readonly layout: Layout;

  constructor(readonly w: WindowState, private readonly creative: boolean) { this.layout = LAYOUTS[w.kind]; }

  run(a: WindowAction): void {
    switch (a.region) {
      case REGION.OUTSIDE:
        if (a.mode === 'drag') this.drag(a);
        else if (a.mode === 'pickup') this.dropCursor(a.button);
        return;
      case REGION.CATALOG: this.catalog(a); return;
      case REGION.DESTROY: this.destroy(a); return;
      case REGION.RECIPE: this.fillRecipe(a); return;
      case REGION.FINISH: this.finish(a); return;
    }
    const slot = this.slotAt(a);
    if (!slot) return;
    switch (a.mode) {
      case 'pickup': this.pickup(slot, a.button); break;
      case 'quickMove': this.quickMove(slot); break;
      case 'swap': this.swap(slot, a.button); break;
      case 'clone':
        if (this.creative && isEmpty(this.w.cursor) && !isEmpty(slot.get())) this.w.cursor = sized(slot.get(), maxStack(slot.get().id));
        break;
      case 'throw':
        if (isEmpty(this.w.cursor) && !isEmpty(slot.get()) && (a.button === 0 || a.button === 1)) {
          this.dropped.push(this.take(slot, a.button ? slot.get().count : 1));
        }
        break;
      case 'pickupAll': this.pickupAll(slot); break;
      case 'split':
        if (isEmpty(this.w.cursor) && !isEmpty(slot.get()) && Number.isInteger(a.button) && a.button > 0) this.w.cursor = this.take(slot, a.button);
        break;
    }
  }

  private slotAt({ region, index }: SlotRef): Slot | undefined {
    if (!Number.isInteger(index) || index < 0) return undefined;
    for (const part of this.layout.sections) {
      const slot = part.region === region ? sectionSlots(this.w, part.section)[index - (part.first ?? 0)] : undefined;
      if (slot) return slot;
    }
    return undefined;
  }

  /** Retira até `n`. O resultado da fabricação só sai inteiro. */
  private take(slot: Slot, n: number): Stack {
    const here = slot.get();
    const count = slot.section === 'result' ? here.count : Math.min(n, here.count);
    slot.set(sized(here, here.count - count));
    if (slot.section === 'output') this.smelted += count;
    return sized(here, count);
  }

  private place(slot: Slot, n: number): void {
    const { cursor } = this.w;
    const count = Math.min(n, cursor.count, room(slot, cursor));
    if (count <= 0) return;
    slot.set(sized(cursor, slot.get().count + count));
    this.w.cursor = sized(cursor, cursor.count - count);
  }

  private dropCursor(button: number): void {
    const { cursor } = this.w;
    if (isEmpty(cursor) || (button !== 0 && button !== 1)) return;
    const count = button ? 1 : cursor.count;
    this.dropped.push(sized(cursor, count));
    this.w.cursor = sized(cursor, cursor.count - count);
  }

  private pickup(slot: Slot, button: number): void {
    if (button !== 0 && button !== 1) return;
    const here = slot.get(), { cursor } = this.w;
    if (isEmpty(cursor)) {
      if (!isEmpty(here)) this.w.cursor = this.take(slot, button ? Math.ceil(here.count / 2) : here.count);
    } else if (isEmpty(here) || (alike(here, cursor) && slot.accepts(cursor))) {
      this.place(slot, button ? 1 : cursor.count);
    } else if (slot.accepts(cursor)) {
      slot.set(cursor);
      this.w.cursor = here;
    } else if (alike(here, cursor) && here.count + cursor.count <= maxStack(cursor.id)) {
      // Slot só de retirada: junta no Cursor quando a pilha inteira cabe.
      this.w.cursor = sized(cursor, cursor.count + this.take(slot, here.count).count);
    }
  }

  /** Distribui `s`, primeiro nas pilhas iguais e depois nos slots vazios, e devolve a sobra. */
  private store(s: Stack, { to, reversed }: Route): Stack {
    const slots = to.flatMap(section => sectionSlots(this.w, section));
    if (reversed) slots.reverse();
    let left = s.count;
    for (const empty of [false, true]) for (const slot of slots) {
      const here = slot.get();
      if (left <= 0 || isEmpty(here) !== empty) continue;
      const count = Math.min(left, room(slot, s));
      if (count > 0) slot.set(sized(s, here.count + count));
      left -= count;
    }
    return sized(s, left);
  }

  private quickMove(slot: Slot): void {
    const first = slot.get();
    if (isEmpty(first)) return;
    const routes = this.layout.quickMove(slot.section, first);
    if (slot.section === 'result') {
      // Cada volta consome a grade, então termina mesmo quando a receita só troca a forma do item.
      const free = (s: Stack) => CARRIED.flatMap(section => sectionSlots(this.w, section)).reduce((n, to) => n + room(to, s), 0);
      for (let s = first; !isEmpty(s) && alike(s, first) && free(s) >= s.count; s = slot.get()) {
        this.store(this.take(slot, s.count), routes[0]);
      }
      return;
    }
    let rest = first;
    for (const route of routes) if (!isEmpty(rest)) rest = this.store(rest, route);
    this.take(slot, first.count - rest.count);
  }

  private swap(slot: Slot, button: number): void {
    const target = button === SWAP_OFFHAND ? sectionSlots(this.w, 'offhand')[0]
      : Number.isInteger(button) ? sectionSlots(this.w, 'hotbar')[button] : undefined;
    if (!target) return;
    const held = target.get(), here = slot.get();
    if (isEmpty(held)) {
      if (!isEmpty(here)) target.set(this.take(slot, here.count));
    } else if (slot.accepts(held)) {
      slot.set(held);
      target.set(here);
    }
  }

  private pickupAll(clicked: Slot): void {
    const { cursor } = this.w;
    // O primeiro clique já esvaziou o slot; com item nele, o gesto não é de juntar.
    if (isEmpty(cursor) || !isEmpty(clicked.get())) return;
    const slots = this.layout.sections.filter(part => part.section !== 'result')
      .flatMap(part => sectionSlots(this.w, part.section)).filter(slot => alike(slot.get(), cursor));
    let count = cursor.count;
    for (const full of [false, true]) for (const slot of slots) {
      const here = slot.get();
      if (isEmpty(here) || (here.count >= maxStack(here.id)) !== full) continue;
      count += this.take(slot, Math.max(0, maxStack(cursor.id) - count)).count;
    }
    this.w.cursor = sized(cursor, count);
  }

  private drag({ button, slots: refs = [] }: WindowAction): void {
    const { cursor } = this.w;
    const fill = button === 2 && this.creative;
    if (isEmpty(cursor) || (button !== 0 && button !== 1 && !fill)) return;
    const slots: Slot[] = [], seen = new Set<string>();
    for (const ref of refs) {
      const slot = this.slotAt(ref), key = ref.region + ':' + ref.index;
      if (!slot || seen.has(key) || (!fill && slots.length >= cursor.count)) continue;
      if (!slot.accepts(cursor) || (!isEmpty(slot.get()) && !alike(slot.get(), cursor))) continue;
      seen.add(key);
      slots.push(slot);
    }
    if (fill) for (const slot of slots) slot.set(sized(cursor, maxStack(cursor.id)));
    else if (slots.length === 1) this.pickup(slots[0], button);
    else {
      const share = button ? 1 : Math.floor(cursor.count / slots.length);
      for (const slot of slots) this.place(slot, share);
    }
  }

  private catalog({ mode, index, button }: WindowAction): void {
    if (!this.creative || this.w.kind !== 'inventory' || !itemDef(index)) return;
    const full = mkStack(index, maxStack(index)), { cursor } = this.w;
    if (mode === 'swap') {
      const target = Number.isInteger(button) ? sectionSlots(this.w, 'hotbar')[button] : undefined;
      target?.set(full);
    } else if (mode === 'throw') this.dropped.push(button ? full : mkStack(index));
    else if (mode === 'clone' || mode === 'quickMove') {
      if (isEmpty(cursor) || alike(cursor, full)) this.w.cursor = full;
      else if (mode === 'quickMove') this.w.cursor = emptyStack();
    } else if (mode === 'pickup') {
      if (isEmpty(cursor)) this.w.cursor = mkStack(index);
      else if (button === 1) this.w.cursor = sized(cursor, cursor.count - 1);
      else this.w.cursor = alike(cursor, full) ? sized(cursor, Math.min(full.count, cursor.count + 1)) : emptyStack();
    }
  }

  private destroy({ mode, index }: WindowAction): void {
    if (!this.creative || this.w.kind !== 'inventory' || index !== 0) return;
    if (mode === 'pickup') this.w.cursor = emptyStack();
    else if (mode === 'quickMove') {
      for (const list of [this.w.inventory, this.w.armor, this.w.grid]) list.forEach((_, i) => { list[i] = emptyStack(); });
      this.w.offhand = emptyStack();
    }
  }

  private fillRecipe({ mode, index }: WindowAction): void {
    const recipe = RECIPES.find(r => r.id === index), { grid, inventory } = this.w;
    const size = grid.length === 9 ? 3 : 2;
    if (!recipe || (mode !== 'pickup' && mode !== 'quickMove') || (this.w.kind !== 'inventory' && this.w.kind !== 'workbench') ||
        (recipe.needsTable && size < 3)) return;
    const wanted = new Array<number>(grid.length).fill(0);
    const width = recipe.shaped ? recipe.w : size;
    recipe.pattern.forEach((id, i) => { wanted[Math.floor(i / width) * size + i % width] = id; });

    // A grade vem antes: o que já está nela é reaproveitado e só o resto volta ao inventário.
    const pool = [...grid, ...inventory];
    const perItem = new Map<number, number>();
    for (const id of wanted) if (id) perItem.set(id, (perItem.get(id) ?? 0) + 1);
    let most = Infinity;
    for (const [id, n] of perItem) {
      const have = pool.reduce((sum, s) => s.id === id ? sum + s.count : sum, 0);
      most = Math.min(most, Math.floor(have / n), maxStack(id));
    }
    if (most < 1) { this.notice = 'missing'; return; }
    const already = grid.every((s, i) => s.id === wanted[i]) ? Math.min(...grid.filter(s => !isEmpty(s)).map(s => s.count)) : 0;
    const times = mode === 'quickMove' ? most : Math.min(most, already + 1);
    for (const [id, n] of perItem) removeItems(pool, id, n * times);
    const rest = pool.splice(0, grid.length);
    if (rest.some(s => !isEmpty(addToSlots(pool, s)))) { this.notice = 'full'; return; }
    this.w.inventory = pool;
    this.w.grid = wanted.map(id => id ? mkStack(id, times) : emptyStack());
  }

  private finish({ mode, index }: WindowAction): void {
    const source = finishes.get(index)?.sourceId;
    if (!source || this.w.kind !== 'workbench' || (mode !== 'pickup' && mode !== 'quickMove')) return;
    const made = makeFinish(this.w.inventory, index, mode === 'quickMove');
    if (made) this.w.inventory = made;
    else this.notice = this.w.inventory.some(s => s.id === source) ? 'full' : 'missing';
  }
}

/**
 * Aplica um gesto a uma janela. É a única entrada: quem chama não precisa conhecer
 * modos, destinos do Shift, regras de slot nem limites de pilha.
 *
 * - Não altera `state`. Se nada muda, devolve a mesma referência em `state`.
 * - Fora do Criativo, itens de `state` = itens do novo estado + `dropped`; a única troca é
 *   ingrediente por resultado ao fabricar ou converter um Acabamento.
 * - Nenhum slot nem o Cursor passa do limite de pilha do item.
 * - Nunca lança: gesto impossível, slot inexistente ou número inválido não muda nada.
 *   Com `notice`, o estado também não muda.
 * - `creative` vem do Modo de jogo conhecido por quem aplica, nunca do pacote.
 */
export function applyWindowAction(state: WindowState, action: WindowAction, creative: boolean): WindowOutcome {
  const turn = new Turn(cloneWindow(state), creative);
  turn.run(action);
  if (turn.notice) return { state, dropped: [], smelted: 0, notice: turn.notice };
  return { state: sameContents(state, turn.w) ? state : turn.w, dropped: turn.dropped, smelted: turn.smelted };
}
