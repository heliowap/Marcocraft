import type { Stack } from '@marcocraft/shared';

/** Itens do jogador, com os gestos de Janela ainda não confirmados já aplicados. `inv`: 0–26 Mochila, 27–35 Barra rápida. */
export interface PlayerItems {
  inv: Stack[];
  armor: Stack[];
  offhand: Stack;
  cursor: Stack;
  craftGrid: Stack[];
  craftResult: Stack;
  hotbarSlot: number;
}
