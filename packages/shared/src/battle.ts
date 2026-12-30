// Duelos entre o ocupante de uma Esfera e uma criatura selvagem, e as linhas de evolução.
// As fórmulas de PV e dano são próprias da batalha: não usam os PV físicos das criaturas no Mundo.

import { MOB } from './mobs.js';
import { speciesByKind } from './species/catalog.js';

export const BATTLE = { ATTACK: 0, DEFEND: 1, SPECIAL: 2, FLEE: 3 } as const;
export type BattleAction = 0 | 1 | 2 | 3;

export const BATTLE_RESULT = { ACTIVE: 0, WIN: 1, LOSS: 2, FLED: 3, ABORTED: 4 } as const;
export type BattleResult = 0 | 1 | 2 | 3 | 4;

/** Alcance em blocos para iniciar e manter um duelo. */
export const BATTLE_DISTANCE = 5;
/** Usos do golpe especial por duelo. */
export const BATTLE_SPECIAL_USES = 2;
/** Ticks sem ação antes de o duelo ser abandonado. */
export const BATTLE_IDLE_TICKS = 20 * 20;
/** Intervalo mínimo antes de desafiar de novo a mesma criatura. */
export const BATTLE_TARGET_COOLDOWN_TICKS = 20 * 30;
/** Tempo de simulação ativa para uma criatura selvagem mudar de forma. */
export const MATURITY_TICKS = 12000;
/** Intervalo entre tentativas de evolução em campo quando o espaço está ocupado. */
export const EVOLVE_RETRY_TICKS = 20;

export type BattleType = 'electric' | 'grass' | 'fire' | 'water' | 'bug' | 'normal';

export interface BattleSpecies {
  hp: number;
  attack: number;
  defense: number;
  type: BattleType;
}

/** Valores próprios de duelo. Finais e lendárias são mais fortes, mas batalham como as demais. */
export const BATTLE_SPECIES: Readonly<Record<number, BattleSpecies>> = {
  [MOB.VUVU]: { hp: 26, attack: 8, defense: 4, type: 'electric' },
  [MOB.BUVANA]: { hp: 28, attack: 7, defense: 5, type: 'grass' },
  [MOB.PINPIM]: { hp: 24, attack: 7, defense: 4, type: 'fire' },
  [MOB.FOFAO]: { hp: 28, attack: 7, defense: 5, type: 'water' },
  [MOB.LAMBARI]: { hp: 48, attack: 11, defense: 8, type: 'water' },
  [MOB.PIRRE]: { hp: 46, attack: 12, defense: 7, type: 'fire' },
  [MOB.LUVAR]: { hp: 24, attack: 7, defense: 4, type: 'normal' },
  [MOB.GELURSO]: { hp: 46, attack: 11, defense: 8, type: 'water' },
  [MOB.TECENHO]: { hp: 22, attack: 6, defense: 4, type: 'bug' },
  [MOB.PORCAO]: { hp: 34, attack: 9, defense: 6, type: 'fire' },
  [MOB.BRASILHA]: { hp: 50, attack: 12, defense: 8, type: 'electric' },
  [MOB.CAPIVARA]: { hp: 42, attack: 10, defense: 7, type: 'grass' },
};

const STRONG: Readonly<Record<BattleType, readonly BattleType[]>> = {
  fire: ['grass', 'bug'],
  grass: ['water'],
  water: ['fire'],
  electric: ['water'],
  bug: ['grass'],
  normal: [],
};

/** Vantagem moderada: 1,25 contra o tipo fraco, 0,8 contra o forte, 1 nos demais pares. */
export function battleTypeMultiplier(attack: BattleType, defense: BattleType): number {
  if (STRONG[attack].includes(defense)) return 1.25;
  if (STRONG[defense].includes(attack)) return 0.8;
  return 1;
}

const BATTLE_TYPE_BY_POKEMON: Readonly<Record<string, BattleType>> = {
  Electric: 'electric', Grass: 'grass', Fire: 'fire', Water: 'water', Ice: 'water', Bug: 'bug',
};
const clampStat = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/**
 * Valores de duelo das espécies do catálogo: os 12 legados mantêm a tabela manual;
 * as 1013 novas derivam dos stats oficiais e reduzem os 18 tipos aos 6 de duelo
 * (primeiro tipo mapeado, depois o secundário; os demais viram `normal`).
 * Faixas observáveis: PV 22–64, ataque 4–20, defesa 2–16.
 */
export function battleStats(kind: number): BattleSpecies | undefined {
  const legacy = BATTLE_SPECIES[kind];
  if (legacy) return legacy;
  const species = speciesByKind(kind);
  if (!species) return undefined;
  const { hp, atk, def, spa } = species.stats;
  const type = species.types.map(t => BATTLE_TYPE_BY_POKEMON[t]).find((t): t is BattleType => t !== undefined) ?? 'normal';
  return {
    hp: clampStat(Math.round(hp / 3.2) + 14, 22, 64),
    attack: clampStat(Math.round(Math.max(atk, spa) / 7) + 2, 4, 20),
    defense: clampStat(Math.round(def / 8) + 2, 2, 16),
    type,
  };
}

