// Spawn natural data-driven (F3a): tabela ponderada das 1025 espécies para o tema Pokémon,
// índice por bioma/ambiente/hora com amostragem O(log n) e tetos observáveis.
//
// Fronteira F3a × F3b (docs/spawn.md): aqui ficam tabela, seleção, posicionamento inicial
// (via helpers puros de habitat.ts: groundAt, roomy, swimmableVolume), tetos, dificuldade e
// dimensão. Movimento (swim/hover), IA, drops/economia e combate ficam em
// entities.ts/habitat.ts/mobs.ts/battle.ts (F3b).

import {
  BIOMES, CHUNK_X, CHUNK_Y, CHUNK_Z, SEA_LEVEL, SPECIES, SPECIES_BY_KIND, MOBS,
  isCollidable, isFluid, isMobEligible, isNetherX,
  type MobDef, type Species, type SpawnGroup, type WorldGetBlock, type WorldTheme,
} from '@marcocraft/shared';
import { groundAt, roomy, swimmableVolume } from './habitat.js';

export type SpawnPlacement = 'land' | 'water' | 'air';
export type SpawnDifficulty = 0 | 1 | 2 | 3;

/** Tentativa de spawn de cada jogador a cada 80 ticks (4 s), como no legado. */
export const SPAWN_ATTEMPT_INTERVAL = 80;
/** Anel horizontal da tentativa, em blocos, igual ao legado (24 a 80). */
export const SPAWN_MIN_RADIUS = 24, SPAWN_MAX_RADIUS = 80;
/** Raio do teto local por jogador (era o raio de 128 da contagem antiga). */
export const SPAWN_LOCAL_RADIUS = 128;
/** Tentativas de coluna por jogador, de espécie por coluna e de altura na água. */
export const SPAWN_SPOT_TRIES = 12, SPAWN_SPECIES_TRIES = 4, SPAWN_WATER_TRIES = 4;
/** Teto de rejeições de grupo cheio/amostra antes de desistir da tentativa. */
export const SPAWN_PICK_TRIES = 8;
/** Escurecimento do céu noturno (15 → 4), no mesmo espírito do Minecraft (11 níveis). */
export const NIGHT_SKY_DARKEN = 11;

/** Tetos de selvagens por jogador (raio 128) e globais. Pacifico não gera nada. */
export interface SpawnCaps { land: number; water: number; air: number; rare: number; global: number }

/**
 * Regras numéricas observáveis (valores próprios, documentados em docs/spawn.md):
 * - fácil: metade dos grupos comuns, nenhuma lendária/mítica, teto global 48;
 * - normal: 16 terrestres, 6 aquáticos, 4 voadores, 1 lendária/mítica, global 96;
 * - difícil: 20/8/5/2 e global 120.
 * O teto local vale para cada jogador vivo (raio 128) e é conferido também nos jogadores
 * vizinhos do ponto de nascimento, para que sobreposição não multiplique a densidade.
 */
export const SPAWN_CAPS: Readonly<Record<SpawnDifficulty, SpawnCaps>> = {
  0: { land: 0, water: 0, air: 0, rare: 0, global: 0 },
  1: { land: 8, water: 3, air: 2, rare: 0, global: 48 },
  2: { land: 16, water: 6, air: 4, rare: 1, global: 96 },
  3: { land: 20, water: 8, air: 5, rare: 2, global: 120 },
};

/** Peso das hostis por dificuldade (fácil atenua, difícil reforça); em pacífico não nascem. */
export const HOSTILE_WEIGHT_MULTIPLIER: Readonly<Record<SpawnDifficulty, number>> = {
  0: 0, 1: 0.5, 2: 1, 3: 1.5,
};

export function spawnCaps(difficulty: SpawnDifficulty): SpawnCaps {
  return SPAWN_CAPS[difficulty];
}

export function placementOf(species: Species): SpawnPlacement {
  return species.spawn.water ? 'water' : species.spawn.air ? 'air' : 'land';
}

