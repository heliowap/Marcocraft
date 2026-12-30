import { ITEM, itemDef } from './items.js';
import { capturedKind } from './species/catalog.js';
import { REACH_DISTANCE, TICK_RATE } from './constants.js';

/** Ticks até a carga cheia: 20 ÷ velocidade de ataque; a mão leva 5 (minecraft.wiki/w/Melee_attack#Attack_cooldown). */
function chargeTicks(itemId: number): number {
  return itemDef(itemId)?.meleeCooldownTicks ?? 5;
}

/**
 * Alcance em blocos, medido dos olhos à superfície da caixa.
 * Blocos: 4,5 e 5 no Criativo. Criaturas e jogadores: 3, e 5 no Criativo com item na mão.
 * minecraft.wiki/w/Breaking#Reach (a página cita 5,2 no Criativo; o pedido fixou 5) e /Melee_attack#Attack_range.
 * `touch`: quem joga por toque alcança blocos a 6, e a 12 no Criativo, como no Bedrock (mesma página). Criaturas não mudam.
 * `use`: usar o item numa criatura. A Pokébola, própria do jogo, captura a até `REACH_DISTANCE` em qualquer Modo.
 */
export function reach(creative: boolean, itemId = 0, touch = false): { block: number; entity: number; use: number } {
  const block = touch ? (creative ? 12 : 6) : creative ? 5 : 4.5;
  const entity = creative && itemId !== 0 ? 5 : 3;
  const ball = itemId === ITEM.POKEBOLA || itemId === ITEM.ESFERA_MESTRA || capturedKind(itemId) !== undefined;
  return { block, entity, use: ball ? REACH_DISTANCE : entity };
}

/** Fração da Carga de ataque, de 0 a 1, para o indicador. O dano usa meio tick a mais. */
export function attackStrength(ticks: number, itemId: number): number {
  return Math.min(1, Math.max(0, ticks / chargeTicks(itemId)));
}

/** Carga mínima para crítico, varredura e recuo de corrida. */
const SPECIAL_CHARGE = 0.848;

/**
 * Resolve um golpe. `ticks` conta desde o último golpe, bloco quebrado ou troca de item.
 *
 * - `falling`: descendo no ar, fora de água, escada e Montaria.
 * - `sprinting`: correndo sem ter gasto o recuo desta corrida.
 * - `still`: no chão, tendo andado no máximo 0,1 bloco no último tick.
 *
 * `damage` em PV antes da armadura. `wear` é o desgaste se o golpe causar dano. `kind` escolhe som e partícula.
 * minecraft.wiki/w/Melee_attack#Special_attacks e /Durability#Tool_&_weapon_durability.
 */
export function meleeAttack(ticks: number, itemId: number, state: { falling?: boolean; sprinting?: boolean; still?: boolean } = {}) {
  const item = itemDef(itemId);
  const charge = Math.min(1, Math.max(0, (ticks + 0.5) / chargeTicks(itemId)));
  const special = charge >= SPECIAL_CHARGE;
  const kind = !special ? 'weak' : state.sprinting ? 'knockback' : state.falling ? 'crit'
    : state.still && item?.tool === 'sword' ? 'sweep' : 'strong';
  return {
    kind: kind as 'weak' | 'strong' | 'knockback' | 'crit' | 'sweep',
    damage: (item?.damage ?? 1) * (0.2 + 0.8 * charge ** 2) * (kind === 'crit' ? 1.5 : 1),
    wear: item?.attackWear ?? 0,
  };
}

/** Dano da varredura nos vizinhos, em PV. */
export const SWEEP_DAMAGE = 1;

/** Efeito de `S2C.EFFECT` por tipo de golpe; o id da entidade atingida vem em seguida. */
export const HIT_EFFECT = { crit: 5, sweep: 6, knockback: 7, strong: 8, weak: 9 } as const;

/** Força do recuo comum e do acréscimo de quem corre, em blocos/tick. */
export const KNOCKBACK = 0.4;
export const SPRINT_KNOCKBACK = 0.5;

/**
 * Velocidade do alvo, em blocos/s, depois de um recuo na direção (dx, dz), que não precisa ser unitária.
 * Metade da velocidade horizontal permanece. Só quem está no chão sobe, até 8 blocos/s.
 * minecraft.wiki/w/Melee_attack#Attack_knockback.
 */
export function knockback(target: { vx: number; vy: number; vz: number; onGround: boolean }, dx: number, dz: number, strength = KNOCKBACK) {
  const push = strength * TICK_RATE, scale = push / (Math.hypot(dx, dz) || 1);
  return {
    vx: target.vx / 2 + dx * scale,
    vy: target.onGround ? Math.min(0.4 * TICK_RATE, target.vy / 2 + push) : target.vy,
    vz: target.vz / 2 + dz * scale,
  };
}

export interface HitWindow { until: number; peak: number }

/** Aumentar o dano dentro da janela não prolonga a proteção. */
export function receiveHit(previous: HitWindow | undefined, tick: number, damage: number) {
  const active = previous && tick < previous.until ? previous : undefined;
  const peak = active?.peak ?? 0;
  return {
    damage: Math.max(0, damage - peak),
    /** Só o primeiro golpe da janela empurra. */
    fresh: !active,
    window: { until: active?.until ?? tick + 10, peak: Math.max(peak, damage) },
  };
}
