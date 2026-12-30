// Contrato compartilhado das 1025 espécies canônicas.
// Este módulo NÃO importa itens nem mobs: é a base de dados sem ciclo do catálogo.

export type PokemonType =
  | 'Normal' | 'Fire' | 'Water' | 'Electric' | 'Grass' | 'Ice' | 'Fighting' | 'Poison' | 'Ground'
  | 'Flying' | 'Psychic' | 'Bug' | 'Rock' | 'Ghost' | 'Dragon' | 'Dark' | 'Steel' | 'Fairy';

export type Rarity = 'common' | 'legendary' | 'mythical';

export type WorldTheme = 'classic' | 'pokemon';

export type MobCategory = 'passive' | 'neutral' | 'hostile' | 'aquatic' | 'ambient' | 'special';

export type Archetype = 'passive' | 'neutral' | 'hostile' | 'aquatic' | 'flying' | 'ambient';

/** Planos de corpo usados pelo gerador de modelos (F2a) e pelos retratos. */
export type BodyPlan = 'quad' | 'biped' | 'bird' | 'fish' | 'serpent' | 'insect' | 'blob' | 'plant' | 'float' | 'mech';

/** Cores em sRGB hexadecimal: principal, destaque, barriga e olho. */
export type SpeciesPalette = readonly [main: string, accent: string, belly: string, eye: string];

export interface SpeciesStats {
  hp: number; atk: number; def: number; spa: number; spd: number; spe: number; total: number;
}

/** Linha base gerada de data/pokemon/pokemondb.json. */
export interface BaseSpecies {
  no: number;
  name: string;
  slug: string;
  types: readonly PokemonType[];
  stats: SpeciesStats;
  rarity: Rarity;
  form: string | null;
}

export interface SpeciesBehaviorFlags {
  aquatic?: boolean;
  flying?: boolean;
  legendary?: boolean;
  mythical?: boolean;
  provokedOnly?: boolean;
  burnsInSun?: boolean;
  explodes?: boolean;
  explodesRadius?: number;
  shootsArrows?: boolean;
  climbs?: boolean;
  tameItem?: number;
  foodItem?: number;
  canShear?: boolean;
  shearDrops?: readonly number[];
  babyScale?: number;
  nightSpawn?: boolean;
  rally?: { across: number; up: number; alarm?: boolean };
}

export interface SpeciesVoicePreset {
  hz: number;
  size: number;
  rasp: number;
  /** Sílaba falada/rugida escolhida pelo gerador (F2b). */
  bend: number;
  pulses: number;
  breath: number;
}

export type SpawnTime = 'day' | 'night' | 'any';
export type SpawnGroup = 'land' | 'water' | 'air' | 'rare';

export interface SpeciesSpawnProfile {
  /** Falso enquanto a espécie for placeholder; lotes concluídos ligam. */
  enabled: boolean;
  /** Nasce dentro da água, e não no chão. */
  water: boolean;
  /** Voa/paira (grupo aéreo). */
  air: boolean;
  /** Biomas onde pode nascer (ids de packages/shared/src/biomes.ts). */
  biomes: readonly number[];
  minLight: number;
  maxLight: number;
  time: SpawnTime;
  minY: number;
  maxY: number;
  weight: number;
  group: SpawnGroup;
}

export interface SpeciesDrop {
  item: number;
  min: number;
  max: number;
  chance: number;
}

export interface SpeciesStatsOverride {
  health?: number;
  speed?: number;
  damage?: number;
  xpDrop?: number;
}

/** Metadados síncronos do modelo (sem as caixas, que ficam no módulo lazy de F2a). */
export interface SpeciesModelMeta {
  plan: BodyPlan;
  width: number;
  height: number;
  palette: SpeciesPalette;
  seed: number;
}

export type ModelPart = 'body' | 'head' | 'limb' | 'tail' | 'wing';

export interface ModelBox {
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  color: string;
  part?: ModelPart;
  /** Exceção justificada para peças deliberadamente soltas/flutuantes. */
  floating?: boolean;
}

export interface SpeciesModelSpec extends SpeciesModelMeta {
  boxes: readonly ModelBox[];
}

export interface SpeciesMount {
  seat: number;
  back?: number;
}

/** Dados específicos de uma espécie em um lote (arquivos species/bNN.ts). */
export interface SpeciesTuning {
  no: number;
  /** true = espécie concluída (modelo, voz, comportamento e spawn reais). */
  done: boolean;
  /** Presente apenas nas 12 espécies legadas preservadas. */
  legacy?: boolean;
  archetype?: Archetype;
  /** Sobrescreve a categoria derivada do arquétipo. */
  category?: MobCategory;
  plan?: BodyPlan;
  palette?: SpeciesPalette;
  /** [largura, altura] em blocos. */
  size?: readonly [width: number, height: number];
  seed?: number;
  flags?: Partial<SpeciesBehaviorFlags>;
  voice?: Partial<SpeciesVoicePreset>;
  spawn?: Partial<SpeciesSpawnProfile>;
  drops?: readonly SpeciesDrop[];
  mount?: SpeciesMount;
  stats?: SpeciesStatsOverride;
}

/** Espécie resolvida: linha base + ajustes do lote + derivados. */
export interface Species extends BaseSpecies {
  kind: number;
  ball: number;
  legacy: boolean;
  done: boolean;
  classicName: string | null;
  archetype: Archetype;
  category: MobCategory;
  plan: BodyPlan;
  palette: SpeciesPalette;
  size: readonly [width: number, height: number];
  seed: number;
  flags: SpeciesBehaviorFlags;
  voice: SpeciesVoicePreset;
  spawn: SpeciesSpawnProfile;
  drops: readonly SpeciesDrop[] | null;
  mount?: SpeciesMount;
  statsOverride?: SpeciesStatsOverride;
}

/** Formato de cada arquivo species/bNN.ts. */
export interface BatchSpecies extends Array<SpeciesTuning> {}
