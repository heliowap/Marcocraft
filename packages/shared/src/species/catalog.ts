// Catálogo único das 1025 espécies canônicas (dados do PokemonDB + ajustes dos lotes).
// Sem imports de itens ou mobs: itens e mobs dependem deste módulo, nunca o contrário.

import { BASE_ROWS, SPECIAL_COUNTS, type BaseRow } from './generated.js';
import type {
  BaseSpecies, Species, SpeciesTuning, PokemonType, Rarity, SpeciesPalette,
  BodyPlan, Archetype, MobCategory, SpeciesVoicePreset, SpeciesSpawnProfile,
} from './types.js';
import { B01 } from './b01.js';
import { B02 } from './b02.js';
import { B03 } from './b03.js';
import { B04 } from './b04.js';
import { B05 } from './b05.js';
import { B06 } from './b06.js';
import { B07 } from './b07.js';
import { B08 } from './b08.js';
import { B09 } from './b09.js';
import { B10 } from './b10.js';
import { B11 } from './b11.js';
import { B12 } from './b12.js';
import { B13 } from './b13.js';
import { B14 } from './b14.js';
import { B15 } from './b15.js';
import { B16 } from './b16.js';
import { B17 } from './b17.js';
import { B18 } from './b18.js';
import { B19 } from './b19.js';
import { B20 } from './b20.js';
import { B21 } from './b21.js';
import { B22 } from './b22.js';
import { B23 } from './b23.js';
import { B24 } from './b24.js';
import { B25 } from './b25.js';
import { B26 } from './b26.js';
import { B27 } from './b27.js';
import { B28 } from './b28.js';
import { B29 } from './b29.js';
import { B30 } from './b30.js';
import { B31 } from './b31.js';
import { B32 } from './b32.js';

export const SPECIES_COUNT = 1025;
export const SPECIES_NEW_COUNT = 1013;
export const LEGACY_SPECIES_COUNT = 12;
export const FIRST_NEW_KIND = 1001;
export const LAST_NEW_KIND = 2025;
export const FUTURE_FORM_KIND_MIN = 3001;
export const FUTURE_FORM_KIND_MAX = 5000;
export const POKEBALL_ITEM_ID = 1600;
export const MASTER_BALL_ITEM_ID = 1599;
export const BALL_ID_MAX = POKEBALL_ITEM_ID + FUTURE_FORM_KIND_MAX; // 6600

const TUNING: readonly SpeciesTuning[] = [
  ...B01, ...B02, ...B03, ...B04, ...B05, ...B06, ...B07, ...B08,
  ...B09, ...B10, ...B11, ...B12, ...B13, ...B14, ...B15, ...B16,
  ...B17, ...B18, ...B19, ...B20, ...B21, ...B22, ...B23, ...B24,
  ...B25, ...B26, ...B27, ...B28, ...B29, ...B30, ...B31, ...B32,
];

export interface LegacySpeciesInfo { kind: number; classicName: string }

/** As 12 espécies que já existiam: o kind continua o dos mobs originais. */
export const LEGACY_SPECIES: ReadonlyMap<number, LegacySpeciesInfo> = new Map<number, LegacySpeciesInfo>([
  [1, { kind: 2, classicName: 'Buvana' }],
  [3, { kind: 15, classicName: 'Capivara' }],
  [4, { kind: 3, classicName: 'Pinpim' }],
  [5, { kind: 13, classicName: 'Porção' }],
  [6, { kind: 6, classicName: 'Pirrê' }],
  [7, { kind: 4, classicName: 'Fofão' }],
  [9, { kind: 8, classicName: 'Gelurso' }],
  [10, { kind: 12, classicName: 'Tecenho' }],
  [19, { kind: 7, classicName: 'Luvar' }],
  [25, { kind: 1, classicName: 'Vuvu' }],
  [382, { kind: 5, classicName: 'Lambari' }],
  [644, { kind: 14, classicName: 'Brasilha' }],
]);

/** Os 3 mobs originais que não são espécies canônicas: só no legado. */
export const CLASSIC_ONLY_KINDS: ReadonlySet<number> = new Set([9, 10, 11]);

/** Fórmula permanente: as 1013 novas usam 1000 + número da Pokédex; as 12 legadas mantêm o kind. */
export function kindOfNo(no: number): number {
  const legacy = LEGACY_SPECIES.get(no);
  if (legacy) return legacy.kind;
  if (!Number.isInteger(no) || no < 1 || no > SPECIES_COUNT) throw new RangeError(`Número da Pokédex inválido: ${no}`);
  return 1000 + no;
}

export function isNewKind(kind: number): boolean {
  const species = SPECIES_BY_KIND.get(kind);
  return !!species && !species.legacy;
}

