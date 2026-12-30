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

const FROM = 619;
const TO = 649;
const EXPECTED = 31;
const BATCH = 'b20';
const LEGACY_NOS = new Set<number>([644]);

const LEGACY_ZEKROM_SPAWN = {
  enabled: true, water: false, air: true, biomes: [4], minLight: 0, maxLight: 15,
  time: 'any', minY: 100, maxY: 200, weight: 4, group: 'rare',
} as const;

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
  voice?: Partial<SpeciesVoiceSpec>;
  mount?: { seat: number };
}

type SpeciesVoiceSpec = SpeciesVoicePreset;

// Ajustes curados deste lote: artistas marciais neutros, golems/gigantes dragões, paletas de
// lendários/míticos, montaria Bouffalant, Larvesta/Volcarona e vozes ajustadas.
const CURATED: Record<number, Curated> = {
  619: {
    archetype: 'neutral', plan: 'biped', flags: { provokedOnly: true }, absentFlags: ['nightSpawn'],
    spawn: { time: 'any', minLight: 0, maxLight: 15, group: 'land' },
  },
  620: {
    archetype: 'neutral', plan: 'biped', flags: { provokedOnly: true }, absentFlags: ['nightSpawn'],
    spawn: { time: 'any', minLight: 0, maxLight: 15, group: 'land' },
  },
  621: { palette: ['#4f6aa8', '#c9493f', '#d6c9b0', '#1b1a24'] },
  622: { plan: 'biped', palette: ['#8a93a3', '#d0b24e', '#cfd4dc', '#1b1a24'] },
  623: { palette: ['#6f7590', '#c9a94a', '#b9bfcc', '#1b1a24'], flags: { burnsInSun: true, nightSpawn: true } },
  624: { palette: ['#b54a44', '#8d949f', '#d8d8dc', '#1b1a24'] },
  625: { plan: 'biped', palette: ['#b2473e', '#8a94a3', '#d8d8dc', '#1b1a24'] },
  626: { palette: ['#7d5c40', '#d8c8a4', '#e2d4b4', '#1b1a24'], mount: { seat: 1.15 } },
  627: { palette: ['#a98a66', '#6f86c9', '#e6d9bb', '#1b1a24'] },
  628: { palette: ['#5d74b8', '#c9483f', '#e9e4d8', '#1b1a24'] },
  629: { palette: ['#624d55', '#d8c9a8', '#c9bead', '#1b1a24'] },
  630: { palette: ['#6e574a', '#d8c9a8', '#c9bead', '#1b1a24'] },
  632: { palette: ['#8a929c', '#5f8a4a', '#d6d8dc', '#1b1a24'] },
  633: { palette: ['#4f6aa8', '#a04f95', '#c9d0de', '#1b1a24'] },
  634: { palette: ['#465f9e', '#a54d98', '#c9d0de', '#1b1a24'] },
  635: {
    plan: 'float', palette: ['#3f4f8a', '#b84a9a', '#c9c3d6', '#1b1a24'],
    voice: { hz: 132, size: 1.12 }, flags: { nightSpawn: true },
  },
  636: {
    archetype: 'passive', palette: ['#e8e2d4', '#d8633a', '#efe9dc', '#1b1a24'],
    absentFlags: ['nightSpawn'], flags: { climbs: true }, spawn: { time: 'day', minLight: 8, maxLight: 15 },
  },
  637: {
    archetype: 'neutral', palette: ['#d8d2c4', '#e0682c', '#f0eadc', '#1b1a24'],
    flags: { climbs: true, provokedOnly: true }, voice: { hz: 300, size: 1.24 },
    spawn: { biomes: [2, 4], time: 'day', minLight: 8, maxLight: 15 },
  },
  638: { palette: ['#5f7f9e', '#d0b450', '#d8dce2', '#1b1a24'] },
  639: { palette: ['#b5974d', '#b24a3a', '#e1d4af', '#1b1a24'] },
  640: { plan: 'quad', palette: ['#6aa95e', '#d06a8a', '#d8e4c4', '#1b1a24'] },
  641: { palette: ['#5a9e6f', '#d8c24a', '#e8e4d8', '#1b1a24'] },
  642: { palette: ['#4f78c8', '#d8c24a', '#e8e4d8', '#1b1a24'] },
  643: { plan: 'biped', palette: ['#e6e2d8', '#c9a04a', '#f2eee4', '#1b1a24'] },
  645: { palette: ['#d08a3c', '#7a5a3c', '#e9dfc8', '#1b1a24'] },
  646: { plan: 'biped', palette: ['#4a5a8a', '#6fc4d8', '#cfd6e2', '#1b1a24'] },
  647: {
    plan: 'quad', palette: ['#d8d0bd', '#4f7fc9', '#efe9db', '#1b1a24'],
    flags: { aquatic: true, provokedOnly: true }, spawn: { water: true, group: 'rare', weight: 2 },
  },
  648: { plan: 'biped', palette: ['#e3dccb', '#5fa76a', '#f0ebdf', '#1b1a24'] },
  649: { palette: ['#8a5fa8', '#7f8a9a', '#d4c8de', '#1b1a24'], flags: { climbs: true } },
};

