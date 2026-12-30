import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  B, ITEM, MOBS, SPECIES, SEA_LEVEL,
  ballFor, ballItemId, capturable, capturedKind,
  findNearDuplicateSilhouettes, floatingExceptions, generateSpeciesModel,
  isItemEligible, isLegendary, isMobEligible, isMythical, isPlaceholder, isRare,
  itemDef, kindOfNo, nextForm, resolveSpeciesKind, speciesByKind, speciesByNo,
  speciesBySlug, speciesDisplayName, speciesModelMeta, validateSpeciesModel, validateSpeciesPalette,
  type Species,
} from '@marcocraft/shared';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, effectiveLight, isSpawnEligible,
  placementOf, planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt,
} from '../../packages/server/src/spawn';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events.js';
import { captionOf } from '../../packages/client/src/audio/captions.js';
import { sound } from '../../packages/client/src/audio/events.js';
import { createRng } from '../../packages/client/src/audio/random.js';
import { voicePreset } from '../../packages/client/src/audio/voice.js';

const BATCH_ID = 'b32';
const FIRST = 996;
const LAST = 1025;

const JSON_ROWS = (JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as {
  species: Array<{ no: number; name: string; slug: string; types: string[]; total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number; form: string | null }>;
}).species;
const SPECIAL = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };
const BATCH_RAW = readFileSync(`packages/shared/src/species/${BATCH_ID}.ts`, 'utf8');
const BATCH = SPECIES.filter(s => s.no >= FIRST && s.no <= LAST);
const BATCH_JSON = JSON_ROWS.filter(s => s.no >= FIRST && s.no <= LAST);

const rarityOf = (no: number): 'legendary' | 'mythical' | 'common' =>
  SPECIAL.legendary.includes(no) ? 'legendary' : SPECIAL.mythical.includes(no) ? 'mythical' : 'common';

interface CuratedExpectation {
  no: number;
  plan?: string;
  archetype?: string;
  palette?: readonly string[];
  size?: readonly [number, number];
  flags?: Record<string, unknown>;
  spawn?: Partial<{ enabled: boolean; water: boolean; air: boolean; biomes: readonly number[]; minLight: number; maxLight: number; time: string; minY: number; maxY: number; weight: number; group: string }>;
  voice?: Partial<{ hz: number; size: number; rasp: number; bend: number; pulses: number; breath: number }>;
  mount?: { seat: number };
}

