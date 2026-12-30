// Regras de tema do mundo: o que existe no Clássico e o que só existe no Pokémon.

import {
  SPECIES_BY_KIND, CLASSIC_ONLY_KINDS, capturedKind, isNewKind,
} from './catalog.js';
import type { WorldTheme } from './types.js';

export const WORLD_THEMES: readonly WorldTheme[] = ['classic', 'pokemon'];
export const DEFAULT_WORLD_THEME: WorldTheme = 'classic';

export function normalizeWorldTheme(value: unknown): WorldTheme {
  return value === 'pokemon' ? 'pokemon' : 'classic';
}

export function otherWorldTheme(theme: WorldTheme): WorldTheme {
  return theme === 'pokemon' ? 'classic' : 'pokemon';
}

/** Entidades internas (jogador, item, orbe, flecha) não são conteúdo de espécie. */
export const SPECIAL_ENTITY_KINDS: ReadonlySet<number> = new Set([100, 101, 102, 103]);

/** Uma entidade com este kind pode existir/spawnar/capturar neste mundo? */
export function isMobEligible(kind: number, theme: WorldTheme): boolean {
  if (SPECIES_BY_KIND.has(kind)) return theme === 'pokemon' || !isNewKind(kind);
  if (CLASSIC_ONLY_KINDS.has(kind)) return true;
  return SPECIAL_ENTITY_KINDS.has(kind);
}

/** Item (por id) pode existir neste mundo? No Clássico, as esferas das 1013 novas ficam de fora. */
export function isItemEligible(itemId: number, theme: WorldTheme): boolean {
  if (!Number.isInteger(itemId) || itemId <= 0) return false;
  if (theme === 'pokemon') return true;
  const kind = capturedKind(itemId);
  if (kind !== undefined) return !isNewKind(kind);
  return true;
}

/** Uma pilha inválida no tema vira vazia ao carregar inventário, baú ou entidade. */
export function isStackEligible(id: number, count: number, theme: WorldTheme): boolean {
  return count > 0 && isItemEligible(id, theme);
}

export function themeLabel(theme: WorldTheme): string {
  return theme === 'pokemon' ? 'Pokémon' : 'Clássico';
}

export function describeBlockedMob(kind: number, theme: WorldTheme): string | undefined {
  if (isMobEligible(kind, theme)) return undefined;
  const species = SPECIES_BY_KIND.get(kind);
  return species
    ? `${species.name} só existe em mundo de tema Pokémon.`
    : 'Esta criatura não existe neste mundo.';
}

export function describeBlockedItem(itemId: number, theme: WorldTheme): string | undefined {
  if (isItemEligible(itemId, theme)) return undefined;
  return 'Este item só existe em mundo de tema Pokémon.';
}
