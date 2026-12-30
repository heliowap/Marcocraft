import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  B, ITEM, MOBS, SEA_LEVEL, SPECIES,
  ballFor, ballItemId, capturable, capturedKind, deriveSpeciesDrops, findNearDuplicateSilhouettes,
  floatingExceptions, generateSpeciesModel, isItemEligible, isLegendary, isMobEligible, isMythical,
  isPlaceholder, isSpeciesComplete, itemDef, kindOfNo, mkStack, resolveSpeciesKind, speciesByKind,
  speciesByNo, speciesBySlug, speciesDisplayName, speciesModelMeta, validateSpeciesModel,
  validateSpeciesPalette, type Species,
} from '@marcocraft/shared';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, isSpawnEligible, placementOf,
  planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt,
} from '../../packages/server/src/spawn';
import { sound } from '../../packages/client/src/audio/events';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events';
import { voicePreset } from '../../packages/client/src/audio/voice';
import { captionOf } from '../../packages/client/src/audio/captions';
import { clearPortraitCache, portraitCacheStats, speciesPortrait } from '../../packages/client/src/species/portrait';
import { clearSpeciesRegistry, registerSpeciesModel, registryStats } from '../../packages/client/src/species/registry';


const BATCH_FILE = 'b06';
const BATCH_INDEX = 6;
const FIRST = 152;
const LAST = 185;
const COUNT = 34;
const APPROVER = 'Swarm de lotes (DeepSeek V4.1 Flash)';
const RANGE = Array.from({ length: COUNT }, (_, i) => FIRST + i);

interface RawSpecies {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}
const RAW_ALL = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: RawSpecies[] };
const SPECIAL = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };

const batchSpecies = (): Species[] => SPECIES.filter(s => s.no >= FIRST && s.no <= LAST);

function constantWorld(biome: number, ground: number, water: boolean) {
  const chunk = { biomes: new Uint8Array(256).fill(biome), heights: new Uint8Array(256).fill(ground) };
  const getBlock = (x: number, y: number, z: number): number => {
    if (y <= ground) return B.STONE;
    if (water && y <= SEA_LEVEL) return B.WATER_0;
    return B.AIR;
  };
  const world = {
    get: () => chunk, getSync: () => chunk, has: () => true, request() {},
    lightAt: () => ({ sky: 15, blk: 0 }), getBlock,
    gen: { height: () => ground }, tick() {}, drainQueues() {}, setBlock: () => true, loadedCount: () => 1,
  };
  return { world, getBlock };
}

interface FakeCanvas {
  width: number; height: number; ops: unknown[][];
  getContext(kind: string): unknown;
}

function fakeCanvas(): FakeCanvas {
  const ops: unknown[][] = [];
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, key: string) {
      if (key === 'fillRect' || key === 'clearRect' || key === 'drawImage') {
        return (...args: unknown[]) => { ops.push([key, ...args]); };
      }
      return key in target ? target[key] : () => {};
    },
    set(target, key: string, value: unknown) { target[key] = value; return true; },
  });
  return { width: 0, height: 0, ops, getContext: () => ctx };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  clearPortraitCache();
  clearSpeciesRegistry();
});