/** Filtro único de quem entra na tabela: mundo Pokémon, concluída, perfil ligado e coerente. */
export function isSpawnEligible(species: Species, theme: WorldTheme): boolean {
  if (theme !== 'pokemon') return false;
  const p = species.spawn;
  return species.done && p.enabled && Number.isFinite(p.weight) && p.weight > 0 &&
    isMobEligible(species.kind, theme) &&
    p.biomes.length > 0 &&
    p.biomes.every(b => Number.isInteger(b) && b >= 0 && b < BIOMES.length) &&
    p.minY >= 0 && p.maxY <= CHUNK_Y && p.minY <= p.maxY &&
    p.minLight >= 0 && p.maxLight <= 15 && p.minLight <= p.maxLight;
}

/** Luz efetiva para o perfil: luz de bloco ou céu descontado à noite (4 no céu aberto). */
export function effectiveLight(light: { sky: number; blk: number }, night: boolean): number {
  const sky = Math.max(0, light.sky - (night ? NIGHT_SKY_DARKEN : 0));
  return Math.max(light.blk, sky);
}

export interface SpawnEnv {
  biome: number;
  placement: SpawnPlacement;
  y: number;
  light: number;
  night: boolean;
}

/** Confere todos os campos do SpeciesSpawnProfile contra um ponto/hora/luz controlados. */
export function profileAllows(species: Species, env: SpawnEnv): boolean {
  const p = species.spawn;
  if (!p.enabled) return false;
  if (!p.biomes.includes(env.biome)) return false;
  if (placementOf(species) !== env.placement) return false;
  if (p.time === 'day' && env.night) return false;
  if (p.time === 'night' && !env.night) return false;
  if (env.y < p.minY || env.y > p.maxY) return false;
  if (env.light < p.minLight || env.light > p.maxLight) return false;
  return true;
}

export function speciesCanSpawnAt(species: Species, env: SpawnEnv, theme: WorldTheme = 'pokemon'): boolean {
  return isSpawnEligible(species, theme) && profileAllows(species, env);
}

export interface SpawnEntry {
  species: Species;
  kind: number;
  weight: number;
  group: SpawnGroup;
}

export interface SpawnQuery {
  biome: number;
  placement: SpawnPlacement;
  night: boolean;
  difficulty: SpawnDifficulty;
}

interface Bucket {
  entries: SpawnEntry[];
  prefixes: number[][];
  totals: number[];
}

const bucketKey = (biome: number, placement: SpawnPlacement, night: boolean): string =>
  `${biome}|${placement}|${night ? 'night' : 'day'}`;

/**
 * Índice imutável: cada bioma/ambiente/hora tem sua lista ponderada com soma prefixada.
 * A dificuldade só altera o peso das hostis (prefixos pré-calculados para 1, 2 e 3),
 * então cada amostragem é uma busca binária O(log n), sem varrer o catálogo.
 */
export class SpawnTable {
  readonly theme: WorldTheme;
  private readonly buckets = new Map<string, Bucket>();
  private readonly eligible: Species[] = [];

  constructor(species: readonly Species[] = SPECIES, theme: WorldTheme = 'pokemon') {
    this.theme = theme;
    if (theme !== 'pokemon') return;
    for (const s of species) {
      if (!isSpawnEligible(s, theme)) continue;
      this.eligible.push(s);
      const placement = placementOf(s);
      const nights = s.spawn.time === 'any' ? [false, true] : [s.spawn.time === 'night'];
      for (const biome of s.spawn.biomes) {
        for (const night of nights) {
          const key = bucketKey(biome, placement, night);
          let bucket = this.buckets.get(key);
          if (!bucket) {
            bucket = { entries: [], prefixes: [[], [], [], []], totals: [0, 0, 0, 0] };
            this.buckets.set(key, bucket);
          }
          bucket.entries.push({ species: s, kind: s.kind, weight: s.spawn.weight, group: s.spawn.group });
        }
      }
    }
    for (const bucket of this.buckets.values()) this.finalize(bucket);
  }