/** Próxima forma da linha, ou undefined nas finais, lendárias e fora do catálogo. */
export const EVOLUTION_NEXT: Readonly<Partial<Record<number, number>>> = {
  [MOB.PINPIM]: MOB.PORCAO,
  [MOB.PORCAO]: MOB.PIRRE,
  [MOB.BUVANA]: MOB.CAPIVARA,
  [MOB.FOFAO]: MOB.GELURSO,
};

export function nextForm(kind: number): number | undefined {
  const next = EVOLUTION_NEXT[kind];
  return next !== undefined && BATTLE_SPECIES[next] ? next : undefined;
}

/** Fração de vida conservada ao trocar de forma; sempre dentro de [1, novoMáximo] para quem está vivo. */
export function evolvedHealth(health: number, oldMax: number, newMax: number): number {
  const fraction = oldMax > 0 ? Math.max(0, Math.min(1, health / oldMax)) : 1;
  return Math.max(1, Math.min(newMax, Math.round(fraction * newMax)));
}

function damageOf(attacker: number, defender: number, power: number, guard = false): number {
  const a = battleStats(attacker)!, d = battleStats(defender)!;
  const raw = (a.attack / (a.attack + d.defense * 0.6)) * 16 * power * battleTypeMultiplier(a.type, d.type);
  const damage = Math.max(1, Math.round(raw));
  return guard ? Math.max(1, Math.round(damage * 0.5)) : damage;
}

export interface DuelState {
  enemyId: number;
  allyKind: number;
  enemyKind: number;
  allyHp: number;
  allyMax: number;
  enemyHp: number;
  enemyMax: number;
  specialLeft: number;
  turn: number;
  result: BattleResult;
}

export function createDuel(allyKind: number, enemyKind: number, enemyId = 0): DuelState | null {
  const ally = battleStats(allyKind), enemy = battleStats(enemyKind);
  if (!ally || !enemy) return null;
  return {
    enemyId, allyKind, enemyKind,
    allyHp: ally.hp, allyMax: ally.hp,
    enemyHp: enemy.hp, enemyMax: enemy.hp,
    specialLeft: BATTLE_SPECIAL_USES, turn: 1, result: BATTLE_RESULT.ACTIVE,
  };
}

export interface DuelStep {
  state: DuelState;
  ok: boolean;
  feedback: string;
}

/**
 * Resolve a ação do jogador e a resposta automática do oponente vivo. Uma ação aceita gasta um turno;
 * ações inválidas ou depois do fim não mudam o estado nem gastam turno.
 */
export function duelAction(current: DuelState, action: number): DuelStep {
  if (current.result !== BATTLE_RESULT.ACTIVE) return { state: current, ok: false, feedback: '' };
  if (action < BATTLE.ATTACK || action > BATTLE.FLEE || !Number.isInteger(action)) {
    return { state: current, ok: false, feedback: 'Ação desconhecida.' };
  }
  if (action === BATTLE.FLEE) {
    return {
      state: { ...current, result: BATTLE_RESULT.FLED },
      ok: true,
      feedback: 'Você fugiu do duelo.',
    };
  }
  if (action === BATTLE.SPECIAL && current.specialLeft <= 0) {
    return { state: current, ok: false, feedback: 'O golpe especial já foi usado neste duelo.' };
  }

  const next: DuelState = { ...current, turn: current.turn + 1 };
  const parts: string[] = [];

  if (action === BATTLE.DEFEND) {
    // Primeiro a guarda: o golpe do oponente bate mais fraco.
    const taken = damageOf(next.enemyKind, next.allyKind, 1, true);
    next.allyHp = Math.max(0, next.allyHp - taken);
    parts.push(`Você se defendeu e recebeu ${taken} de dano.`);
    if (next.allyHp <= 0) {
      next.result = BATTLE_RESULT.LOSS;
      parts.push('Seu aliado não resistiu.');
      return { state: next, ok: true, feedback: parts.join(' ') };
    }
    const counter = damageOf(next.allyKind, next.enemyKind, 0.65);
    next.enemyHp = Math.max(0, next.enemyHp - counter);
    parts.push(`Contra-ataque: ${counter} de dano.`);
    if (next.enemyHp <= 0) {
      next.result = BATTLE_RESULT.WIN;
      parts.push('Vitória!');
    }
    return { state: next, ok: true, feedback: parts.join(' ') };
  }

  const special = action === BATTLE.SPECIAL;
  if (special) next.specialLeft = Math.max(0, next.specialLeft - 1);
  const dealt = damageOf(next.allyKind, next.enemyKind, special ? 1.65 : 1);
  next.enemyHp = Math.max(0, next.enemyHp - dealt);
  parts.push(`${special ? 'Golpe especial' : 'Ataque'} causou ${dealt} de dano.`);
  if (next.enemyHp <= 0) {
    next.result = BATTLE_RESULT.WIN;
    parts.push('Vitória!');
    return { state: next, ok: true, feedback: parts.join(' ') };
  }

  const taken = damageOf(next.enemyKind, next.allyKind, 1);
  next.allyHp = Math.max(0, next.allyHp - taken);
  parts.push(`O oponente revidou: ${taken} de dano.`);
  if (next.allyHp <= 0) {
    next.result = BATTLE_RESULT.LOSS;
    parts.push('Seu aliado não resistiu.');
  }
  return { state: next, ok: true, feedback: parts.join(' ') };
}
