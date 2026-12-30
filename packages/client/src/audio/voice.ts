// Gerador procedural das 1013 espécies novas. O preset é determinístico por espécie;
// a variação por chamado só escolhe entre versões já geradas (RNG semeado em random.ts).
import {
  MOBS, speciesByKind, type PokemonType, type Species, type SpeciesVoicePreset,
} from '@marcocraft/shared';
import { createRng, seedFrom } from './random.js';
import { noise, reed, tone, type Layer } from './sound.js';

export type Formants = [number, number, number];
/** Ressonâncias da boca de um adulto, em Hz. `size` de cada voz as desloca: boca menor, mais agudas. */
export const VOWELS = {
  a: [800, 1250, 2550], e: [500, 1850, 2550], i: [310, 2250, 3000], o: [470, 880, 2450], u: [330, 780, 2300],
  r: [470, 1330, 1720], // o «er» do inglês
  m: [270, 1050, 2200],
} satisfies Record<string, Formants>;
export type Vowel = keyof typeof VOWELS;
/** Ruído da consoante: centro em Hz, duração e nível. As sonoras já começam com voz. */
export const CONSONANTS: Record<string, [number, number, number]> = {
  p: [1100, .03, .5], t: [4300, .035, .5], k: [2300, .045, .55], b: [420, .025, .42], d: [2900, .02, .3],
  c: [3500, .1, .5], s: [6200, .11, .4], z: [5200, .08, .24], v: [2700, .05, .14], '': [0, 0, 0],
};
/** Consoante, vogal inicial, vogal final, altura no começo e no fim (× a da voz) e duração em segundos. */
export type Syllable = [consonant: string, from: Vowel, to: Vowel, start: number, end: number, length: number];
export interface Voice {
  hz: number; size: number; rasp: number;
  /** Iguala o volume entre as vozes; padrão 0,7. */
  level?: number;
  calls: Syllable[][]; hurt: Syllable[]; faint: Syllable[];
}

export function say({ hz, size, rasp }: Voice, syllables: Syllable[]): Layer[] {
  const layers: Layer[] = [];
  let at = 0;
  for (const [consonant, from, to, start, end, length] of syllables) {
    const [band, burst, level] = CONSONANTS[consonant] ?? CONSONANTS[''];
    if (burst) {
      layers.push(noise(Math.min(9000, band * Math.sqrt(size)), burst + .02, level, band * .85, at, .002));
      at += burst * .8;
    }
    const mouth = (v: Vowel) => VOWELS[v].map(f => f * size) as Formants;
    layers.push(
      { ...tone(hz * start, length, .34, hz * end, at, .014), wave: 'sawtooth', sustain: length * .62, mouth: [mouth(from), mouth(to)] },
      { ...tone(hz * start, length, .045, hz * end, at, .014), sustain: length * .55 },
    );
    if (rasp) layers.push({ ...noise(VOWELS[from][0] * size, length, rasp, VOWELS[to][0] * size, at, .03), sustain: length * .5 });
    at += length + .018;
  }
  return layers;
}

export type VoiceState = 'idle' | 'hurt' | 'die';
export const VOICE_STATES: readonly VoiceState[] = ['idle', 'hurt', 'die'];

export interface ProceduralPreset {
  kind: number;
  no: number;
  seed: number;
  types: readonly PokemonType[];
  hz: number;
  size: number;
  rasp: number;
  bend: number;
  pulses: number;
  breath: number;
  /** Sementes das sílabas: versões do chamado, grito de dano e desmaio. */
  syllables: { idle: Syllable[][]; hurt: Syllable[]; die: Syllable[] };
  /** Forma do chamado clássico (sem boca), derivada do mesmo preset. */
  classic: { base: number; bend: number; length: number; pulses: number; breath: number };
}

const VOWEL_KEYS = Object.keys(VOWELS) as Vowel[];
const CONSONANT_KEYS = Object.keys(CONSONANTS);
const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value));
const presets = new Map<number, ProceduralPreset>();

function pick<T>(rng: () => number, values: readonly T[]): T {
  return values[Math.floor(rng() * values.length)] ?? values[0];
}

function makeSyllable(
  rng: () => number,
  length: number,
  start: number,
  end: number,
  consonant?: string,
): Syllable {
  const from = pick(rng, VOWEL_KEYS);
  const to = rng() < .5 ? from : pick(rng, VOWEL_KEYS);
  return [consonant ?? pick(rng, CONSONANT_KEYS), from, to, start, end, length];
}