function parseRow(row: BaseRow): BaseSpecies {
  const types = row[3].split('|') as PokemonType[];
  return {
    no: row[0],
    name: row[1],
    slug: row[2],
    types,
    stats: { hp: row[4], atk: row[5], def: row[6], spa: row[7], spd: row[8], spe: row[9], total: row[4] + row[5] + row[6] + row[7] + row[8] + row[9] },
    rarity: (row[10] || 'common') as Rarity,
    form: row[11],
  };
}

const BASE_SPECIES: readonly BaseSpecies[] = BASE_ROWS.map(parseRow);
const BASE_BY_NO = new Map<number, BaseSpecies>(BASE_SPECIES.map(s => [s.no, s]));

const TUNING_BY_NO = new Map<number, SpeciesTuning>();
for (const t of TUNING) {
  if (!Number.isInteger(t.no) || !BASE_BY_NO.has(t.no)) throw new Error(`Ajuste de espécie com número inválido: ${t.no}`);
  if (TUNING_BY_NO.has(t.no)) throw new Error(`Ajuste de espécie duplicado: #${t.no}`);
  TUNING_BY_NO.set(t.no, t);
}

const DEFAULT_PALETTE: SpeciesPalette = ['#8e8e8e', '#5c5c5c', '#e7e0cf', '#1b1a24'];
const DEFAULT_VOICE: SpeciesVoicePreset = { hz: 320, size: 1, rasp: 0.05, bend: 1, pulses: 2, breath: 1200 };
const PLACEHOLDER_SPAWN: SpeciesSpawnProfile = {
  enabled: false, water: false, air: false, biomes: [], minLight: 0, maxLight: 15,
  time: 'any', minY: 0, maxY: 256, weight: 0, group: 'land',
};
const PLANS: ReadonlySet<BodyPlan> = new Set(['quad', 'biped', 'bird', 'fish', 'serpent', 'insect', 'blob', 'plant', 'float', 'mech']);
const ARCHETYPES: ReadonlySet<Archetype> = new Set(['passive', 'neutral', 'hostile', 'aquatic', 'flying', 'ambient']);

function categoryOf(archetype: Archetype, override?: MobCategory): MobCategory {
  if (override) return override;
  return archetype === 'flying' ? 'ambient' : archetype;
}

function resolveSpecies(base: BaseSpecies, tuning?: SpeciesTuning): Species {
  const legacy = LEGACY_SPECIES.get(base.no);
  const kind = legacy?.kind ?? 1000 + base.no;
  const done = tuning?.done === true;
  const archetype = tuning?.archetype && ARCHETYPES.has(tuning.archetype) ? tuning.archetype : 'passive';
  const plan = tuning?.plan && PLANS.has(tuning.plan) ? tuning.plan : 'blob';
  const flags = { ...(tuning?.flags ?? {}) };
  flags.legendary = base.rarity === 'legendary';
  flags.mythical = base.rarity === 'mythical';
  const spawnBase = tuning?.spawn ?? PLACEHOLDER_SPAWN;
  const spawn: SpeciesSpawnProfile = {
    enabled: done && spawnBase.enabled === true,
    water: spawnBase.water === true,
    air: spawnBase.air === true,
    biomes: spawnBase.biomes ?? [],
    minLight: spawnBase.minLight ?? 0,
    maxLight: spawnBase.maxLight ?? 15,
    time: spawnBase.time ?? 'any',
    minY: spawnBase.minY ?? 0,
    maxY: spawnBase.maxY ?? 256,
    weight: spawnBase.weight ?? 0,
    group: spawnBase.group ?? 'land',
  };
  return {
    ...base,
    kind,
    ball: POKEBALL_ITEM_ID + kind,
    legacy: !!legacy,
    done,
    classicName: legacy?.classicName ?? null,
    archetype,
    category: categoryOf(archetype, tuning?.category),
    plan,
    palette: tuning?.palette ?? DEFAULT_PALETTE,
    size: tuning?.size ?? [0.8, 1.0],
    seed: tuning?.seed ?? base.no,
    flags,
    voice: { ...DEFAULT_VOICE, ...(tuning?.voice ?? {}) },
    spawn,
    drops: tuning?.drops ?? null,
    mount: tuning?.mount,
    statsOverride: tuning?.stats,
  };
}

export const SPECIES: readonly Species[] = BASE_SPECIES.map(base => resolveSpecies(base, TUNING_BY_NO.get(base.no)));

// Verificação de integridade barata na carga do módulo (o teste paramétrico cobre o resto).
{
  const kinds = new Set<number>();
  for (const s of SPECIES) {
    if (kinds.has(s.kind)) throw new Error(`Kind repetido no catálogo: ${s.kind}`);
    kinds.add(s.kind);
  }
}

export const SPECIES_BY_NO: ReadonlyMap<number, Species> = new Map(SPECIES.map(s => [s.no, s]));
export const SPECIES_BY_KIND: ReadonlyMap<number, Species> = new Map(SPECIES.map(s => [s.kind, s]));
export const SPECIES_BY_SLUG: ReadonlyMap<string, Species> = new Map(SPECIES.map(s => [s.slug, s]));
export const BASE_SPECIES_BY_NO: ReadonlyMap<number, BaseSpecies> = BASE_BY_NO;
export const SPECIES_RARITY_COUNTS = SPECIAL_COUNTS;

