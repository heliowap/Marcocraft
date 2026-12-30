import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  B, ITEM, LEGACY_MOBS, MOBS, SEA_LEVEL, SPECIES,
  ballFor, ballItemId, capturable, capturedKind, deriveSpeciesDrops, findNearDuplicateSilhouettes,
  floatingExceptions, generateSpeciesModel, isItemEligible, isLegendary, isMobEligible, isMythical,
  isPlaceholder, isRare, itemDef, kindOfNo, nextForm, resolveSpeciesKind, speciesByKind, speciesByNo,
  speciesBySlug, speciesDisplayName, speciesModelMeta, validateSpeciesModel, validateSpeciesPalette,
  type SpeciesBehaviorFlags, type SpeciesSpawnProfile, type SpeciesVoicePreset,
} from '@marcocraft/shared';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, isSpawnEligible, placementOf,
  planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt, type SpawnWorld,
} from '../../packages/server/src/spawn';
import { sound } from '../../packages/client/src/audio/events';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events';
import { captionOf } from '../../packages/client/src/audio/captions';
import { voicePreset } from '../../packages/client/src/audio/voice';

const FROM = 588;
const TO = 618;
const EXPECTED = 31;
const BATCH = 'b19';
const LEGACY_NOS = new Set<number>();

interface JsonRow {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
  form?: string | null;
}
interface JsonFile { species: JsonRow[] }
interface SpecialFile { legendary: number[]; mythical: number[] }

const json = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as JsonFile;
const special = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as SpecialFile;
const ROWS = json.species.filter(row => row.no >= FROM && row.no <= TO);
const RANGE = SPECIES.filter(s => s.no >= FROM && s.no <= TO);
const NEW = RANGE.filter(s => !s.legacy);
const LEGACY = RANGE.filter(s => s.legacy);

function rarityOf(no: number): 'common' | 'legendary' | 'mythical' {
  if (special.legendary.includes(no)) return 'legendary';
  if (special.mythical.includes(no)) return 'mythical';
  return 'common';
}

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
  } as unknown as SpawnWorld;
  return { world, getBlock };
}

interface Curated {
  plan?: string;
  archetype?: string;
  palette?: readonly string[];
  flags?: Partial<SpeciesBehaviorFlags>;
  absentFlags?: readonly (keyof SpeciesBehaviorFlags)[];
  spawn?: Partial<SpeciesSpawnProfile>;
  voice?: Partial<SpeciesVoicePreset>;
  mount?: { seat: number };
}

// Ajustes curados deste lote: cogumelos/jellyfish/plantas/engrenagens/serpentes, paletas de
// aparência, spawn de Alomomola/Stunfisk e vozes ajustadas.
const CURATED: Record<number, Curated> = {
  589: {
    plan: 'biped', palette: ['#8b909c', '#7a4a55', '#d6d8dc', '#1b1a24'],
    flags: { climbs: true, nightSpawn: true }, voice: { hz: 205, size: 1.28 },
  },
  590: { plan: 'blob', palette: ['#c94f4a', '#e7dfd0', '#e9e1d4', '#1b1a24'] },
  591: { palette: ['#b85a52', '#e4dccb', '#e9e2d5', '#1b1a24'] },
  592: { plan: 'float', flags: { aquatic: true, nightSpawn: true }, spawn: { water: true, group: 'water', time: 'night' } },
  593: {
    plan: 'float', flags: { aquatic: true, nightSpawn: true },
    spawn: { water: true, group: 'water', time: 'night' }, voice: { hz: 165, size: 1.2 },
  },
  594: { palette: ['#e58aa8', '#c25f82', '#f4d3de', '#1b1a24'], spawn: { water: true, group: 'water', biomes: [6, 7] } },
  595: { palette: ['#e2c43e', '#6b5aa8', '#f2e8b8', '#1b1a24'] },
  596: { palette: ['#dcc03a', '#6656a0', '#efe4b2', '#1b1a24'] },
  597: { plan: 'blob' },
  598: { plan: 'plant', palette: ['#5f9c52', '#8c95a6', '#cfe0c2', '#1b1a24'] },
  599: { plan: 'mech' },
  601: { plan: 'mech' },
  602: { plan: 'fish', palette: ['#e9dc86', '#b39b34', '#f2edcb', '#1b1a24'] },
  603: { plan: 'serpent', palette: ['#5486c2', '#d8c23f', '#cfdbe4', '#1b1a24'] },
  604: {
    plan: 'serpent', palette: ['#456fa8', '#d4b93a', '#c6d3de', '#1b1a24'],
    voice: { hz: 360, size: 1.2 },
  },
  605: { plan: 'biped', palette: ['#a3a6ba', '#5e8fd0', '#dfe0e6', '#1b1a24'] },
  606: { palette: ['#9893b2', '#6f5fc0', '#d8d6e4', '#1b1a24'] },
  610: { palette: ['#6fae5a', '#c9544a', '#d8e4b4', '#1b1a24'] },
  611: { palette: ['#6a9f57', '#b64e3f', '#d8e4b4', '#1b1a24'] },
  612: { plan: 'biped', palette: ['#b0b03e', '#c9483e', '#e6e0a8', '#1b1a24'] },
  615: { plan: 'float' },
  617: { plan: 'biped', palette: ['#6f7fa8', '#d08ab8', '#d8dbe4', '#1b1a24'] },
  618: { plan: 'fish', spawn: { biomes: [5, 2, 4], group: 'land', water: false } },
};

