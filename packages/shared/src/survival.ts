import { OXYGEN_MAX, TICK_RATE } from './constants.js';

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