describe('B06 — integridade da faixa', () => {
  it('cobre a faixa exata, confere com o JSON e preserva nome, slug, tipos, stats, raridade e done', () => {
    const raw = RAW_ALL.species.filter(r => r.no >= FIRST && r.no <= LAST);
    expect(raw.map(r => r.no)).toEqual(RANGE);
    expect(batchSpecies().map(s => s.no)).toEqual(RANGE);
    const src = readFileSync('packages/shared/src/species/' + BATCH_FILE + '.ts', 'utf8');
    const srcNos = [...src.matchAll(/^  \{ no: (\d+),/gm)].map(m => Number(m[1]));
    expect(srcNos).toEqual(RANGE);
    const legendary = new Set(SPECIAL.legendary);
    const mythical = new Set(SPECIAL.mythical);
    for (const r of raw) {
      const s = speciesByNo(r.no)!;
      expect(s, '#' + r.no).toBeDefined();
      expect(s.name).toBe(r.name);
      expect(s.slug).toBe(r.slug);
      expect(s.types).toEqual(r.types);
      expect(s.stats).toEqual({
        hp: r.hp, atk: r.atk, def: r.def, spa: r.spa, spd: r.spd, spe: r.spe, total: r.total,
      });
      expect(s.kind).toBe(kindOfNo(r.no));
      expect(s.kind).toBe(1000 + r.no);
      expect(s.legacy).toBe(false);
      expect(s.classicName).toBeNull();
      expect(s.done).toBe(true);
      expect(isSpeciesComplete(s.kind)).toBe(true);
      expect(isPlaceholder(s)).toBe(false);
      expect(s.rarity).toBe(legendary.has(r.no) ? 'legendary' : mythical.has(r.no) ? 'mythical' : 'common');
      expect(speciesByKind(s.kind)).toBe(s);
      expect(speciesBySlug(s.slug)).toBe(s);
      expect(resolveSpeciesKind(s.slug)).toBe(s.kind);
      expect(resolveSpeciesKind('#' + String(r.no).padStart(3, '0'))).toBe(s.kind);
      expect(resolveSpeciesKind(String(r.no))).toBe(s.kind);
      expect(speciesDisplayName(s.kind, true)).toBe(r.name);
      expect(speciesDisplayName(s.kind, false)).toBe(r.name);
      const line = src.split('\n').find(l => l.startsWith('  { no: ' + r.no + ','));
      expect(line, '#' + r.no).toBeDefined();
      expect(line, '#' + r.no).toContain('done: true');
    }
  });
});

describe('B06 — modelos e retratos', () => {
  it('gera os modelos determinísticos, valida caixas/paleta/porte e desenha retratos 96×96 sem silhuetas quase idênticas', () => {
    vi.stubGlobal('document', { createElement: () => fakeCanvas() });
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of batchSpecies()) {
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette, s.name).toHaveLength(4);
      const meta = speciesModelMeta(s);
      const spec = generateSpeciesModel(meta);
      expect(spec.plan, s.name).toBe(s.plan);
      expect(spec.palette, s.name).toEqual(s.palette);
      expect(spec, s.name).toEqual(generateSpeciesModel(meta));
      expect(spec.boxes.length, s.name).toBeGreaterThanOrEqual(10);
      expect(spec.boxes.length, s.name).toBeLessThanOrEqual(30);
      expect(validateSpeciesModel(spec, { complete: true }), s.name).toEqual([]);
      expect(floatingExceptions(spec.boxes), s.name).toEqual([]);
      expect(spec.boxes.some(b => b.part === 'body'), s.name).toBe(true);
      expect(spec.boxes.some(b => b.part === 'head'), s.name).toBe(true);
      expect(spec.boxes.filter(b => b.part === 'limb' || b.part === 'tail' || b.part === 'wing').length, s.name)
        .toBeGreaterThan(0);
      registerSpeciesModel(s.kind, spec);
      const canvas = speciesPortrait(s.kind) as unknown as FakeCanvas;
      expect(canvas.width, s.name).toBe(96);
      expect(canvas.height, s.name).toBe(96);
      expect(canvas.ops.filter(op => op[0] === 'fillRect').length, s.name).toBeGreaterThanOrEqual(spec.boxes.length);
      entries.push({ kind: s.kind, spec });
    }
    expect(registryStats().models).toBe(COUNT);
    expect(portraitCacheStats().size).toBe(COUNT);
    expect(portraitCacheStats().size).toBeLessThanOrEqual(portraitCacheStats().limit);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });
});