describe('B20 (#0619–#0649): integridade, legado, modelo, voz, captura e spawn', () => {
  it('integridade da faixa contra JSON, catálogo e arquivo do lote', () => {
    expect(ROWS).toHaveLength(EXPECTED);
    expect(RANGE).toHaveLength(EXPECTED);
    expect(NEW).toHaveLength(30);
    expect(LEGACY.map(s => s.no)).toEqual([644]);
    expect(RANGE.map(s => s.no)).toEqual(Array.from({ length: EXPECTED }, (_, i) => FROM + i));
    expect(ROWS.map(r => r.no)).toEqual(RANGE.map(s => s.no));
    expect(new Set(RANGE.map(s => s.kind)).size).toBe(EXPECTED);
    expect(RANGE.filter(s => s.rarity === 'legendary')).toHaveLength(9);
    expect(RANGE.filter(s => s.rarity === 'mythical')).toHaveLength(3);

    const src = readFileSync(`packages/shared/src/species/${BATCH}.ts`, 'utf8');
    for (const raw of ROWS) {
      const s = speciesByNo(raw.no)!;
      const legacy = LEGACY_NOS.has(raw.no);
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
      expect(s.legacy, `#${raw.no} legado`).toBe(legacy);
      if (legacy) {
        expect(s.kind, `#${raw.no} kind legado`).toBe(14);
        expect(s.classicName, `#${raw.no} clássico`).toBe('Brasilha');
      } else {
        expect(s.kind, `#${raw.no} kind`).toBe(1000 + raw.no);
        expect(s.classicName, `#${raw.no} clássico`).toBeNull();
      }
      expect(kindOfNo(raw.no), `#${raw.no} kindOfNo`).toBe(s.kind);
      expect(s.rarity, `#${raw.no} raridade`).toBe(rarityOf(raw.no));
      expect(s.spawn.enabled, `#${raw.no} spawn`).toBe(true);
      const rare = s.rarity !== 'common';
      const placementGroup = s.spawn.water ? 'water' : s.spawn.air ? 'air' : 'land';
      expect(s.spawn.group, `#${raw.no} grupo`).toBe(rare ? 'rare' : placementGroup);
      expect(s.spawn.weight, `#${raw.no} peso`).toBe(
        s.rarity === 'legendary' ? 4 : s.rarity === 'mythical' ? 2 : 100,
      );
      expect(s.spawn.biomes.length, `#${raw.no} biomas`).toBeGreaterThan(0);
      expect(s.spawn.biomes.every(b => Number.isInteger(b) && b >= 0 && b <= 7), `#${raw.no} bioma`).toBe(true);
      expect(s.spawn.minLight).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxLight).toBeLessThanOrEqual(15);
      expect(s.spawn.minLight).toBeLessThanOrEqual(s.spawn.maxLight);
      expect(s.spawn.minY).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxY).toBeLessThanOrEqual(256);
      expect(s.spawn.minY).toBeLessThanOrEqual(s.spawn.maxY);

      const line = src.split('\n').find(l => l.includes(`{ no: ${raw.no},`));
      expect(line, `#${raw.no} em ${BATCH}.ts`).toBeDefined();
      expect(line).toContain('done: true');
      expect(line).not.toContain('done: false');
      if (legacy) expect(line).toContain('legacy: true');
      else expect(line).not.toContain('legacy: true');
    }
  });

  it('legado de B20 preservado: Zekrom/Brasilha (#0644, kind 14) intacto', () => {
    const s = speciesByNo(644)!;
    expect(s.name).toBe('Zekrom');
    expect(s.slug).toBe('zekrom');
    expect(s.legacy).toBe(true);
    expect(s.kind).toBe(14);
    expect(s.kind).toBe(kindOfNo(644));
    expect(s.classicName).toBe('Brasilha');
    expect(s.done).toBe(true);
    expect(s.rarity).toBe('legendary');
    expect(s.spawn).toEqual(LEGACY_ZEKROM_SPAWN);
    expect(isSpawnEligible(s, 'pokemon')).toBe(true);
    expect(isSpawnEligible(s, 'classic')).toBe(false);
    expect(isMobEligible(s.kind, 'pokemon')).toBe(true);
    expect(isMobEligible(s.kind, 'classic')).toBe(true);
    expect(isItemEligible(ballItemId(14), 'pokemon')).toBe(true);
    expect(isItemEligible(ballItemId(14), 'classic')).toBe(true);
    expect(ballFor(14)).toBe(ITEM.ESFERA_MESTRA);
    expect(speciesDisplayName(14, true)).toBe('Zekrom');
    expect(speciesDisplayName(14, false)).toBe('Brasilha');
    expect(resolveSpeciesKind('Brasilha')).toBe(14);
    expect(resolveSpeciesKind('Zekrom')).toBe(14);
    expect(MOBS[14]).toBe(LEGACY_MOBS[14]);
    expect(MOBS[14].name).toBe('Brasilha');
    expect(MOBS[14].shootsArrows).toBe(true);
    expect(MOBS[14].mount).toEqual({ seat: 1.1 });
    expect(MOBS[14].legendary).toBe(true);

    const src = readFileSync('packages/shared/src/species/b20.ts', 'utf8');
    const line = src.split('\n').find(l => l.includes('{ no: 644,'))!;
    expect(line).toContain('done: true, legacy: true');
    expect(line).toContain("archetype: 'neutral', plan: 'quad', palette: ['#6b5dd2', '#ebc332', '#c9bdd9', '#1b1a24']");
    expect(line).toContain('seed: 644');
    expect(line).toContain('spawn: {"enabled":true,"water":false,"air":true,"biomes":[4],"minLight":0,"maxLight":15,"time":"any","minY":100,"maxY":200,"weight":4,"group":"rare"}');
    expect(line).not.toContain('flags:');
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
    expect(entries).toHaveLength(30);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
    // O legado não usa o gerador procedural; mantém o modelo clássico preservado.
    expect(MOBS[14]).toBe(LEGACY_MOBS[14]);
    expect(MOBS[14].bodyParts.length).toBeGreaterThan(1);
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
    expect(LEGACY[0]!.kind).toBe(14);
  });

  it('esfera, captura, Esfera Mestra por raridade, drops e resolução de slug', () => {
    const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
    for (const s of RANGE) {
      const kind = s.kind;
      const rare = s.rarity !== 'common';
      expect(kindOfNo(s.no)).toBe(kind);
      expect(isMobEligible(kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(kind, 'classic'), s.name).toBe(s.legacy);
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
      expect(item.desc).toBe(`Esfera com ${s.classicName ?? s.name}`);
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
        expect(def.legendary).toBe(true);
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
      if (rare) {
        const crystal = def.drops.find(d => d.item === ITEM.CRISTALITA)!;
        expect(crystal.chance, s.name).toBe(s.rarity === 'legendary' ? 0.4 : 0.3);
      }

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
      const def = MOBS[s.kind];
      expect(s, `#${noStr}`).toBeDefined();
      expect(def, s.name).toBeDefined();
      if (want.plan) expect(s.plan, s.name).toBe(want.plan);
      if (want.archetype) expect(s.archetype, s.name).toBe(want.archetype);
      if (want.palette) expect(s.palette, s.name).toEqual(want.palette);
      if (want.flags) expect(s.flags, s.name).toMatchObject(want.flags);
      for (const key of want.absentFlags ?? []) expect(s.flags[key], `${s.name} ${key}`).toBeUndefined();
      if (want.spawn) expect(s.spawn, s.name).toMatchObject(want.spawn);
      if (want.voice) expect(s.voice, s.name).toMatchObject(want.voice);
      if (want.mount) expect(def.mount, s.name).toEqual(want.mount);
      expect(def.provokedOnly, s.name).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
      expect(def.nightSpawn, s.name).toBe(s.flags.nightSpawn);
      expect(def.burnsInSun, s.name).toBe(s.flags.burnsInSun === true);
      expect(def.climbs, s.name).toBe(s.flags.climbs === true);
      expect(def.aquatic, s.name).toBe(
        s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true),
      );
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
    }
  });
});
