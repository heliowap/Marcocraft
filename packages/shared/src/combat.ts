import { itemDef } from './items.js';

/** Fração da Carga de ataque, de 0 a 1. */
export function attackStrength(ticks: number, itemId: number): number {
  const item = itemDef(itemId);
  const duration = item?.meleeCooldownTicks ?? 5;
  return Math.min(1, Math.max(0, ticks / duration));
}

export function meleeAttack(ticks: number, itemId: number) {
  const item = itemDef(itemId);
  const strength = attackStrength(ticks, itemId);
  return {
    damage: (item?.damage ?? 1) * (0.2 + 0.8 * strength ** 2),
    wear: !!item?.damage && !!item.durability,
  };
}

export interface HitWindow { until: number; peak: number }

/** Impulso de Blocária em blocos por segundo. */
export function knockback(target: { x: number; z: number }, from: { x: number; z: number }) {
  const dx = target.x - from.x, dz = target.z - from.z;
  const scale = 6 / (Math.hypot(dx, dz) || 1);
  return { x: dx * scale, y: 3, z: dz * scale };
}

/** Aumentar o dano dentro da janela não prolonga a proteção. */
export function receiveHit(previous: HitWindow | undefined, tick: number, damage: number) {
  const active = previous && tick < previous.until ? previous : undefined;
  const peak = active?.peak ?? 0;
  return {
    damage: Math.max(0, damage - peak),
    window: { until: active?.until ?? tick + 10, peak: Math.max(peak, damage) },
  };
}