describe('B06 — voz e legendas nos dois Temas', () => {
  it('presets únicos e determinísticos, idle/hurt/die válidos em Aurora e Clássico e legendas corretas', () => {
    const signatures = new Set<string>();
    const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    for (const s of batchSpecies()) {
      const preset = voicePreset(s);
      expect(preset, s.name).toEqual(voicePreset(s));
      expect(preset.kind).toBe(s.kind);
      expect(preset.no).toBe(s.no);
      expect(preset.hz).toBe(s.voice.hz);
      expect(preset.size).toBe(s.voice.size);
      expect(preset.rasp).toBe(s.voice.rasp);
      expect(preset.syllables.idle.length, s.name).toBeGreaterThanOrEqual(2);
      signatures.add(JSON.stringify([preset.hz, preset.size, preset.rasp, preset.syllables]));
      const versions = auroraEvents.get('mob_idle_' + s.kind);
      expect(versions, s.name).toBeDefined();
      expect(versions!.length, s.name).toBeGreaterThan(1);
      expect(sound('mob_idle_' + s.kind, true, () => 0)).toBe(versions![0]);
      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = 'mob_' + state + '_' + s.kind;
        const aurora = sound(event, true);
        const classic = sound(event, false);
        expect(aurora, s.name + ' ' + event + ' Aurora').toBeDefined();
        expect(classic, s.name + ' ' + event + ' Clássico').toBeDefined();
        expect(aurora!.bus).toBe('volumeMobs');
        expect(classic!.bus).toBe('volumeMobs');
        expect(aurora!.layers.length).toBeGreaterThan(0);
        expect(classic!.layers.length).toBeGreaterThan(0);
        for (const l of [...aurora!.layers, ...classic!.layers]) {
          expect(Math.min(l.hz, l.end), s.name + ' ' + event).toBeGreaterThan(20);
          expect(l.duration, s.name + ' ' + event).toBeGreaterThan(Math.max(l.attack, l.sustain ?? 0) + 0.003);
        }
        expect(aurora!.layers.some(l => l.mouth), s.name + ' Aurora boca').toBe(true);
        expect(classic!.layers.some(l => l.mouth), s.name + ' Clássico sem boca').toBe(false);
        expect(captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true)).toBe(s.name + ' ' + states[state]);
        expect(captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false)).toBe(s.name + ' ' + states[state]);
      }
    }
    expect(signatures.size).toBe(COUNT);
  });
});