export function speciesByNo(no: number): Species | undefined { return SPECIES_BY_NO.get(no); }
export function speciesByKind(kind: number): Species | undefined { return SPECIES_BY_KIND.get(kind); }
export function speciesBySlug(slug: string): Species | undefined { return SPECIES_BY_SLUG.get(slug.toLowerCase()); }

export function isSpeciesComplete(kind: number): boolean {
  return SPECIES_BY_KIND.get(kind)?.done === true;
}

/** Nome de exibição: Aurora usa o nome oficial; Clássico mantém o apelido das 12 legadas. */
export function speciesDisplayName(kind: number, inAurora: boolean): string | undefined {
  const species = SPECIES_BY_KIND.get(kind);
  if (!species) return undefined;
  return inAurora ? species.name : (species.classicName ?? species.name);
}

export function capturable(kind: number): boolean {
  return SPECIES_BY_KIND.has(kind);
}

export function isLegendary(kind: number): boolean {
  return SPECIES_BY_KIND.get(kind)?.rarity === 'legendary';
}

export function isMythical(kind: number): boolean {
  return SPECIES_BY_KIND.get(kind)?.rarity === 'mythical';
}

export function isRare(kind: number): boolean {
  const rarity = SPECIES_BY_KIND.get(kind)?.rarity;
  return rarity === 'legendary' || rarity === 'mythical';
}

export function ballItemId(kind: number): number {
  return POKEBALL_ITEM_ID + kind;
}

export function ballFor(kind: number): number {
  return isRare(kind) ? MASTER_BALL_ITEM_ID : POKEBALL_ITEM_ID;
}

export function capturedKind(itemId: number): number | undefined {
  if (!Number.isInteger(itemId) || itemId <= POKEBALL_ITEM_ID || itemId > 0xffff) return undefined;
  const kind = itemId - POKEBALL_ITEM_ID;
  return capturable(kind) ? kind : undefined;
}

function normalizeName(value: string): string {
  return value.replace(/♀/g, ' f ').replace(/♂/g, ' m ')
    .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

const RESOLVE_BY_NAME = new Map<string, Species>();
for (const s of SPECIES) {
  RESOLVE_BY_NAME.set(normalizeName(s.name), s);
  RESOLVE_BY_NAME.set(normalizeName(s.slug), s);
  if (s.classicName) RESOLVE_BY_NAME.set(normalizeName(s.classicName), s);
}

/** Resolve slug, nome oficial, apelido clássico ou número (#025 / 025 / 25) para o kind. */
export function resolveSpeciesKind(input: string): number | undefined {
  const raw = input.trim();
  if (!raw) return undefined;
  const asNumber = raw.replace(/^#/, '');
  if (/^\d+$/.test(asNumber)) {
    const n = Number(asNumber);
    const byNo = SPECIES_BY_NO.get(n);
    if (byNo) return byNo.kind;
    const byKind = SPECIES_BY_KIND.get(n);
    if (byKind) return byKind.kind;
    return undefined;
  }
  const found = RESOLVE_BY_NAME.get(normalizeName(raw)) ??
    RESOLVE_BY_NAME.get(normalizeName(raw.replace(/[._-]+/g, ' ')));
  return found?.kind;
}

export const TYPE_NAMES_PT: Readonly<Record<string, string>> = {
  Normal: 'Normal', Fire: 'Fogo', Water: 'Água', Electric: 'Elétrico', Grass: 'Planta', Ice: 'Gelo',
  Fighting: 'Lutador', Poison: 'Venenoso', Ground: 'Terrestre', Flying: 'Voador', Psychic: 'Psíquico',
  Bug: 'Inseto', Rock: 'Pedra', Ghost: 'Fantasma', Dragon: 'Dragão', Dark: 'Sombrio', Steel: 'Aço', Fairy: 'Fada',
};

export const TYPE_COLORS: Readonly<Record<string, string>> = {
  Normal: '#9a9a78', Fire: '#e26b3a', Water: '#4f8fd6', Electric: '#e8c233', Grass: '#65b04a',
  Ice: '#78c7d8', Fighting: '#b54a3f', Poison: '#9b4f9e', Ground: '#c8a45d', Flying: '#7f97dc',
  Psychic: '#e56a97', Bug: '#8fa836', Rock: '#b39a55', Ghost: '#6d5b9e', Dragon: '#6654d8',
  Dark: '#66554e', Steel: '#8f9cb3', Fairy: '#e58fc7',
};

export function speciesTypeLabel(kind: number): string {
  const species = SPECIES_BY_KIND.get(kind);
  if (!species) return '';
  return species.types.map(t => TYPE_NAMES_PT[t] ?? t).join(' · ');
}