  private finalize(bucket: Bucket): void {
    for (let d = 1; d <= 3; d++) {
      const prefix = [0];
      let sum = 0;
      for (const e of bucket.entries) {
        const category = MOBS[e.kind]?.category ?? e.species.category;
        const hostile = this.theme === 'pokemon' && category === 'hostile';
        const weight = e.weight * (hostile ? HOSTILE_WEIGHT_MULTIPLIER[d as SpawnDifficulty] : 1);
        sum += weight;
        prefix.push(sum);
      }
      bucket.prefixes[d] = prefix;
      bucket.totals[d] = sum;
    }
  }

  /** Espécies que entraram no índice (todas `done && spawn.enabled` no tema Pokémon). */
  get eligibleSpecies(): readonly Species[] { return this.eligible; }
  get speciesCount(): number { return this.eligible.length; }

  entries(query: Pick<SpawnQuery, 'biome' | 'placement' | 'night'>): readonly SpawnEntry[] {
    return this.buckets.get(bucketKey(query.biome, query.placement, query.night))?.entries ?? [];
  }

  totalWeight(query: SpawnQuery): number {
    if (this.theme !== 'pokemon' || query.difficulty === 0) return 0;
    const bucket = this.buckets.get(bucketKey(query.biome, query.placement, query.night));
    return bucket ? bucket.totals[query.difficulty] ?? 0 : 0;
  }

  /**
   * Sorteia uma espécie ponderada no balde bioma/ambiente/hora/dificuldade.
   * `accept` permite rejeitar grupos sem vaga; até SPAWN_PICK_TRIES sorteios.
   */
  sample(query: SpawnQuery, rng: () => number = Math.random, accept?: (entry: SpawnEntry) => boolean): SpawnEntry | undefined {
    if (query.difficulty === 0 || this.theme !== 'pokemon') return undefined;
    const bucket = this.buckets.get(bucketKey(query.biome, query.placement, query.night));
    if (!bucket) return undefined;
    const entries = bucket.entries;
    const prefix = bucket.prefixes[query.difficulty];
    const total = bucket.totals[query.difficulty];
    if (!entries.length || !prefix || !(total > 0)) return undefined;
    const tries = accept ? SPAWN_PICK_TRIES : 1;
    for (let t = 0; t < tries; t++) {
      const roll = rng() * total;
      let lo = 0, hi = entries.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (roll < prefix[mid + 1]) hi = mid;
        else lo = mid + 1;
      }
      const entry = entries[lo];
      if (entry && (!accept || accept(entry))) return entry;
    }
    return undefined;
  }
}

/** Tabela padrão do tema Pokémon (construída uma vez a partir do catálogo F1). */
export const POKEMON_SPAWN_TABLE = new SpawnTable(SPECIES, 'pokemon');

export function spawnTableFor(theme: WorldTheme): SpawnTable | undefined {
  return theme === 'pokemon' ? POKEMON_SPAWN_TABLE : undefined;
}

// ---- contagem de selvagens e tetos ---------------------------------------

export type GroupCounts = Record<SpawnGroup, number>;
export const SPAWN_GROUPS: readonly SpawnGroup[] = ['land', 'water', 'air', 'rare'];

export function emptyGroupCounts(): GroupCounts {
  return { land: 0, water: 0, air: 0, rare: 0 };
}

export interface WildMobLike {
  kind: number;
  x: number;
  z: number;
  def?: Pick<MobDef, 'aquatic' | 'flying' | 'legendary' | 'mythical'>;
  dead?: boolean;
  kept?: boolean;
  tameOwner?: string;
}

/** Só criaturas vivas e selvagens contam: itens/orbes/flechas e kept/domesticados ficam fora. */
export function isWildMob(e: Pick<WildMobLike, 'def' | 'dead' | 'kept' | 'tameOwner'>): boolean {
  return !!e.def && !e.dead && !e.kept && !e.tameOwner;
}