const CURATED: readonly CuratedExpectation[] = [
  { no: 996, plan: 'biped', flags: {} },
  { no: 997, plan: 'biped', flags: { nightSpawn: true } },
  { no: 998, plan: 'biped', size: [1.7, 2.2], voice: { hz: 205, size: 1.16, rasp: 0.25, bend: 0.62, pulses: 3, breath: 4100 }, flags: { nightSpawn: true } },
  { no: 1000, plan: 'biped', palette: ['#d9b64a', '#8e8aa8', '#f1e6b8', '#1b1a24'], size: [1.28, 1.72], voice: { hz: 300, size: 1.42, rasp: 0.12, bend: 1.1, pulses: 1, breath: 1050 }, flags: { provokedOnly: true } },
  { no: 1004, plan: 'fish', size: [1.1, 1.55], voice: { hz: 380, size: 1.5, rasp: 0.18, bend: 0.95, pulses: 1, breath: 1200 }, flags: { provokedOnly: true, nightSpawn: true }, spawn: { weight: 4, group: 'rare', time: 'any' } },
  { no: 1005, palette: ['#3f4c78', '#a8433f', '#c9bdd9', '#1b1a24'], flags: { nightSpawn: true } },
  { no: 1006, plan: 'biped', size: [1.55, 1.98], flags: { nightSpawn: true } },
  { no: 1007, plan: 'biped', size: [1.85, 2.55], flags: { provokedOnly: true }, mount: { seat: 1.4 }, spawn: { biomes: [0, 4, 3], minLight: 0, maxLight: 15, time: 'any', group: 'rare', weight: 4 } },
  { no: 1008, plan: 'serpent', size: [1.85, 2.55], flags: { provokedOnly: true }, mount: { seat: 1.4 }, spawn: { biomes: [0, 1, 4, 3], minLight: 0, maxLight: 15, time: 'any', group: 'rare', weight: 4 } },
  { no: 1009, plan: 'serpent', flags: { aquatic: true } },
  { no: 1010, plan: 'quad', flags: {} },
  { no: 1011, plan: 'plant', size: [0.95, 1.25], voice: { hz: 352, size: 1.58, rasp: 0.1, bend: 0.9, pulses: 2, breath: 1260 }, flags: {} },
  { no: 1015, plan: 'biped', size: [1.25, 1.7], voice: { hz: 450, size: 1.46, rasp: 0.08, bend: 0.66, pulses: 2, breath: 1450 }, flags: { provokedOnly: true } },
  { no: 1016, plan: 'bird', size: [1.45, 1.95], voice: { hz: 480, size: 1.38, rasp: 0.08, bend: 1.41, pulses: 1, breath: 2200 }, flags: { provokedOnly: true } },
  { no: 1017, palette: ['#62ac45', '#2f7568', '#c8dbab', '#1b1a24'], size: [1.15, 1.55], voice: { hz: 350, size: 1.5, rasp: 0.04, bend: 1.77, pulses: 4, breath: 2050 }, flags: { provokedOnly: true } },
  { no: 1018, plan: 'mech', size: [1.7, 2.15], voice: { hz: 170, size: 1.18, rasp: 0.18, bend: 1, pulses: 3, breath: 3050 }, flags: { nightSpawn: true } },
  { no: 1019, plan: 'serpent', size: [1.5, 2], flags: {} },
  { no: 1021, plan: 'serpent', size: [1.65, 2.3], flags: { provokedOnly: true } },
  { no: 1023, plan: 'biped', size: [1.5, 1.95], flags: { provokedOnly: true } },
  { no: 1024, palette: ['#4fa7a0', '#7f6fd8', '#e8e3c8', '#1b1a24'], size: [1.42, 1.82], voice: { hz: 360, size: 1.45, rasp: 0.03, bend: 0.84, pulses: 1, breath: 3100 }, flags: { provokedOnly: true } },
  { no: 1025, size: [1.05, 1.45], voice: { hz: 430, size: 1.45, rasp: 0.12, bend: 1.36, pulses: 4, breath: 1620 }, flags: { provokedOnly: true, nightSpawn: true }, spawn: { weight: 2, group: 'rare', time: 'any' } },
];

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