describe('B06 — captura, esferas, elegibilidade e spawn', () => {
  it('confere esfera/captura/Mestra, elegibilidade por tema, flags derivadas, drops e spawn em terreno controlado', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
    for (const s of batchSpecies()) {
      const rare = s.rarity !== 'common';
      expect(isLegendary(s.kind), s.name).toBe(s.rarity === 'legendary');
      expect(isMythical(s.kind), s.name).toBe(s.rarity === 'mythical');
      expect(s.ball, s.name).toBe(ITEM.POKEBOLA + s.kind);
      expect(s.ball, s.name).toBe(ballItemId(s.kind));
      expect(capturable(s.kind), s.name).toBe(true);
      expect(capturedKind(s.ball), s.name).toBe(s.kind);
      expect(ballFor(s.kind), s.name).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.name).toBe('esfera_ocupada_' + s.kind);
      expect(item.desc).toBe('Esfera com ' + s.name);
      expect(item.tile).toBe(rare ? 219 : 217);
      expect(item.stack).toBe(1);
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
      expect(isItemEligible(s.ball, 'pokemon'), s.name).toBe(true);
      expect(isItemEligible(s.ball, 'classic'), s.name).toBe(false);

      const def = MOBS[s.kind]!;
      expect(def, s.name).toBeDefined();
      expect(def.category, s.name).toBe(s.category);
      expect(def.width, s.name).toBe(s.size[0]);
      expect(def.height, s.name).toBe(s.size[1]);
      expect(def.legendary, s.name).toBe(isLegendary(s.kind));
      expect(def.mythical, s.name).toBe(isMythical(s.kind));
      expect(def.aquatic, s.name).toBe(
        s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true),
      );
      expect(def.flying, s.name).toBe(s.flags.flying === true);
      expect(def.provokedOnly, s.name).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
      expect(def.climbs, s.name).toBe(s.flags.climbs === true);
      expect(def.explodes, s.name).toBe(s.flags.explodes === true);
      expect(def.explodesRadius, s.name).toBe(s.flags.explodesRadius);
      expect(def.nightSpawn, s.name).toBe(s.flags.nightSpawn);
      expect(def.shootsArrows, s.name).toBe(s.flags.shootsArrows === true);
      if (s.mount) expect(def.mount, s.name).toEqual(s.mount);
      if (def.mount) {
        expect(def.mount.seat, s.name).toBeGreaterThanOrEqual(0.9);
        expect(def.mount.seat, s.name).toBeLessThanOrEqual(1.5);
        expect(def.aquatic, s.name).toBe(false);
        expect(def.category, s.name).not.toBe('hostile');
        expect(def.explodes, s.name).toBe(false);
      }
      expect(def.drops, s.name).toEqual(deriveSpeciesDrops(s));
      let expected = 0;
      const items = new Set<number>();
      for (const d of def.drops) {
        expect(itemDef(d.item), s.name + ' item ' + d.item).toBeDefined();
        expect(legacyFood.has(d.item), s.name).toBe(false);
        expect(d.min, s.name).toBeGreaterThanOrEqual(0);
        expect(d.max, s.name).toBeLessThanOrEqual(1);
        expect(d.max, s.name).toBeGreaterThanOrEqual(d.min);
        expect(d.chance, s.name).toBeGreaterThan(0);
        expect(d.chance, s.name).toBeLessThanOrEqual(0.6);
        expect(items.has(d.item), s.name).toBe(false);
        items.add(d.item);
        expected += d.chance * ((d.min + d.max) / 2);
      }
      expect(expected, s.name).toBeLessThan(0.6);
      expect(items.has(ITEM.CRISTALITA), s.name).toBe(rare);

      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      expect(s.spawn.enabled, s.name).toBe(true);
      expect(s.spawn.weight, s.name).toBeGreaterThan(0);
      expect(s.spawn.biomes.length, s.name).toBeGreaterThan(0);
      for (const b of s.spawn.biomes) expect(Number.isInteger(b) && b >= 0 && b < 8, s.name).toBe(true);
      expect(s.spawn.minY).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxY).toBeLessThanOrEqual(256);
      expect(s.spawn.minY).toBeLessThanOrEqual(s.spawn.maxY);
      expect(s.spawn.minLight).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxLight).toBeLessThanOrEqual(15);
      expect(s.spawn.minLight).toBeLessThanOrEqual(s.spawn.maxLight);
      const placement = placementOf(s);
      const night = s.spawn.time === 'night';
      const env = { biome: s.spawn.biomes[0], placement, night, y: s.spawn.minY, light: night ? 0 : 15 };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), s.name + ' y máx').toBe(false);
      if (s.spawn.minY > 0) expect(profileAllows(s, { ...env, y: s.spawn.minY - 1 }), s.name + ' y mín').toBe(false);
      if (s.spawn.minLight > 0) expect(profileAllows(s, { ...env, light: s.spawn.minLight - 1 }), s.name + ' luz mín').toBe(false);
      if (s.spawn.maxLight < 15) expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), s.name + ' luz máx').toBe(false);
      const wrongBiome = [...Array(8).keys()].find(b => !s.spawn.biomes.includes(b));
      if (wrongBiome !== undefined) expect(profileAllows(s, { ...env, biome: wrongBiome }), s.name + ' bioma').toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), s.name + ' ambiente').toBe(false);
      if (s.spawn.time === 'day') expect(profileAllows(s, { ...env, night: true }), s.name + ' dia').toBe(false);
      if (s.spawn.time === 'night') expect(profileAllows(s, { ...env, night: false }), s.name + ' noite').toBe(false);
      const hit = POKEMON_SPAWN_TABLE.entries({ biome: s.spawn.biomes[0], placement, night }).find(e => e.kind === s.kind);
      expect(hit, s.name + ' no índice').toBeDefined();
      expect(hit!.weight, s.name).toBe(s.spawn.weight);
      expect(hit!.group, s.name).toBe(s.spawn.group);

      const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
      const mock = constantWorld(s.spawn.biomes[0], ground, placement === 'water');
      const table = new SpawnTable([s], 'pokemon');
      const player = { id: 1, x: 8.5, z: 8.5 };
      const counts = collectWildCounts([], [player]);
      const plan = planPokemonSpawn({
        world: mock.world as never, get: mock.getBlock, table,
        players: [player], player, counts, caps: spawnCaps(2), difficulty: 2,
        night, rng: seededRng(9000 + s.no),
      });
      expect(plan, s.name + ' plano de spawn').toBeDefined();
      expect(plan!.kind, s.name).toBe(s.kind);
      expect(plan!.y, s.name).toBeGreaterThanOrEqual(s.spawn.minY);
      expect(plan!.y, s.name).toBeLessThanOrEqual(s.spawn.maxY);
      if (placement === 'land') {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y) - 1, Math.floor(plan!.z)), s.name).toBe(B.STONE);
      } else if (placement === 'water') {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z)), s.name).toBe(B.WATER_0);
      } else {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z)), s.name).toBe(B.AIR);
      }
    }
  });
});

