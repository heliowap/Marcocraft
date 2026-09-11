// Operações de inventário: pilhas, craft, shift-click.

import { Stack, isEmpty, maxStack, itemDef } from './items.js';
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
