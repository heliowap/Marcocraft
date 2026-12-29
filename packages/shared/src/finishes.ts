import { CATALOG_BLOCKS } from './blocks.js';
import { addToSlots } from './inventory.js';
import { emptyStack, isEmpty, mkStack, type Stack } from './items.js';

// O bit alto distingue a escolha explícita de acabamento da grade de receitas.
export const FINISH_RECIPE = 0x8000;
export const finishes = new Map(CATALOG_BLOCKS.map(block => [block.id, block]));

/** Só confirma a troca se houver lugar para o resultado, inclusive no último espaço. */
export function makeFinish(inventory: Stack[], id: number): Stack[] | undefined {
  const block = finishes.get(id);
  if (!block) return;
  const slot = inventory.findIndex(s => s.id === block.sourceId && !isEmpty(s));
  if (slot < 0) return;
  const next = inventory.map(s => ({ ...s }));
  if (--next[slot].count === 0) next[slot] = emptyStack();
  if (!isEmpty(addToSlots(next, mkStack(id)))) return;
  return next;
}