/** Preset determinístico da espécie: mesma entrada, mesmos valores e sílabas (sem Math.random). */
export function voicePreset(species: Species): ProceduralPreset {
  const cached = presets.get(species.kind);
  if (cached) return cached;
  const v: SpeciesVoicePreset = species.voice;
  const hz = clamp(v.hz, 35, 1400);
  const size = clamp(v.size, .55, 2.2);
  const rasp = clamp(v.rasp, 0, .6);
  const bend = clamp(v.bend, .45, 2);
  const pulses = clamp(Math.round(v.pulses), 1, 5);
  const breath = clamp(v.breath, 120, 9000);
  const seed = seedFrom(species.seed, species.kind, species.no, hz, size, rasp, bend, pulses, breath, species.types.join('+'));
  const rng = createRng(seed);
  const unit = clamp(.1 + size * .035, .1, .22);
  const versions = 2 + ((seed >>> 0) % 2);

  const idle: Syllable[][] = [];
  for (let version = 0; version < versions; version++) {
    const count = version === 0 ? 1 + (pulses > 2 ? 1 : 0) : version === 1 ? 2 + (size > 1.45 ? 1 : 0) : 1;
    const syllables: Syllable[] = [];
    const base = version === 2 ? .96 : version === 1 ? 1.04 : 1;
    for (let i = 0; i < count; i++) {
      const start = base * (.95 + rng() * .12);
      const falling = bend < 1 ? .9 + (bend - .5) * .18 : 1 + (bend - 1) * .18;
      const end = clamp(start * falling * (.9 + rng() * .24), .55, 1.8);
      const length = clamp(unit * (.85 + rng() * .45) * (i === count - 1 ? 1.12 : .9), .075, .34);
      syllables.push(makeSyllable(rng, length, start, end));
    }
    idle.push(syllables);
  }

  const hurtLength = clamp(unit * .82, .075, .2);
  const hurt: Syllable[] = [makeSyllable(rng, hurtLength, 1.32 + rng() * .18, 1.02 + rng() * .12)];
  const dieFirst = Math.max(.18, unit * 1.65);
  const die: Syllable[] = [makeSyllable(rng, dieFirst, 1.02 + rng() * .1, .62 + rng() * .12)];
  if (size > 1.05 || ((seed >>> 4) & 1)) {
    die.push(makeSyllable(rng, Math.max(.16, unit * 1.35), .84 + rng() * .08, .4 + rng() * .1));
  }

  const preset: ProceduralPreset = {
    kind: species.kind, no: species.no, seed, types: species.types,
    hz, size, rasp, bend, pulses, breath,
    syllables: { idle, hurt, die },
    classic: { base: hz, bend, length: .12 + size * .09, pulses, breath },
  };
  presets.set(species.kind, preset);
  return preset;
}

/** Forma clássica (sem boca): mesmas camadas do Tema clássico original. */
export function classicLayers(call: readonly number[], state: VoiceState): Layer[] {
  const [base, bend, length, pulses, breath] = call;
  const layers: Layer[] = [];
  const dying = state === 'die', hurt = state === 'hurt';
  const d = length * (dying ? 1.42 : hurt ? .65 : 1);
  for (let i = 0; i < pulses; i++) {
    const at = i * (d * .79 + .023);
    const hz = base * (hurt ? 1.45 : dying ? 1 - .12 * i : i % 2 ? 1.16 : 1);
    const end = hz * (dying ? .48 : bend);
    layers.push(
      reed(hz, d, .12, end, at, hurt ? .002 : d * .13),
      tone(hz * 2.015, d * .7, .044, end * 2, at),
      noise(breath, d, hurt ? .37 : .18, breath * .6, at),
    );
  }
  return layers;
}

/** Camadas com características do tipo (faíscas, fogo, água, gelo, ferro, fantasma etc.). */
export function typeAccents(preset: Pick<ProceduralPreset, 'kind' | 'seed' | 'types' | 'hz' | 'size' | 'bend' | 'breath'>, state: VoiceState, variant = 0): Layer[] {
  const primary = preset.types[0] ?? 'Normal';
  const secondary = preset.types[1];
  const rng = createRng(seedFrom(preset.seed, preset.kind, state, variant, primary, secondary ?? ''));
  const baseAt = .015 + rng() * .04 + (state === 'die' ? .06 : state === 'hurt' ? .015 : 0);
  const primaryLayers = typeFeature(primary, preset, rng, baseAt, 1, state);
  if (!secondary || secondary === primary) return primaryLayers;
  const secondaryAt = baseAt + .045 + rng() * .05;
  return [...primaryLayers, ...typeFeature(secondary, preset, rng, secondaryAt, .5, state)];
}