export function spawnGroupOf(kind: number, def?: Pick<MobDef, 'aquatic' | 'flying' | 'legendary' | 'mythical'>): SpawnGroup {
  const sp = SPECIES_BY_KIND.get(kind);
  if (sp && sp.done && sp.spawn.enabled) return sp.spawn.group;
  if (def?.legendary || def?.mythical) return 'rare';
  if (def?.aquatic) return 'water';
  if (def?.flying) return 'air';
  return 'land';
}

export interface PlayerPoint { id: number; x: number; z: number }

export interface WildCounts {
  global: number;
  perPlayer: Map<number, GroupCounts>;
}

export function collectWildCounts(entities: Iterable<WildMobLike>, players: readonly PlayerPoint[]): WildCounts {
  const counts: WildCounts = { global: 0, perPlayer: new Map() };
  for (const p of players) counts.perPlayer.set(p.id, emptyGroupCounts());
  const r2 = SPAWN_LOCAL_RADIUS * SPAWN_LOCAL_RADIUS;
  for (const e of entities) {
    if (!isWildMob(e)) continue;
    counts.global++;
    const group = spawnGroupOf(e.kind, e.def);
    for (const p of players) {
      const dx = e.x - p.x, dz = e.z - p.z;
      if (dx * dx + dz * dz < r2) counts.perPlayer.get(p.id)![group]++;
    }
  }
  return counts;
}

export function recordWildCount(
  counts: WildCounts, group: SpawnGroup, x: number, z: number, players: readonly PlayerPoint[],
): void {
  counts.global++;
  const r2 = SPAWN_LOCAL_RADIUS * SPAWN_LOCAL_RADIUS;
  for (const p of players) {
    const dx = x - p.x, dz = z - p.z;
    if (dx * dx + dz * dz < r2) counts.perPlayer.get(p.id)![group]++;
  }
}

/** O ponto pode receber mais um selvagem do grupo sem estourar nenhum teto local/global? */
export function withinSpawnCaps(
  counts: WildCounts, players: readonly PlayerPoint[], x: number, z: number, group: SpawnGroup, caps: SpawnCaps,
): boolean {
  if (counts.global >= caps.global) return false;
  if (!(caps[group] > 0)) return false;
  const r2 = SPAWN_LOCAL_RADIUS * SPAWN_LOCAL_RADIUS;
  for (const p of players) {
    const dx = x - p.x, dz = z - p.z;
    if (dx * dx + dz * dz >= r2) continue;
    const c = counts.perPlayer.get(p.id);
    if ((c ? c[group] : 0) >= caps[group]) return false;
  }
  return true;
}

// ---- posicionamento inicial ----------------------------------------------

export interface SpawnWorld {
  get(cx: number, cz: number): { biomes: Uint8Array; heights: Uint8Array } | null | undefined;
  lightAt(x: number, y: number, z: number): { sky: number; blk: number };
}

export interface PlanSpawnParams {
  world: SpawnWorld;
  get: WorldGetBlock;
  table: SpawnTable;
  players: readonly PlayerPoint[];
  player: PlayerPoint;
  counts: WildCounts;
  caps: SpawnCaps;
  difficulty: SpawnDifficulty;
  night: boolean;
  rng: () => number;
}

export interface SpawnPlan {
  kind: number;
  x: number;
  y: number;
  z: number;
  group: SpawnGroup;
  placement: SpawnPlacement;
}

/**
 * Uma tentativa de nascimento ao redor de `player` no tema Pokémon.
 * Escolhe coluna carregada no anel 24–80, decide o ambiente físico disponível
 * (terra seca / coluna d'água / ar) ponderado pelo índice, sorteia a espécie no
 * balde bioma+ambiente+hora e só devolve posição que passa no perfil, luz e tetos.
 */