describe('B19 (#0588–#0618): integridade, modelo, voz, captura e spawn', () => {
  it('integridade da faixa contra JSON, catálogo e arquivo do lote', () => {
    expect(ROWS).toHaveLength(EXPECTED);
    expect(RANGE).toHaveLength(EXPECTED);
    expect(NEW).toHaveLength(EXPECTED);
    expect(LEGACY).toHaveLength(0);
    expect(RANGE.map(s => s.no)).toEqual(Array.from({ length: EXPECTED }, (_, i) => FROM + i));
    expect(ROWS.map(r => r.no)).toEqual(RANGE.map(s => s.no));
    expect(new Set(RANGE.map(s => s.kind)).size).toBe(EXPECTED);

    const src = readFileSync(`packages/shared/src/species/${BATCH}.ts`, 'utf8');
    for (const raw of ROWS) {
      const s = speciesByNo(raw.no)!;
      expect(s, `#${raw.no}`).toBeDefined();
      expect(s.name, `#${raw.no}`).toBe(raw.name);
      expect(s.slug, `#${raw.no}`).toBe(raw.slug);
      expect(s.types, `#${raw.no}`).toEqual(raw.types);
      expect(s.stats, `#${raw.no}`).toEqual({
        hp: raw.hp, atk: raw.atk, def: raw.def, spa: raw.spa, spd: raw.spd, spe: raw.spe, total: raw.total,
      });
      expect(s.form, `#${raw.no}`).toBe(raw.form ?? null);
      expect(s.done, `#${raw.no} done`).toBe(true);
      expect(isPlaceholder(s), `#${raw.no} placeholder`).toBe(false);
      expect(s.legacy, `#${raw.no} legado`).toBe(LEGACY_NOS.has(raw.no));
      expect(s.kind, `#${raw.no} kind`).toBe(1000 + raw.no);
      expect(kindOfNo(raw.no), `#${raw.no} kindOfNo`).toBe(s.kind);
      expect(s.classicName, `#${raw.no} clássico`).toBeNull();
      expect(s.rarity, `#${raw.no} raridade`).toBe(rarityOf(raw.no));
      expect(s.rarity).toBe('common');
      expect(s.spawn.enabled, `#${raw.no} spawn`).toBe(true);
      expect(s.spawn.weight, `#${raw.no} peso`).toBe(100);
      expect(s.spawn.biomes.length, `#${raw.no} biomas`).toBeGreaterThan(0);
      expect(s.spawn.biomes.every(b => Number.isInteger(b) && b >= 0 && b <= 7), `#${raw.no} bioma`).toBe(true);
      expect(s.spawn.minLight).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxLight).toBeLessThanOrEqual(15);
      expect(s.spawn.minLight).toBeLessThanOrEqual(s.spawn.maxLight);
      expect(s.spawn.minY).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxY).toBeLessThanOrEqual(256);
      expect(s.spawn.minY).toBeLessThanOrEqual(s.spawn.maxY);
      expect(s.spawn.group, `#${raw.no} grupo`).toBe(s.spawn.water ? 'water' : s.spawn.air ? 'air' : 'land');

      const line = src.split('\n').find(l => l.includes(`{ no: ${raw.no},`));
      expect(line, `#${raw.no} em ${BATCH}.ts`).toBeDefined();
      expect(line).toContain('done: true');
      expect(line).not.toContain('done: false');
      expect(line).not.toContain('legacy: true');
    }
  });

  it('modelos voxel gerados válidos, paletas e silhuetas únicas no lote', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of NEW) {
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette, s.name).toHaveLength(4);
      const meta = speciesModelMeta(s);
      expect(meta, s.name).toEqual({
        plan: s.plan, width: s.size[0], height: s.size[1], palette: s.palette, seed: s.seed,
      });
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
      expect(spec.boxes.every(b => (s.palette as readonly string[]).includes(b.color)), s.name).toBe(true);
      entries.push({ kind: s.kind, spec });
    }
    expect(entries).toHaveLength(NEW.length);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });

  it('voz única e determinística nos dois Temas, com legendas', () => {
    const states = ['idle', 'hurt', 'die'] as const;
    const statesPt = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    const signatures = new Set<string>();
    for (const s of RANGE) {
      for (const state of states) {
        const event = `mob_${state}_${s.kind}`;
        const aurora = sound(event, true);
        const classic = sound(event, false);
        expect(aurora, `${s.name} ${event} Aurora`).toBeDefined();
        expect(classic, `${s.name} ${event} Clássico`).toBeDefined();
        expect(aurora!.bus).toBe('volumeMobs');
        expect(classic!.bus).toBe('volumeMobs');
        expect(aurora!.layers.length).toBeGreaterThan(0);
        expect(classic!.layers.length).toBeGreaterThan(0);
        expect(aurora!.layers.some(l => l.mouth), `${s.name} Aurora boca`).toBe(true);
        expect(classic!.layers.some(l => l.mouth), `${s.name} Clássico sem boca`).toBe(false);
        for (const layer of [...aurora!.layers, ...classic!.layers]) {
          expect(Number.isFinite(layer.hz), event).toBe(true);
          expect(Number.isFinite(layer.end), event).toBe(true);
          expect(Math.min(layer.hz, layer.end), event).toBeGreaterThan(20);
        }
        expect(captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true), event)
          .toBe(`${s.name} ${statesPt[state]}`);
        expect(captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false), event)
          .toBe(`${s.classicName ?? s.name} ${statesPt[state]}`);
      }
      if (s.legacy) continue;
      const preset = voicePreset(s);
      expect(preset, s.name).toEqual(voicePreset(s));
      expect(preset.kind).toBe(s.kind);
      expect(preset.no).toBe(s.no);
      expect(preset.hz).toBe(s.voice.hz);
      expect(preset.size).toBe(s.voice.size);
      expect(preset.rasp).toBe(s.voice.rasp);
      expect(preset.syllables.idle.length).toBeGreaterThanOrEqual(2);
      expect(preset.syllables.hurt.length).toBeGreaterThan(0);
      expect(preset.syllables.die.length).toBeGreaterThan(0);
      for (const version of preset.syllables.idle) expect(version.length).toBeGreaterThan(0);
      signatures.add(JSON.stringify([preset.hz, preset.size, preset.rasp, preset.syllables]));
      const versions = auroraEvents.get(`mob_idle_${s.kind}`)!;
      expect(versions.length, s.name).toBeGreaterThan(1);
      expect(versions[0], s.name).not.toBe(versions[1]);
      expect(sound(`mob_idle_${s.kind}`, true, () => 0), s.name).toBe(versions[0]);
    }
    expect(signatures.size).toBe(NEW.length);
  });

  it('esfera, captura, Esfera Mestra por raridade, drops e resolução de slug', () => {
    const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
    for (const s of RANGE) {
      const kind = s.kind;
      const rare = s.rarity !== 'common';
      expect(isMobEligible(kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(kind, 'classic'), s.name).toBe(s.legacy);
      expect(kindOfNo(s.no)).toBe(kind);
      expect(s.ball).toBe(1600 + kind);
      expect(s.ball).toBe(ballItemId(kind));
      expect(capturable(kind), s.name).toBe(true);
      expect(capturedKind(s.ball), s.name).toBe(kind);
      expect(isRare(kind)).toBe(rare);
      expect(isLegendary(kind)).toBe(s.rarity === 'legendary');
      expect(isMythical(kind)).toBe(s.rarity === 'mythical');
      expect(s.flags.legendary).toBe(s.rarity === 'legendary');
      expect(s.flags.mythical).toBe(s.rarity === 'mythical');
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.id).toBe(s.ball);
      expect(item.stack).toBe(1);
      expect(item.tile).toBe(rare ? 219 : 217);
      expect(item.name).toBe(`esfera_ocupada_${kind}`);
      expect(item.desc).toBe(`Esfera com ${s.name}`);
      expect(ballFor(kind)).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      expect(isItemEligible(s.ball, 'pokemon')).toBe(true);
      expect(isItemEligible(s.ball, 'classic')).toBe(s.legacy);

      expect(resolveSpeciesKind(s.slug)).toBe(kind);
      expect(resolveSpeciesKind(s.name)).toBe(kind);
      expect(resolveSpeciesKind(s.name.toLowerCase())).toBe(kind);
      expect(resolveSpeciesKind(`#${String(s.no).padStart(3, '0')}`)).toBe(kind);
      expect(resolveSpeciesKind(String(s.no))).toBe(kind);
      expect(speciesBySlug(s.slug)).toBe(s);
      expect(speciesByNo(s.no)).toBe(s);
      expect(speciesByKind(kind)).toBe(s);
      expect(speciesDisplayName(kind, true)).toBe(s.name);
      expect(speciesDisplayName(kind, false)).toBe(s.classicName ?? s.name);
      if (s.classicName) expect(resolveSpeciesKind(s.classicName)).toBe(kind);
      expect(nextForm(kind)).toBeUndefined();

      const def = MOBS[kind]!;
      expect(def, s.name).toBeDefined();
      if (s.legacy) {
        expect(def).toBe(LEGACY_MOBS[kind]);
        continue;
      }
      expect(def.speciesNo).toBe(s.no);
      expect(def.width).toBe(s.size[0]);
      expect(def.height).toBe(s.size[1]);
      expect(def.category).toBe(s.category);
      expect(def.provokedOnly).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
      const aquatic = s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true);
      expect(def.aquatic).toBe(aquatic);
      expect(def.flying).toBe(s.flags.flying === true);
      expect(def.climbs).toBe(s.flags.climbs === true);
      expect(def.nightSpawn).toBe(s.flags.nightSpawn);
      expect(def.burnsInSun).toBe(s.flags.burnsInSun === true);
      expect(def.explodes).toBe(s.flags.explodes === true);
      expect(def.shootsArrows).toBe(s.flags.shootsArrows === true);
      expect(def.legendary).toBe(s.rarity === 'legendary');
      expect(def.mythical).toBe(s.rarity === 'mythical');

      expect(def.drops).toEqual(deriveSpeciesDrops(s));
      expect(def.drops.length, s.name).toBeGreaterThan(0);
      let expectedDrops = 0;
      for (const d of def.drops) {
        expect(itemDef(d.item), `${s.name} item ${d.item}`).toBeDefined();
        expect(legacyFood.has(d.item), s.name).toBe(false);
        expect(d.min).toBeGreaterThanOrEqual(0);
        expect(d.max).toBeLessThanOrEqual(1);
        expect(d.chance).toBeGreaterThan(0);
        expect(d.chance).toBeLessThanOrEqual(0.6);
        expectedDrops += d.chance * ((d.min + d.max) / 2);
      }
      expect(expectedDrops, s.name).toBeLessThan(0.6);
      expect(def.drops.some(d => d.item === ITEM.CRISTALITA), s.name).toBe(rare);

      if (s.mount) expect(def.mount, s.name).toEqual(s.mount);
      else if (aquatic || s.flags.explodes || s.archetype === 'hostile' || s.size[0] < 1.1 || s.size[1] < 1.6) {
        expect(def.mount, s.name).toBeUndefined();
      } else {
        const seat = Math.round(Math.max(0.9, Math.min(1.5, s.size[1] * 0.55)) * 100) / 100;
        expect(def.mount, s.name).toEqual({ seat });
      }
    }
  });

  it('spawn habilitado no Pokémon, coerente com bioma/hora/altura/luz e RNG controlados', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    expect(POKEMON_SPAWN_TABLE.speciesCount).toBe(SPECIES.length);
    for (const s of RANGE) {
      expect(s.spawn.enabled, s.name).toBe(true);
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      const placement = placementOf(s);
      expect(placement, s.name).toBe(s.spawn.water ? 'water' : s.spawn.air ? 'air' : 'land');
      expect(s.spawn.water && s.spawn.air, s.name).toBe(false);
      const nightValues = s.spawn.time === 'any' ? [false, true] : [s.spawn.time === 'night'];

      for (const biome of s.spawn.biomes) {
        for (const night of nightValues) {
          const env = { biome, placement, night, y: s.spawn.minY, light: night ? 0 : 15 };
          expect(speciesCanSpawnAt(s, env, 'pokemon'), `${s.name} ${biome}/${night}`).toBe(true);
          expect(speciesCanSpawnAt(s, env, 'classic'), `${s.name} clássico`).toBe(false);
        }
      }

      const biome = s.spawn.biomes[0];
      const night = s.spawn.time === 'night';
      const env = { biome, placement, night, y: s.spawn.minY, light: night ? 0 : 15 };
      expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), `${s.name} y+`).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.minY - 1 }), `${s.name} y-`).toBe(false);
      const wrongBiome = Array.from({ length: 8 }, (_, i) => i).find(b => !s.spawn.biomes.includes(b));
      if (wrongBiome !== undefined) expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente`).toBe(false);
      if (s.spawn.maxLight < 15) {
        expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), `${s.name} luz+`).toBe(false);
      }
      if (s.spawn.minLight > 0) {
        expect(profileAllows(s, { ...env, light: s.spawn.minLight - 1 }), `${s.name} luz-`).toBe(false);
      }
      if (s.spawn.time === 'day') {
        expect(profileAllows(s, { ...env, night: true, light: 4 }), `${s.name} noite`).toBe(false);
      } else if (s.spawn.time === 'night') {
        expect(profileAllows(s, { ...env, night: false, light: 15 }), `${s.name} dia`).toBe(false);
      }

      const entry = POKEMON_SPAWN_TABLE.entries({ biome, placement, night }).find(e => e.kind === s.kind);
      expect(entry, `${s.name} no índice`).toBeDefined();
      expect(entry!.group).toBe(s.spawn.group);
      expect(entry!.weight).toBe(s.spawn.weight);
      expect(new SpawnTable([s], 'pokemon').speciesCount).toBe(1);

      for (const n of nightValues) {
        const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
        const mock = constantWorld(biome, ground, placement === 'water');
        const table = new SpawnTable([s], 'pokemon');
        const player = { id: 1, x: 8.5, z: 8.5 };
        const plan = planPokemonSpawn({
          world: mock.world, get: mock.getBlock, table, players: [player], player,
          counts: collectWildCounts([], [player]), caps: spawnCaps(2), difficulty: 2,
          night: n, rng: seededRng(9000 + s.no + (n ? 1 : 0)),
        });
        expect(plan, `${s.name} plano ${n ? 'noite' : 'dia'}`).toBeDefined();
        expect(plan!.kind).toBe(s.kind);
        expect(plan!.y).toBeGreaterThanOrEqual(s.spawn.minY);
        expect(plan!.y).toBeLessThanOrEqual(s.spawn.maxY);
        expect(speciesCanSpawnAt(s, {
          biome, placement, y: plan!.y, light: n ? 4 : 15, night: n,
        }, 'pokemon'), `${s.name} plano perfil`).toBe(true);
        if (placement === 'land') {
          expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y) - 1, Math.floor(plan!.z))).toBe(B.STONE);
        } else if (placement === 'water') {
          expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z))).toBe(B.WATER_0);
        } else {
          expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z))).toBe(B.AIR);
        }
      }
    }
  });

  it('ajustes curados do lote estão aplicados no catálogo e no MobDef', () => {
    expect(Object.keys(CURATED).length).toBeGreaterThanOrEqual(8);
    for (const [noStr, want] of Object.entries(CURATED)) {
      const s = speciesByNo(Number(noStr))!;
      expect(s, `#${noStr}`).toBeDefined();
      if (want.plan) expect(s.plan, s.name).toBe(want.plan);
      if (want.archetype) expect(s.archetype, s.name).toBe(want.archetype);
      if (want.palette) expect(s.palette, s.name).toEqual(want.palette);
      if (want.flags) expect(s.flags, s.name).toMatchObject(want.flags);
      for (const key of want.absentFlags ?? []) expect(s.flags[key], `${s.name} ${key}`).toBeUndefined();
      if (want.spawn) expect(s.spawn, s.name).toMatchObject(want.spawn);
      if (want.voice) expect(s.voice, s.name).toMatchObject(want.voice);
      if (want.mount) expect(MOBS[s.kind].mount, s.name).toEqual(want.mount);
      const def = MOBS[s.kind];
      expect(def.flying, s.name).toBe(s.flags.flying === true);
      expect(def.aquatic, s.name).toBe(
        s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true),
      );
      expect(def.climbs, s.name).toBe(s.flags.climbs === true);
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
    }
  });
});
