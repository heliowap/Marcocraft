// Um tick da fornalha (minecraft.wiki/w/Smelting#Furnace).

import { Stack, emptyStack, isEmpty, maxStack, mkStack } from './items.js';
import { FUEL_BURN_TICKS, SMELT_TICKS, smeltResult } from './recipes.js';

export interface FurnaceState {
  slots: Stack[];     // entrada, combustível, saída
  burnTicks: number;  // ticks de fogo restantes
  burnTotal: number;  // duração do último combustível, para a chama
  cookTicks: number;  // 0 a SMELT_TICKS, para a seta
  /** Item em cozimento. Trocar a entrada recomeça o progresso. */
  cooking?: number;
  /** XP acumulado desde a última retirada da saída. */
  xp?: number;
}

/** Avança 1 tick no próprio objeto. Devolve true se algum slot mudou. */
export function stepFurnace(f: FurnaceState): boolean {
  const [input, fuel, output] = f.slots;
  const id = isEmpty(input) ? 0 : input.id;
  if (f.cooking !== id) {
    // Mundos antigos não gravavam `cooking`: o progresso deles é mantido.
    if (f.cooking !== undefined) f.cookTicks = 0;
    f.cooking = id;
  }
  f.burnTicks = Math.max(0, f.burnTicks - 1);
  const rule = id ? smeltResult(id) : null;
  if (!rule || (!isEmpty(output) && (output.id !== rule.out || output.count >= maxStack(rule.out)))) {
    f.cookTicks = 0;
    return false;
  }
  let changed = false;
  if (f.burnTicks === 0 && !isEmpty(fuel) && FUEL_BURN_TICKS[fuel.id] > 0) {
    f.burnTicks = f.burnTotal = FUEL_BURN_TICKS[fuel.id];
    f.slots[1] = less(fuel);
    changed = true;
  }
  if (f.burnTicks === 0) {
    f.cookTicks = Math.max(0, f.cookTicks - 2); // sem fogo, o progresso volta no dobro da velocidade
    return changed;
  }
  if (++f.cookTicks < SMELT_TICKS) return changed;
  f.cookTicks = 0;
  f.slots[0] = less(input);
  f.slots[2] = mkStack(rule.out, isEmpty(output) ? 1 : output.count + 1);
  f.xp = (f.xp ?? 0) + rule.xp;
  return true;
}

function less(s: Stack): Stack {
  return s.count > 1 ? { ...s, count: s.count - 1 } : emptyStack();
}