describe(`lote ${BATCH_ID} (#${FIRST}–#${LAST})`, () => {
  it('integridade da faixa: 30 espécies, dados do JSON, catálogo, done e sem placeholder', () => {
    expect(BATCH).toHaveLength(30);
    expect(BATCH.map(s => s.no)).toEqual(Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i));
    expect(BATCH_JSON).toHaveLength(30);
    expect(BATCH_RAW.match(/\{ no: \d+,/g)).toHaveLength(30);
    expect(BATCH_RAW).not.toMatch(/done:\s*false/);
    const sourceNos = [...BATCH_RAW.matchAll(/\{ no: (\d+), done: true,/g)].map(m => Number(m[1]));
    expect(sourceNos).toEqual(Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i));
    for (const raw of BATCH_JSON) {
      const s = speciesByNo(raw.no);
      expect(s, `#${raw.no}`).toBeDefined();
      expect(s!.name).toBe(raw.name);
      expect(s!.slug).toBe(raw.slug);
      expect(s!.types).toEqual(raw.types);
      expect(s!.form).toBe(raw.form);
      expect(s!.stats).toEqual({
        hp: raw.hp, atk: raw.atk, def: raw.def, spa: raw.spa, spd: raw.spd, spe: raw.spe, total: raw.total,
      });
      expect(s!.rarity).toBe(rarityOf(raw.no));
      expect(s!.kind).toBe(1000 + raw.no);
      expect(s!.kind).toBe(kindOfNo(raw.no));
      expect(s!.legacy).toBe(false);
      expect(s!.classicName).toBeNull();
      expect(s!.done).toBe(true);
      expect(isPlaceholder(s!)).toBe(false);
      expect(speciesByKind(s!.kind)).toBe(s);
      expect(speciesBySlug(s!.slug)).toBe(s);
    }
  });

  it('ajustes curados do lote conferem no catálogo e no MobDef', () => {
    expect(CURATED.length).toBeGreaterThanOrEqual(21);
    for (const c of CURATED) {
      const s = speciesByNo(c.no)!;
      expect(s, `#${c.no}`).toBeDefined();
      if (c.plan) expect(s.plan, `#${c.no} plano`).toBe(c.plan);
      if (c.archetype) expect(s.archetype, `#${c.no} arquétipo`).toBe(c.archetype);
      if (c.palette) expect(s.palette, `#${c.no} paleta`).toEqual(c.palette);
      if (c.size) expect(s.size, `#${c.no} porte`).toEqual(c.size);
      if (c.voice) expect(s.voice, `#${c.no} voz`).toMatchObject(c.voice);
      if (c.flags) {
        const rarity = rarityOf(c.no);
        expect(s.flags, `#${c.no} flags`).toEqual({
          ...c.flags,
          legendary: rarity === 'legendary',
          mythical: rarity === 'mythical',
        });
      }
      if (c.spawn) expect(s.spawn, `#${c.no} spawn`).toMatchObject(c.spawn);
      if (c.mount) {
        expect(s.mount, `#${c.no} mount`).toEqual(c.mount);
        expect(MOBS[s.kind].mount, `#${c.no} MobDef mount`).toEqual(c.mount);
      }
    }
  });

  it('modelos voxel gerados: válidos, 10–30 caixas, paleta e silhuetas distintas', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of BATCH) {
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette, s.name).toHaveLength(4);
      const meta = speciesModelMeta(s);
      const spec = generateSpeciesModel(meta);
      expect(spec.plan, s.name).toBe(s.plan);
      expect(spec.palette, s.name).toEqual(s.palette);
      expect(spec.boxes.length, s.name).toBeGreaterThanOrEqual(10);
      expect(spec.boxes.length, s.name).toBeLessThanOrEqual(30);
      expect(validateSpeciesModel(spec, { complete: true }), s.name).toEqual([]);
      expect(floatingExceptions(spec.boxes), s.name).toEqual([]);
      expect(spec.boxes.some(b => b.part === 'body'), s.name).toBe(true);
      expect(spec.boxes.some(b => b.part === 'head'), s.name).toBe(true);
      expect(spec.boxes.filter(b => b.part === 'limb' || b.part === 'tail' || b.part === 'wing').length, s.name).toBeGreaterThan(0);
      expect(spec, s.name).toEqual(generateSpeciesModel(meta));
      entries.push({ kind: s.kind, spec });
    }
    expect(entries).toHaveLength(30);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });

  it('vozes procedurais únicas/determinísticas e legendas nos dois Temas', () => {
    const signatures = new Set<string>();
    const voiceParams = new Set<string>();
    for (const s of BATCH) {
      const preset = voicePreset(s);
      expect(preset).toEqual(voicePreset(s));
      expect(preset.kind, s.name).toBe(s.kind);
      expect(preset.no, s.name).toBe(s.no);
      expect(preset.hz, s.name).toBe(s.voice.hz);
      expect(preset.size, s.name).toBe(s.voice.size);
      expect(preset.rasp, s.name).toBe(s.voice.rasp);
      expect(preset.syllables.idle.length, s.name).toBeGreaterThanOrEqual(2);
      expect(preset.syllables.hurt.length, s.name).toBeGreaterThan(0);
      expect(preset.syllables.die.length, s.name).toBeGreaterThan(0);
      signatures.add(JSON.stringify([preset.hz, preset.size, preset.rasp, preset.bend, preset.pulses, preset.breath, preset.syllables]));
      voiceParams.add(JSON.stringify(s.voice));
      const idleName = `mob_idle_${s.kind}`;
      const versions = auroraEvents.get(idleName)!;
      expect(versions.length, idleName).toBeGreaterThan(1);
      expect(versions[0], idleName).not.toBe(versions[1]);
      expect(sound(idleName, true, () => 0), idleName).toBe(versions[0]);
      expect(sound(idleName, true, () => .999999), idleName).toBe(versions[versions.length - 1]);
      const picks = (seed: number) => {
        const rng = createRng(seed);
        return [sound(idleName, true, rng), sound(idleName, true, rng), sound(idleName, true, rng)]
          .map(event => versions.indexOf(event!));
      };
      expect(picks(2026), idleName).toEqual(picks(2026));
      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${s.kind}`;
        for (const inAurora of [true, false]) {
          const result = sound(event, inAurora);
          const label = `${s.name} ${event} ${inAurora ? 'Aurora' : 'Clássico'}`;
          expect(result, label).toBeDefined();
          expect(result!.bus, label).toBe('volumeMobs');
          expect(result!.layers.length, label).toBeGreaterThan(0);
          for (const layer of result!.layers) {
            expect(Math.min(layer.hz, layer.end), label).toBeGreaterThan(20);
            expect(layer.duration, label).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + 0.003);
          }
          expect(result!.layers.some(l => l.mouth), label).toBe(inAurora);
        }
        const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
        expect(captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true), event)
          .toBe(`${s.name} ${states[state]}`);
        expect(captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false), event)
          .toBe(`${s.name} ${states[state]}`);
      }
    }
    expect(signatures.size).toBe(BATCH.length);
    expect(voiceParams.size).toBe(BATCH.length);
  });

  it('esferas ocupadas, captura, raridade, slug e drops derivados', () => {
    const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
    for (const s of BATCH) {
      const rarity = rarityOf(s.no);
      const rare = rarity !== 'common';
      expect(s.rarity).toBe(rarity);
      expect(isRare(s.kind), s.name).toBe(rare);
      expect(isLegendary(s.kind), s.name).toBe(rarity === 'legendary');
      expect(isMythical(s.kind), s.name).toBe(rarity === 'mythical');
      expect(s.flags.legendary, s.name).toBe(rarity === 'legendary');
      expect(s.flags.mythical, s.name).toBe(rarity === 'mythical');

      expect(s.ball).toBe(ITEM.POKEBOLA + s.kind);
      expect(s.ball).toBe(ballItemId(s.kind));
      expect(capturable(s.kind)).toBe(true);
      expect(capturedKind(s.ball)).toBe(s.kind);
      expect(ballFor(s.kind)).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.name).toBe(`esfera_ocupada_${s.kind}`);
      expect(item.desc).toBe(`Esfera com ${s.name}`);
      expect(item.tile).toBe(rare ? 219 : 217);
      expect(item.stack).toBe(1);
      expect(isItemEligible(s.ball, 'pokemon')).toBe(true);
      expect(isItemEligible(s.ball, 'classic')).toBe(false);

      expect(resolveSpeciesKind(s.slug)).toBe(s.kind);
      expect(resolveSpeciesKind(s.name)).toBe(s.kind);
      expect(resolveSpeciesKind(s.name.toLowerCase())).toBe(s.kind);
      expect(resolveSpeciesKind(`#${String(s.no).padStart(3, '0')}`)).toBe(s.kind);
      expect(resolveSpeciesKind(String(s.no))).toBe(s.kind);
      expect(speciesDisplayName(s.kind, true)).toBe(s.name);
      expect(speciesDisplayName(s.kind, false)).toBe(s.name);
      expect(nextForm(s.kind)).toBeUndefined();

      const def = MOBS[s.kind]!;
      expect(def, s.name).toBeDefined();
      expect(def.drops.length, s.name).toBeGreaterThan(0);
      let expectedValue = 0;
      const dropItems = new Set<number>();
      for (const d of def.drops) {
        expect(itemDef(d.item), `${s.name} item ${d.item}`).toBeDefined();
        expect(legacyFood.has(d.item), s.name).toBe(false);
        expect(dropItems.has(d.item), `${s.name} drop duplicado`).toBe(false);
        dropItems.add(d.item);
        expect(d.min).toBeGreaterThanOrEqual(0);
        expect(d.max).toBeLessThanOrEqual(1);
        expect(d.chance).toBeGreaterThan(0);
        expect(d.chance).toBeLessThanOrEqual(0.6);
        expectedValue += d.chance * ((d.min + d.max) / 2);
      }
      expect(expectedValue, s.name).toBeLessThan(0.6);
      expect(dropItems.has(ITEM.CRISTALITA), s.name).toBe(rare);
    }
  });

  it('elegibilidade Pokémon, spawn coerente e zero no mundo Clássico', () => {
    expect(BATCH.filter(s => s.flags.provokedOnly).map(s => s.no)).toEqual([1000, 1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1021, 1023, 1024, 1025]);
    expect(BATCH.filter(s => s.flags.nightSpawn).map(s => s.no)).toEqual([997, 998, 999, 1001, 1002, 1003, 1004, 1005, 1006, 1012, 1013, 1018, 1020, 1022, 1025]);
    expect(BATCH.filter(s => s.flags.legendary).map(s => s.no)).toEqual([1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024]);
    expect(BATCH.filter(s => s.flags.mythical).map(s => s.no)).toEqual([1025]);
    expect(BATCH.filter(s => s.flags.aquatic).map(s => s.no)).toEqual([1009]);
    expect(BATCH.filter(s => s.flags.flying)).toEqual([]);
    expect(BATCH.filter(s => s.flags.climbs)).toEqual([]);
    expect(BATCH.filter(s => s.flags.burnsInSun)).toEqual([]);
    expect(BATCH.filter(s => s.flags.explodes)).toEqual([]);
    expect(BATCH.filter(s => s.flags.shootsArrows)).toEqual([]);
    expect(new SpawnTable(BATCH, 'classic').speciesCount).toBe(0);

    for (const s of BATCH) {
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);

      const rare = rarityOf(s.no) !== 'common';
      const placement = placementOf(s);
      const biome = s.spawn.biomes[0]!;
      const night = s.spawn.time === 'night';
      const light = s.spawn.time === 'day' ? 15 : s.spawn.time === 'night' ? 0 : 15;
      expect(s.spawn.enabled, s.name).toBe(true);
      expect(s.spawn.weight, s.name).toBe(rarityOf(s.no) === 'mythical' ? 2 : rarityOf(s.no) === 'legendary' ? 4 : 100);
      expect(s.spawn.group, s.name).toBe(rare ? 'rare' : placement);
      expect(placement).toBe(s.spawn.water ? 'water' : s.spawn.air ? 'air' : 'land');
      expect(s.spawn.water && s.spawn.air, s.name).toBe(false);
      expect(s.spawn.biomes.length, s.name).toBeGreaterThan(0);
      expect(new Set(s.spawn.biomes).size, s.name).toBe(s.spawn.biomes.length);
      for (const b of s.spawn.biomes) {
        expect(b, s.name).toBeGreaterThanOrEqual(0);
        expect(b, s.name).toBeLessThanOrEqual(7);
      }
      expect(s.spawn.minLight).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxLight).toBeLessThanOrEqual(15);
      expect(s.spawn.minLight).toBeLessThanOrEqual(s.spawn.maxLight);
      expect(s.spawn.minY).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxY).toBeLessThanOrEqual(256);
      expect(s.spawn.minY).toBeLessThanOrEqual(s.spawn.maxY);
      expect(['day', 'night', 'any']).toContain(s.spawn.time);
      if (s.flags.aquatic) expect(s.spawn.water, `${s.name} aquatic/water`).toBe(true);
      if (s.flags.flying) expect(s.spawn.air, `${s.name} flying/air`).toBe(true);
      if (s.category === 'neutral') expect(s.flags.provokedOnly, `${s.name} neutral/provokedOnly`).toBe(true);
      if (s.category === 'hostile') expect(s.flags.provokedOnly, `${s.name} hostile/provokedOnly`).not.toBe(true);
      if (s.spawn.time === 'night') expect(s.flags.nightSpawn, `${s.name} night/nightSpawn`).toBe(true);
      if (s.flags.nightSpawn) expect(s.spawn.time, `${s.name} nightSpawn/day`).not.toBe('day');

      const env = { biome, placement, night, y: s.spawn.minY, light };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), `${s.name} y alto`).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.minY - 1 }), `${s.name} y baixo`).toBe(false);
      if (s.spawn.minLight > 0) expect(profileAllows(s, { ...env, light: s.spawn.minLight - 1 }), `${s.name} luz baixa`).toBe(false);
      if (s.spawn.maxLight < 15) expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), `${s.name} luz alta`).toBe(false);
      const wrongBiome = [...Array(8).keys()].find(b => !s.spawn.biomes.includes(b));
      if (wrongBiome !== undefined) expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente`).toBe(false);
      if (s.spawn.time === 'day') expect(profileAllows(s, { ...env, night: true }), `${s.name} dia`).toBe(false);
      else if (s.spawn.time === 'night') {
        expect(profileAllows(s, { ...env, night: false }), `${s.name} noite`).toBe(false);
        expect(profileAllows(s, { ...env, light: s.spawn.maxLight }), `${s.name} noite luz`).toBe(true);
      } else {
        expect(profileAllows(s, { ...env, night: false }), `${s.name} any dia`).toBe(true);
        expect(profileAllows(s, { ...env, night: true, light: Math.max(4, s.spawn.minLight) }), `${s.name} any noite`).toBe(true);
      }

      const entries = POKEMON_SPAWN_TABLE.entries({ biome, placement, night });
      const hit = entries.find(e => e.kind === s.kind);
      expect(hit, `${s.name} no índice`).toBeDefined();
      expect(hit!.group).toBe(s.spawn.group);
      expect(hit!.weight).toBe(s.spawn.weight);

      const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
      const mock = constantWorld(biome, ground, placement === 'water');
      const table = new SpawnTable([s], 'pokemon');
      const player = { id: 1, x: 8.5, z: 8.5 };
      const counts = collectWildCounts([], [player]);
      const plan = planPokemonSpawn({
        world: mock.world as never, get: mock.getBlock, table, players: [player], player,
        counts, caps: spawnCaps(2), difficulty: 2, night, rng: seededRng(9000 + s.no),
      });
      expect(plan, `${s.name} sem plano`).toBeDefined();
      expect(plan!.kind).toBe(s.kind);
      expect(plan!.y).toBeGreaterThanOrEqual(s.spawn.minY);
      expect(plan!.y).toBeLessThanOrEqual(s.spawn.maxY);
      const planLight = effectiveLight(mock.world.lightAt(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z)), night);
      expect(speciesCanSpawnAt(s, { biome, placement, y: plan!.y, light: planLight, night }, 'pokemon'), s.name).toBe(true);
    }
  });

  it('flags e comportamento derivados no MobDef para todas as espécies do lote', () => {
    for (const s of BATCH) {
      const def = MOBS[s.kind]!;
      expect(def, s.name).toBeDefined();
      expect(def.name).toBe(s.name);
      expect(def.category).toBe(s.category);
      expect(def.aquatic, s.name).toBe(s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true));
      expect(def.flying, s.name).toBe(s.flags.flying === true);
      expect(def.provokedOnly, s.name).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
      expect(def.climbs, s.name).toBe(s.flags.climbs === true);
      expect(def.explodes, s.name).toBe(s.flags.explodes === true);
      expect(def.explodesRadius, s.name).toBe(s.flags.explodesRadius);
      expect(def.shootsArrows, s.name).toBe(s.flags.shootsArrows === true);
      expect(def.nightSpawn, s.name).toBe(s.flags.nightSpawn);
      expect(def.burnsInSun, s.name).toBe(s.flags.burnsInSun === true);
      expect(def.legendary, s.name).toBe(s.flags.legendary === true);
      expect(def.mythical, s.name).toBe(s.flags.mythical === true);
      expect(def.health, s.name).toBeGreaterThanOrEqual(4);
      expect(def.speed, s.name).toBeGreaterThanOrEqual(0.55);
    }
  });
});
