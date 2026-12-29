import { MAX_HEALTH, MAX_HUNGER, OXYGEN_MAX, TICK_RATE } from './constants.js';
import { itemDef } from './items.js';

export const EAT_TICKS = 32;
export const USE_REPEAT_TICKS = 4;

/** Pontos do nível atual para o próximo (minecraft.wiki/w/Experience#Leveling_up). */
export function xpForLevel(level: number): number {
  return level <= 15 ? 2 * level + 7 : level <= 30 ? 5 * level - 38 : 9 * level - 158;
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

/** Pontos soltos ao morrer: 7 por nível, no máximo 100 (minecraft.wiki/w/Experience). */
export function xpOnDeath(level: number): number {
  return Math.min(100, 7 * level);
}

/** null enquanto não pode consumir. Fome e saturação em pontos. No Criativo come de barriga cheia. */
export function eatFood(itemId: number, elapsed: number, hunger: number, saturation: number, creative = false) {
  const item = itemDef(itemId);
  if (elapsed < EAT_TICKS || !item?.food || (hunger >= MAX_HUNGER && !creative)) return null;
  const next = Math.min(MAX_HUNGER, hunger + item.food);
  return { hunger: next, saturation: Math.min(next, saturation + (item.saturation ?? 0)) };
}

/**
 * Exaustão por ação (minecraft.wiki/w/Hunger#Energy-intensive_actions).
 * `swim` e `sprint` são por bloco percorrido; as demais, por ocorrência.
 */
export const EXHAUSTION = {
  swim: 0.01, sprint: 0.1, jump: 0.05, sprintJump: 0.2, mine: 0.005, attack: 0.1, hurt: 0.1, heal: 6,
} as const;

export interface HungerState {
  hunger: number;
  saturation: number;
  exhaustion: number;
  /** Ticks desde a última cura ou o último dano de fome. */
  foodTicks: number;
}

/**
 * Um tick de fome em Sobrevivência. Some antes em `exhaustion` o que o jogador gastou.
 * `difficulty`: 0 pacífico, 1 fácil, 2 normal, 3 difícil. `heal` e `damage` em PV; o dano ignora armadura.
 * minecraft.wiki/w/Hunger#Natural_regeneration, #Saturation_boost, #Starvation, #Exhaustion e #Internal_variables.
 */
export function stepHunger(state: HungerState, health: number, difficulty: 0 | 1 | 2 | 3) {
  let { hunger, saturation, exhaustion, foodTicks } = state;
  let heal = 0, damage = 0;
  if (exhaustion >= 4) {
    exhaustion -= 4;
    if (saturation > 0) saturation = Math.max(0, saturation - 1);
    else if (difficulty > 0) hunger = Math.max(0, hunger - 1);
  }
  const hurt = health > 0 && health < MAX_HEALTH;
  const boost = hurt && hunger >= MAX_HUNGER && saturation > 0;
  if (!boost && !(hurt && hunger >= 18) && hunger > 0) foodTicks = 0;
  else if (++foodTicks >= (boost ? 10 : 80)) {
    foodTicks = 0;
    if (boost) {
      const spent = Math.min(EXHAUSTION.heal, saturation);
      heal = spent / EXHAUSTION.heal;
      exhaustion += spent;
    } else if (hunger > 0) {
      heal = 1;
      exhaustion += EXHAUSTION.heal;
    } else if (health > 10 || difficulty === 3 || (difficulty === 2 && health > 1)) damage = 1;
  }
  return { state: { hunger, saturation, exhaustion, foodTicks }, heal, damage };
}

/** Ar recuperado por tick: uma bolha (30 ticks de ar) a cada 4 ticks (minecraft.wiki/w/Damage#Drowning). */
const AIR_REFILL = OXYGEN_MAX / 10 / 4;

/** Um tick. A contagem sem ar começa após gastar a reserva. */
export function stepBreathing(state: { oxygen: number; drowningTicks: number }, submerged: boolean) {
  const oxygen = submerged ? Math.max(0, state.oxygen - 1) : Math.min(OXYGEN_MAX, state.oxygen + AIR_REFILL);
  const elapsed = submerged && state.oxygen === 0 ? state.drowningTicks + 1 : 0;
  return { oxygen, drowningTicks: elapsed % TICK_RATE, damage: elapsed >= TICK_RATE ? 2 : 0 };
}

/** PLAYER_STATE: 20 oculta a barra; cada par de pontos corresponde a uma bolha. */
export function oxygenForHud(ticks: number): number {
  if (ticks >= OXYGEN_MAX) return 20;
  return Math.min(19, Math.ceil(Math.max(0, ticks) * 20 / OXYGEN_MAX));
}