export function planPokemonSpawn(params: PlanSpawnParams): SpawnPlan | undefined {
  const { world, get, table, players, player, counts, caps, difficulty, night, rng } = params;
  if (difficulty === 0 || counts.global >= caps.global) return undefined;
  // Dimensão: a tabela Pokémon só existe na superfície; no Nether não há spawn natural.
  if (isNetherX(Math.floor(player.x))) return undefined;
  for (let spot = 0; spot < SPAWN_SPOT_TRIES; spot++) {
    if (counts.global >= caps.global) return undefined;
    const angle = rng() * Math.PI * 2;
    const radius = SPAWN_MIN_RADIUS + rng() * (SPAWN_MAX_RADIUS - SPAWN_MIN_RADIUS);
    const wx = Math.floor(player.x + Math.cos(angle) * radius);
    const wz = Math.floor(player.z + Math.sin(angle) * radius);
    // Política de dimensão: a tabela Pokémon só nasce na superfície (x < NETHER_X).
    if (isNetherX(wx)) continue;
    const cx = Math.floor(wx / CHUNK_X), cz = Math.floor(wz / CHUNK_Z);
    const chunk = world.get(cx, cz);
    if (!chunk) continue;
    const lx = ((wx % CHUNK_X) + CHUNK_X) % CHUNK_X;
    const lz = ((wz % CHUNK_Z) + CHUNK_Z) % CHUNK_Z;
    const biome = chunk.biomes[lz * CHUNK_X + lx];
    const ground = groundAt(world, wx, wz);
    if (ground === undefined) continue;
    const surface = get(wx, ground, wz);
    const above = get(wx, ground + 1, wz);
    const dry = isCollidable(surface) && isFluid(above) === null;
    const waterColumn = ground < SEA_LEVEL && isFluid(above) === 'water';

    const options: Array<{ placement: SpawnPlacement; total: number }> = [];
    for (const placement of ['land', 'water', 'air'] as const) {
      if (placement === 'land' && !dry) continue;
      if (placement === 'water' && !waterColumn) continue;
      const total = table.totalWeight({ biome, placement, night, difficulty });
      if (total > 0) options.push({ placement, total });
    }
    if (!options.length) continue;
    let sum = 0;
    for (const o of options) sum += o.total;
    let roll = rng() * sum;
    let placement: SpawnPlacement = options[options.length - 1].placement;
    for (const o of options) {
      roll -= o.total;
      if (roll < 0) { placement = o.placement; break; }
    }

    const x = wx + 0.5, z = wz + 0.5;
    const query: SpawnQuery = { biome, placement, night, difficulty };
    for (let k = 0; k < SPAWN_SPECIES_TRIES; k++) {
      const entry = table.sample(query, rng, e => withinSpawnCaps(counts, players, x, z, e.group, caps));
      if (!entry) break;
      const species = entry.species;
      const def = MOBS[entry.kind];
      if (!def) continue;
      let y: number | undefined;
      if (placement === 'land') {
        y = ground + 1;
        if (!roomy(get, x, y, z, def)) continue;
      } else if (placement === 'water') {
        const lo = Math.max(ground + 1, species.spawn.minY);
        const hi = Math.min(species.spawn.maxY, SEA_LEVEL + 1 - def.height - 0.01);
        if (!(hi >= lo)) continue;
        for (let t = 0; t < SPAWN_WATER_TRIES; t++) {
          const cy = lo + rng() * (hi - lo);
          if (swimmableVolume(get, x, cy, z, def.width, def.height)) { y = cy; break; }
        }
        if (y === undefined) continue;
      } else {
        const base = waterColumn ? Math.max(ground + 1, SEA_LEVEL + 1) : ground + 1;
        const lo = Math.max(base, species.spawn.minY);
        const hi = Math.min(species.spawn.maxY, CHUNK_Y - def.height - 1);
        if (!(hi >= lo)) continue;
        y = lo + rng() * Math.min(3, hi - lo);
        if (!roomy(get, x, y, z, def)) continue;
      }
      const light = effectiveLight(world.lightAt(wx, Math.floor(y), wz), night);
      if (!speciesCanSpawnAt(species, { biome, placement, y, light, night })) continue;
      if (!withinSpawnCaps(counts, players, x, z, entry.group, caps)) continue;
      return { kind: entry.kind, x, y, z, group: entry.group, placement };
    }
  }
  return undefined;
}

/** RNG determinístico (mulberry32) para testes de spawn reproduzíveis. */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
