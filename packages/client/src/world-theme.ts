// Tema do mundo (servidor) conhecido pelo cliente depois do INIT. Não confundir com o Tema visual local.
import { normalizeWorldTheme, type WorldTheme } from '@marcocraft/shared';

let current: WorldTheme = 'classic';

export function setWorldTheme(theme: unknown): WorldTheme {
  current = normalizeWorldTheme(theme);
  return current;
}

export function worldTheme(): WorldTheme {
  return current;
}

export function isPokemonWorld(): boolean {
  return current === 'pokemon';
}