function typeFeature(
  type: PokemonType,
  preset: Pick<ProceduralPreset, 'hz' | 'size' | 'bend' | 'breath'>,
  rng: () => number,
  at: number,
  strength: number,
  state: VoiceState,
): Layer[] {
  const level = (value: number) => value * strength;
  const hz = preset.hz;
  const size = preset.size;
  switch (type) {
    case 'Electric': {
      const count = 2 + (state === 'hurt' ? 2 : 0);
      return Array.from({ length: count }, (_, i) => noise(
        3600 + (i % 3) * 900 + rng() * 600,
        .028 + rng() * .022,
        level(.17),
        2400 + rng() * 900,
        at + i * .035 + (i % 2) * .012,
        .0015,
      ));
    }
    case 'Fire': {
      return [
        noise(2500 + rng() * 1100, .05, level(.13), 900 + rng() * 500, at, .001),
        noise(3000 + rng() * 1000, .045, level(.11), 1200, at + .06 + rng() * .02, .001),
        { ...tone(hz * .48, .16 + size * .02, level(.045), hz * .32, at, .012), wave: 'sawtooth', cut: 1200 },
      ];
    }
    case 'Water': {
      return [
        tone(470 + rng() * 180, .085, level(.055), 850 + rng() * 220, at, .004),
        noise(980, .16 + size * .02, level(.05), 420, at, .035),
        tone(360 + rng() * 120, .07, level(.04), 640 + rng() * 150, at + .09, .004),
      ];
    }
    case 'Grass':
      return [
        noise(3300 + rng() * 900, .075, level(.085), 2300 + rng() * 500, at, .018),
        noise(3900 + rng() * 800, .06, level(.065), 2700, at + .07 + rng() * .02, .018),
      ];
    case 'Ice':
      return [
        tone(2300 + rng() * 500, .16, level(.04), 1750 + rng() * 350, at, .003),
        tone(3050 + rng() * 400, .1, level(.025), 2500, at + .045, .003),
      ];
    case 'Fighting':
      return [
        noise(340 + rng() * 80, .075, level(.14), 120, at, .002),
        tone(135 + rng() * 25, .095, level(.1), 62, at, .003),
      ];
    case 'Poison':
      return [
        { ...reed(180 + rng() * 55, .12, level(.07), 112 + rng() * 25, at, .012), wave: 'triangle' as const },
        noise(640 + rng() * 160, .075, level(.06), 300, at + .055, .012),
      ];
    case 'Ground':
      return [
        noise(190 + rng() * 60, .12, level(.1), 80, at, .005),
        tone(82 + rng() * 18, .17, level(.09), 44, at, .005),
      ];
    case 'Flying': {
      return Array.from({ length: 3 }, (_, i) => noise(
        1450 + (i % 2) * 500 + rng() * 400,
        .045,
        level(.07),
        850 + rng() * 250,
        at + i * .055,
        .008,
      ));
    }
    case 'Psychic':
      return [
        tone(1180 + rng() * 260, .16, level(.036), 1560 + rng() * 220, at, .02),
        tone(1790 + rng() * 300, .12, level(.025), 2060 + rng() * 220, at + .05, .02),
      ];
    case 'Bug':
      return [
        { ...tone(255 + rng() * 55, .115, level(.055), 300 + rng() * 40, at, .012), wave: 'sawtooth', cut: 1800 },
        noise(2100 + rng() * 400, .06, level(.045), 1500, at + .04, .008),
      ];
    case 'Rock':
      return [
        noise(920 + rng() * 220, .05, level(.09), 500, at, .002),
        noise(1150 + rng() * 300, .045, level(.075), 620, at + .065, .002),
        tone(105 + rng() * 20, .13, level(.06), 58, at, .005),
      ];
    case 'Ghost':
      return [
        noise(620 + rng() * 140, .2, level(.085), 280, at, .045),
        { ...reed(160 + rng() * 25, .22, level(.045), 105 + rng() * 15, at, .04), sustain: .09 },
      ];
    case 'Dragon':
      return [
        { ...tone(112 + rng() * 22, .22, level(.07), 72 + rng() * 10, at, .025), wave: 'sawtooth', cut: 950 },
        noise(170 + rng() * 60, .18, level(.07), 75, at + .02, .025),
      ];
    case 'Dark':
      return [
        noise(145 + rng() * 35, .19, level(.09), 68, at, .03),
        tone(78 + rng() * 12, .17, level(.055), 52, at, .025),
      ];
    case 'Steel':
      return [
        tone(1120 + rng() * 180, .24, level(.038), 1100 + rng() * 120, at, .002),
        tone(1830 + rng() * 160, .15, level(.022), 1760 + rng() * 140, at + .012, .002),
      ];
    case 'Fairy':
      return [
        tone(1880 + rng() * 400, .14, level(.03), 2380 + rng() * 350, at, .003),
        tone(2520 + rng() * 350, .11, level(.022), 2860 + rng() * 250, at + .055, .003),
      ];
    case 'Normal':
    default:
      return [noise(760 + rng() * 320, .11, level(.035), 560 + rng() * 180, at, .025)];
  }
}

