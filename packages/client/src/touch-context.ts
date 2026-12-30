// Que ação o botão contextual do toque oferece para a criatura na mira.

import { ITEM, MOB, MOBS, ballFor, capturable, capturedKind } from '@marcocraft/shared';

/**
 * Rótulo do botão para a espécie `target` com o item `held` na mão, ou null quando não há o que fazer.
 * O cliente não sabe se a criatura já foi tosquiada ou tem dono: quem decide é o servidor.
 */
export function creatureAction(target: number | null, held: number): string | null {
  if (target === null) return null;
  if (held === ITEM.POKEBOLA || held === ITEM.ESFERA_MESTRA) return capturable(target) && held === ballFor(target) ? 'Capturar' : null;
  if (capturedKind(held) !== undefined) return capturable(target) ? 'Desafiar' : null;
  const def = MOBS[target as keyof typeof MOBS];
  if (!def) return null;
  if (def.canShear && held === ITEM.TESOURA) return 'Tosquiar';
  if (target === MOB.BUVANA && held === ITEM.BALDE) return 'Ordenhar';
  if (held && def.tameItem === held) return 'Domesticar';
  if (held && def.foodItem === held) return 'Alimentar';
  return null;
}