const CURATED: Record<number, {
  plan?: string; archetype?: string; paletteMain?: string; hz?: number;
  water?: boolean; air?: boolean; time?: string; group?: string; biomes?: number[];
  mount?: number; radius?: number; size?: [number, number]; flags?: Record<string, boolean>;
}> = {
  "152": {
    "plan": "quad",
    "paletteMain": "#7fc04a",
    "hz": 420,
    "size": [
      0.72,
      0.85
    ]
  },
  "153": {
    "plan": "quad",
    "paletteMain": "#74b84a",
    "hz": 360
  },
  "154": {
    "plan": "quad",
    "paletteMain": "#68ad48"
  },
  "155": {
    "plan": "quad",
    "paletteMain": "#eab44d",
    "hz": 470
  },
  "156": {
    "plan": "quad",
    "paletteMain": "#e6a23f",
    "hz": 400
  },
  "158": {
    "plan": "biped",
    "paletteMain": "#4f9bd8",
    "water": true,
    "group": "water",
    "flags": {
      "aquatic": true
    },
    "hz": 360
  },
  "159": {
    "plan": "biped",
    "paletteMain": "#4a92d4",
    "water": true,
    "group": "water",
    "flags": {
      "aquatic": true
    },
    "hz": 300
  },
  "160": {
    "plan": "biped",
    "paletteMain": "#4485cc",
    "water": true,
    "group": "water",
    "flags": {
      "aquatic": true
    },
    "hz": 210
  },
  "163": {
    "paletteMain": "#9b7e57",
    "time": "night",
    "air": true,
    "group": "air",
    "flags": {
      "flying": true,
      "nightSpawn": true
    },
    "hz": 420
  },
  "164": {
    "paletteMain": "#8f7a5a",
    "time": "night",
    "air": true,
    "group": "air",
    "flags": {
      "flying": true,
      "nightSpawn": true
    },
    "hz": 350
  },
  "165": {
    "plan": "insect",
    "paletteMain": "#e05b4b",
    "air": true,
    "group": "air",
    "flags": {
      "flying": true
    }
  },
  "166": {
    "plan": "insect",
    "paletteMain": "#e0524a",
    "air": true,
    "group": "air",
    "flags": {
      "flying": true
    }
  },
  "167": {
    "time": "night",
    "flags": {
      "climbs": true,
      "nightSpawn": true
    }
  },
  "169": {
    "paletteMain": "#8a5aa0",
    "time": "night",
    "air": true,
    "group": "air",
    "flags": {
      "flying": true,
      "nightSpawn": true
    },
    "hz": 820
  },
  "172": {
    "paletteMain": "#ebc332",
    "size": [
      0.55,
      0.68
    ]
  },
  "177": {
    "paletteMain": "#6fa84a",
    "hz": 700
  },
  "178": {
    "paletteMain": "#5f9c58",
    "hz": 560
  },
  "179": {
    "paletteMain": "#f1e6b0"
  },
  "180": {
    "plan": "biped",
    "paletteMain": "#f0c6d4",
    "hz": 660
  },
  "181": {
    "plan": "biped",
    "paletteMain": "#efc62f",
    "flags": {
      "provokedOnly": true
    },
    "hz": 520
  },
  "182": {
    "plan": "plant",
    "paletteMain": "#5fae48",
    "hz": 420
  },
  "183": {
    "plan": "blob",
    "paletteMain": "#4f97d3",
    "water": true,
    "group": "water",
    "flags": {
      "aquatic": true
    },
    "hz": 520
  },
  "184": {
    "plan": "biped",
    "paletteMain": "#4a96d6",
    "water": true,
    "group": "water",
    "flags": {
      "aquatic": true
    },
    "hz": 440
  },
  "185": {
    "plan": "biped",
    "archetype": "neutral",
    "paletteMain": "#b58a4f",
    "time": "day",
    "flags": {
      "provokedOnly": true,
      "nightSpawn": false
    },
    "hz": 190
  }
};