/** Camadas aurora procedurais (boca + características dos tipos). */
export function proceduralAuroraLayers(preset: ProceduralPreset, state: VoiceState, variant = 0): Layer[] {
  const voice: Voice = {
    hz: preset.hz, size: preset.size, rasp: preset.rasp,
    calls: preset.syllables.idle, hurt: preset.syllables.hurt, faint: preset.syllables.die,
  };
  const syllables = state === 'idle' ? preset.syllables.idle[variant] ?? preset.syllables.idle[0]
    : state === 'hurt' ? preset.syllables.hurt : preset.syllables.die;
  return [...say(voice, syllables), ...typeAccents(preset, state, variant)];
}

/** Camadas clássicas procedurais (mesma forma do Tema clássico + características dos tipos). */
export function proceduralClassicLayers(preset: ProceduralPreset, state: VoiceState): Layer[] {
  const c = preset.classic;
  return [...classicLayers([c.base, c.bend, c.length, c.pulses, c.breath], state), ...typeAccents(preset, state)];
}

// Lotes de espécies (mesmos intervalos de scripts/generate-species.mjs): b01..b32.
export const SPECIES_BATCHES: readonly { id: string; from: number; to: number }[] = [
  { id: 'b01', from: 1, to: 31 }, { id: 'b02', from: 32, to: 61 }, { id: 'b03', from: 62, to: 91 },
  { id: 'b04', from: 92, to: 121 }, { id: 'b05', from: 122, to: 151 }, { id: 'b06', from: 152, to: 185 },
  { id: 'b07', from: 186, to: 218 }, { id: 'b08', from: 219, to: 251 }, { id: 'b09', from: 252, to: 285 },
  { id: 'b10', from: 286, to: 319 }, { id: 'b11', from: 320, to: 353 }, { id: 'b12', from: 354, to: 386 },
  { id: 'b13', from: 387, to: 422 }, { id: 'b14', from: 423, to: 458 }, { id: 'b15', from: 459, to: 493 },
  { id: 'b16', from: 494, to: 525 }, { id: 'b17', from: 526, to: 556 }, { id: 'b18', from: 557, to: 587 },
  { id: 'b19', from: 588, to: 618 }, { id: 'b20', from: 619, to: 649 }, { id: 'b21', from: 650, to: 685 },
  { id: 'b22', from: 686, to: 721 }, { id: 'b23', from: 722, to: 751 }, { id: 'b24', from: 752, to: 780 },
  { id: 'b25', from: 781, to: 809 }, { id: 'b26', from: 810, to: 841 }, { id: 'b27', from: 842, to: 873 },
  { id: 'b28', from: 874, to: 905 }, { id: 'b29', from: 906, to: 935 }, { id: 'b30', from: 936, to: 965 },
  { id: 'b31', from: 966, to: 995 }, { id: 'b32', from: 996, to: 1025 },
];

export function batchOfNo(no: number): string | undefined {
  return SPECIES_BATCHES.find(batch => no >= batch.from && no <= batch.to)?.id;
}

export interface SpeciesAudioMeta {
  kind: number;
  no?: number;
  slug?: string;
  name?: string;
  classicName?: string;
  batch?: string;
}

/** Metadados de espécie para legendas/filtros de exportação (sem gerar áudio). */
export function speciesAudioMeta(kind: number): SpeciesAudioMeta | undefined {
  const species = speciesByKind(kind);
  if (species) return {
    kind,
    no: species.no,
    slug: species.slug,
    name: species.name,
    classicName: species.classicName ?? undefined,
    batch: batchOfNo(species.no),
  };
  const mob = MOBS[kind];
  return mob ? { kind, name: mob.name } : undefined;
}
