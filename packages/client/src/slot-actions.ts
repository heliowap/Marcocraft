// O que um slot da Barra rápida pode pedir durante a partida. Gestos em Janela ficam em ui/gestures.ts.

import { REGION } from '@marcocraft/shared';

export { REGION as INV_REGION };

export type SlotAction =
  | { type: 'select'; slot: number }
  /** Toque longo: solta a pilha inteira no Mundo. */
  | { type: 'drop'; slot: number };