it('aplica os ajustes curados do lote (plano, arquétipo, paleta, flags, porte, spawn e montaria)', () => {
  for (const [key, exp] of Object.entries(CURATED)) {
    const s = speciesByNo(Number(key))!;
    expect(s, '#' + key).toBeDefined();
    if (exp.plan) expect(s.plan, s.name).toBe(exp.plan);
    if (exp.archetype) expect(s.archetype, s.name).toBe(exp.archetype);
    if (exp.paletteMain) expect(s.palette[0], s.name).toBe(exp.paletteMain);
    if (exp.hz !== undefined) expect(s.voice.hz, s.name).toBe(exp.hz);
    if (exp.size) expect(s.size, s.name).toEqual(exp.size);
    if (exp.water !== undefined) expect(s.spawn.water, s.name).toBe(exp.water);
    if (exp.air !== undefined) expect(s.spawn.air, s.name).toBe(exp.air);
    if (exp.time) expect(s.spawn.time, s.name).toBe(exp.time);
    if (exp.group) expect(s.spawn.group, s.name).toBe(exp.group);
    if (exp.biomes) expect(s.spawn.biomes, s.name).toEqual(exp.biomes);
    if (exp.mount !== undefined) expect(MOBS[s.kind].mount, s.name).toEqual({ seat: exp.mount });
    if (exp.radius !== undefined) expect(MOBS[s.kind].explodesRadius, s.name).toBe(exp.radius);
    for (const [flag, val] of Object.entries(exp.flags ?? {})) {
      expect(Boolean((s.flags as Record<string, unknown>)[flag]), s.name + ' flag ' + flag).toBe(val);
      expect(Boolean((MOBS[s.kind] as unknown as Record<string, unknown>)[flag]), s.name + ' def ' + flag).toBe(val);
    }
  }
});

it('flags especiais de B06: noturnas, aquáticas bípedes e Sudowoodo neutro diurno', () => {
  for (const no of [163, 164, 167, 169]) {
    const s = speciesByNo(no)!;
    expect(s.spawn.time, s.name).toBe('night');
    expect(s.spawn.minLight, s.name).toBe(0);
    expect(s.spawn.maxLight, s.name).toBe(7);
    expect(s.flags.nightSpawn, s.name).toBe(true);
    expect(MOBS[s.kind].nightSpawn, s.name).toBe(true);
  }
  expect(MOBS[1163].flying).toBe(true);
  expect(MOBS[1164].flying).toBe(true);
  for (const no of [158, 159, 160, 183, 184]) {
    const s = speciesByNo(no)!;
    expect(s.spawn.group, s.name).toBe('water');
    expect(s.spawn.water, s.name).toBe(true);
    expect(MOBS[s.kind].aquatic, s.name).toBe(true);
  }
  const sudo = speciesByNo(185)!;
  expect(sudo.archetype).toBe('neutral');
  expect(MOBS[sudo.kind].provokedOnly).toBe(true);
  expect(MOBS[sudo.kind].nightSpawn).toBeUndefined();
  expect(sudo.spawn.time).toBe('day');
});

describe('B06 — folha de contato aprovada', () => {
  it('gera a folha do lote com aprovador, vistas fixas, sem inválidos nem exceções', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'lote-b06-folha-'));
    try {
      const out = join(tmp, 'folha.svg');
      const stdout = execFileSync(process.execPath, [
        'scripts/contact-sheet.mjs',
        '--batch', String(BATCH_INDEX),
        '--aprovador', APPROVER,
        '--out', out,
      ], { encoding: 'utf8' });
      const meta = JSON.parse(stdout) as {
        species: number; approver: string; legacy: number; floatingExceptions: number; invalid: number;
        views: string[]; pxPerBlock: number;
      };
      expect(meta.species).toBe(COUNT);
      expect(meta.approver).toBe(APPROVER);
      expect(meta.legacy).toBe(0);
      expect(meta.floatingExceptions).toBe(0);
      expect(meta.invalid).toBe(0);
      expect(meta.views).toEqual(['front', 'side', 'back']);
      expect(meta.pxPerBlock).toBeGreaterThan(0);
      const generated = readFileSync(out, 'utf8');
      expect(generated).toContain('Aprovação responsável: ' + APPROVER);
      for (const s of batchSpecies()) {
        expect(generated, s.name).toContain('#' + String(s.no).padStart(4, '0') + ' ' + s.name);
        expect(generated, s.name).toContain('kind ' + s.kind);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
