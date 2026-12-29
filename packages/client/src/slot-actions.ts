// Tudo o que um clique em slot pode pedir. O caminho é um só: ui/slot.ts → SlotAction → aqui → servidor.

import type { NetClient } from './net.js';

/** Regiões do protocolo. */
export const INV_REGION = { INV: 0, HOTBAR: 1, CRAFT: 2, CONTAINER: 3, ARMOR: 4, RESULT: 5, OFFHAND: 6 } as const;

export type SlotAction =
  /** Clique num slot da janela. `button`: 0 principal, 1 secundário. */
  | { type: 'click'; region: number; slot: number; button: 0 | 1; shift: boolean }
  /** Item do catálogo criativo. */
  | { type: 'pick'; item: number }
  /** Receita ou Acabamento da mesa de trabalho. */
  | { type: 'craft'; recipe: number }
  /** Slot da barra rápida durante a partida. */
  | { type: 'select'; slot: number }
  | { type: 'close' };

/** Traduz a ação para o protocolo. `select` é local: segue no próximo pacote de entrada. */
export function sendSlotAction(
  net: Pick<NetClient, 'invClick' | 'pickBlock' | 'craftRecipe' | 'invClose'>,
  action: Exclude<SlotAction, { type: 'select' }>,
): void {
  switch (action.type) {
    case 'click': {
      const quickMove = action.shift && action.button === 0;
      net.invClick(action.region, action.slot, quickMove ? 2 : action.button);
      break;
    }
    case 'pick': net.pickBlock(action.item); break;
    case 'craft': net.craftRecipe(action.recipe); break;
    case 'close': net.invClose(); break;
  }
}
