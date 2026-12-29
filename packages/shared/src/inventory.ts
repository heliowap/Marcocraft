// Operações sobre pilhas. As regras de clique ficam em window.ts.

import { Stack, emptyStack, isEmpty, maxStack, mkStack, itemDef, ITEM } from './items.js';
import { B } from './blocks.js';
import { HOTBAR_SIZE, INV_SIZE } from './constants.js';
import { Recipe, findRecipe } from './recipes.js';

export function canMerge(a: Stack, b: Stack): boolean {
  if (isEmpty(a) || isEmpty(b)) return true;
  return a.id === b.id && !(itemDef(a.id)?.durability);
}

/** Adiciona `s` ao array de slots; retorna resto não adicionado. */
export function addToSlots(slots: Stack[], s: Stack): Stack {
  if (isEmpty(s)) return { id: 0, count: 0 };
  let left = s.count;
  // primeiro completa pilhas existentes
  for (const slot of slots) {
    if (left <= 0) break;
    if (!isEmpty(slot) && slot.id === s.id && canMerge(slot, s)) {
      const room = maxStack(s.id) - slot.count;
      const take = Math.min(room, left);
      slot.count += take; left -= take;
    }
  }
  for (let i = 0; i < slots.length && left > 0; i++) {
    if (isEmpty(slots[i])) {
      const take = Math.min(maxStack(s.id), left);
      slots[i] = { id: s.id, count: take, durability: s.durability };
      left -= take;
    }
  }
  return { id: left > 0 ? s.id : 0, count: left, durability: s.durability };
}

export function countItem(slots: Stack[], id: number): number {
  let n = 0;
  for (const s of slots) if (!isEmpty(s) && s.id === id) n += s.count;
  return n;
}

export function removeItems(slots: Stack[], id: number, n: number): boolean {
  if (countItem(slots, id) < n) return false;
  let left = n;
  for (let i = 0; i < slots.length && left > 0; i++) {
    const s = slots[i];
    if (!isEmpty(s) && s.id === id) {
      const take = Math.min(s.count, left);
      s.count -= take; left -= take;
      if (s.count <= 0) slots[i] = { id: 0, count: 0 };
    }
  }
  return true;
}

/** O que a grade (2×2 ou 3×3, pelo tamanho) produz agora; vazio se não houver receita. */
export function craftResult(grid: Stack[]): Stack {
  const size = grid.length === 9 ? 3 : 2;
  const recipe = findRecipe(grid.map(s => isEmpty(s) ? 0 : s.id), size, size);
  return recipe ? mkStack(recipe.result, recipe.resultCount) : emptyStack();
}

/**
 * Consome ingredientes da grade craftável e devolve o resultado.
 * `grid` é o array de stacks da grade (2x2 ou 3x3). Retorna resultado ou null.
 */
export function craft(grid: Stack[], gw: number, gh: number): { recipe: Recipe; result: Stack } | null {
  const ids = grid.map(s => isEmpty(s) ? 0 : s.id);
  const recipe = findRecipe(ids, gw, gh);
  if (!recipe) return null;
  return { recipe, result: { id: recipe.result, count: recipe.resultCount } };
}

/** Consome 1 de cada slot não-vazio da grade. */
export function consumeGrid(grid: Stack[]): void {
  for (let i = 0; i < grid.length; i++) {
    const s = grid[i];
    if (!isEmpty(s)) {
      s.count -= 1;
      if (s.count <= 0) grid[i] = { id: 0, count: 0 };
    }
  }
}

/** Shift-click: move stack de origem para grupo de destino. */
export function shiftMove(from: Stack, dest: Stack[]): void {
  if (isEmpty(from)) return;
  const left = addToSlots(dest, from);
  from.count = left.count;
  if (from.count <= 0) { from.id = 0; from.durability = undefined; }
}

/** Dano de durabilidade; retorna true se quebrou. */
export function damageTool(s: Stack): boolean {
  const def = itemDef(s.id);
  if (!def?.durability || s.durability === undefined) return false;
  s.durability -= 1;
  if (s.durability <= 0) { s.id = 0; s.count = 0; s.durability = undefined; return true; }
  return false;
}

/**
 * Botão do meio no mundo: leva o item do bloco à mão principal sem destruir nada.
 * Já na Barra rápida, só seleciona. Na Mochila, troca de lugar com um slot da Barra rápida.
 * Em nenhum dos dois, cria uma unidade se `create` (Criativo). `displaced` é o que não coube e
 * deve cair no Mundo. Devolve undefined se não há o que fazer. Não altera `inventory`.
 */
export function pickItem(inventory: Stack[], hotbarSlot: number, blockOrItem: number, create: boolean):
  { inventory: Stack[]; hotbarSlot: number; displaced: Stack } | undefined {
  const id = PICKED_AS.get(blockOrItem) ?? blockOrItem;
  if (!itemDef(id)) return undefined;
  const next = inventory.map(s => ({ ...s }));
  const at = (slot: number) => MAIN_SIZE + slot;
  const hotbar = Array.from({ length: HOTBAR_SIZE }, (_, i) => (hotbarSlot + i) % HOTBAR_SIZE);
  const ready = hotbar.find(slot => !isEmpty(next[at(slot)]) && next[at(slot)].id === id);
  if (ready !== undefined) return { inventory: next, hotbarSlot: ready, displaced: emptyStack() };
  const slot = hotbar.find(i => isEmpty(next[at(i)])) ?? hotbarSlot;
  const old = next[at(slot)];
  const stored = next.findIndex(s => !isEmpty(s) && s.id === id);
  let displaced = emptyStack();
  if (stored >= 0) {
    next[at(slot)] = next[stored];
    next[stored] = old;
  } else {
    if (!create) return undefined;
    next[at(slot)] = mkStack(id);
    displaced = addToSlots(next, old);
  }
  return { inventory: next, hotbarSlot: slot, displaced };
}

const MAIN_SIZE = INV_SIZE - HOTBAR_SIZE;
/** Estados de bloco que têm outro item como representante. */
const PICKED_AS = new Map<number, number>([
  [B.DOOR_C_B, ITEM.PORTA], [B.DOOR_C_T, ITEM.PORTA], [B.DOOR_O_B, ITEM.PORTA], [B.DOOR_O_T, ITEM.PORTA],
  [B.FURNACE_LIT, B.FURNACE], [B.SWITCH_ON, B.SWITCH], [B.LAMP_ON, B.LAMP],
]);
