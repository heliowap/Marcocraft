import type { Stack } from '@blocaria/shared';

/** Itens do jogador, como o servidor confirmou por último. `inv`: 0–26 Mochila, 27–35 Barra rápida. */
export interface PlayerItems {
  inv: Stack[];
  armor: Stack[];
  offhand: Stack;
  cursor: Stack;
  craftGrid: Stack[];
  craftResult: Stack;
  hotbarSlot: number;
}
