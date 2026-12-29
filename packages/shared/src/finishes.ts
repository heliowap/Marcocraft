import { CATALOG_BLOCKS } from './blocks.js';
import { addToSlots } from './inventory.js';
import { emptyStack, isEmpty, mkStack, type Stack } from './items.js';

// O bit alto distingue a escolha explícita de acabamento da grade de receitas.
export const FINISH_RECIPE = 0x8000;
export const finishes = new Map(CATALOG_BLOCKS.map(block => [block.id, block]));

/**
 * Troca uma unidade do material pelo Acabamento ou, com `max`, todas as que couberem.
 * Devolve um novo inventário, ou undefined se nem uma troca foi possível. Cada unidade só é
 * trocada se houver lugar para o resultado, inclusive no slot que ela mesma desocupa.
 */
export function makeFinish(inventory: Stack[], id: number, max = false): Stack[] | undefined {
  const block = finishes.get(id);
  if (!block) return;
  const next = inventory.map(s => ({ ...s }));
  let made = 0;
  for (;;) {
    const slot = next.findIndex(s => s.id === block.sourceId && !isEmpty(s));
    if (slot < 0) break;
    const source = next[slot];
    next[slot] = source.count > 1 ? { ...source, count: source.count - 1 } : emptyStack();
    if (!isEmpty(addToSlots(next, mkStack(id)))) { next[slot] = source; break; }
    made++;
    if (!max) break;
  }
  return made ? next : undefined;
}
