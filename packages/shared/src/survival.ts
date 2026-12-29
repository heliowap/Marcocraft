import { MAX_HUNGER, OXYGEN_MAX, TICK_RATE } from './constants.js';
import { itemDef } from './items.js';

export const EAT_TICKS = 32;
export const USE_REPEAT_TICKS = 4;

/** Custo em pontos do nível atual para o próximo, na curva salva de Blocária. */
export function xpForLevel(level: number): number {
  return 7 * (level + 1);
}

/** XP é a sobra dentro do nível, não o total acumulado. */
export function gainXp(level: number, xp: number, amount: number) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return { level, xp };
  xp += amount;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level++;
  }
  return { level, xp };
}

/** null enquanto não pode consumir. Fome e saturação em pontos. */
export function eatFood(itemId: number, elapsed: number, hunger: number, saturation: number) {
  const item = itemDef(itemId);
  if (elapsed < EAT_TICKS || !item?.food || hunger >= MAX_HUNGER) return null;
  const next = Math.min(MAX_HUNGER, hunger + item.food);
  return { hunger: next, saturation: Math.min(next, saturation + (item.saturation ?? 0)) };
}

/** Um tick. A contagem sem ar começa após gastar a reserva. */
export function stepBreathing(state: { oxygen: number; drowningTicks: number }, submerged: boolean) {
  const oxygen = submerged ? Math.max(0, state.oxygen - 1) : Math.min(OXYGEN_MAX, state.oxygen + 4);
  const elapsed = submerged && state.oxygen === 0 ? state.drowningTicks + 1 : 0;
  return { oxygen, drowningTicks: elapsed % TICK_RATE, damage: elapsed >= TICK_RATE ? 2 : 0 };
}

/** PLAYER_STATE: 20 oculta a barra; cada par de pontos corresponde a uma bolha. */
export function oxygenForHud(ticks: number): number {
  if (ticks >= OXYGEN_MAX) return 20;
  return Math.min(19, Math.ceil(Math.max(0, ticks) * 20 / OXYGEN_MAX));
}
