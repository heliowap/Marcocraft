import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  B, ITEM, MOB, MOBS, SEA_LEVEL, SPECIES, ballFor, ballItemId, capturable, capturedKind,
  deriveSpeciesDrops, findNearDuplicateSilhouettes, floatingExceptions, generateSpeciesModel,
  isItemEligible, isLegendary, isMobEligible, isMythical, isPlaceholder, isRare, itemDef, kindOfNo,
  nextForm, resolveSpeciesKind, speciesByKind, speciesByNo, speciesBySlug, speciesDisplayName,
  speciesModelMeta, validateSpeciesModel, validateSpeciesPalette,
} from '@marcocraft/shared';
import { sound } from '../../packages/client/src/audio/events.js';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events.js';
import { createRng } from '../../packages/client/src/audio/random.js';
import { voicePreset } from '../../packages/client/src/audio/voice.js';
import { captionOf } from '../../packages/client/src/audio/captions.js';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, isSpawnEligible, placementOf,
  planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt,
} from '../../packages/server/src/spawn.js';
import { EntityManager, makeEntity } from '../../packages/server/src/entities.js';
import { newPlayer, type ServerPlayer } from '../../packages/server/src/player.js';
import { GameServer } from '../../packages/server/src/server.js';

const BATCH = 'b23';
const FIRST = 722;
const LAST = 751;
const COUNT = 30;
const RANGE = Array.from({ length: COUNT }, (_, i) => FIRST + i);

interface JsonRow {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}
interface Curated {
  plan?: string;
  archetype?: string;
  palette?: readonly string[];
  flags?: Record<string, unknown>;
  negativeFlags?: readonly string[];
  voice?: Record<string, unknown>;
  spawn?: Record<string, unknown>;
  mount?: { seat: number; back?: number };
  derivedMount?: boolean;
}

const json = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: JsonRow[] };
const special = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };
const rows = new Map(json.species.map(s => [s.no, s]));
const batch = RANGE.map(no => speciesByNo(no)!);

const CURATED: Record<number, Curated> = {
  724: { plan: 'bird', flags: { shootsArrows: true, burnsInSun: true, nightSpawn: true } },
  725: { plan: 'quad' },
  726: { plan: 'quad' },
  727: { plan: 'biped' },
  728: { plan: 'quad' },
  729: { plan: 'biped' },
  730: { plan: 'biped' },
  744: { plan: 'quad' },
  745: {
    plan: 'quad',
    flags: {}, negativeFlags: ['nightSpawn'],
    spawn: { enabled: true, water: false, air: false, biomes: [4, 2], minLight: 8, maxLight: 15, time: 'day', minY: 55, maxY: 200, weight: 100, group: 'land' },
  },
  747: { plan: 'blob' },
  748: { plan: 'blob' },
  750: { mount: { seat: 1.18 } },
  751: { plan: 'insect' },
};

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

function arena() {
  const server = new GameServer();
  server.cfg = {} as typeof server.cfg;
  const getBlock = (x: number, y: number, z: number): number => y <= 70 ? B.STONE : B.AIR;
  const get = () => ({ biomes: new Uint8Array(256), heights: new Uint8Array(256).fill(70) });
  server.world = {
    get, getSync: get, has: () => true, request() {},
    lightAt: () => ({ sky: 0, blk: 0 }), getBlock,
    setBlock: () => true, gen: { height: () => 70 }, tick() {}, drainQueues() {}, loadedCount: () => 1,
  } as unknown as typeof server.world;
  server.worldTheme = 'pokemon';
  server.difficulty = 2;
  server.worldTime = 18000;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], 'P1');
  Object.assign(p, { x: .5, y: 71, z: .5, gamemode: 0 });
  Object.assign(p.body, { x: .5, y: 71, z: .5 });
  server.playerMap.set(1, p);
  server.nameIndex.set('p1', 1);
  return { server, p };
}

describe('B23 — #0722 Rowlet a #0751 Dewpider (issue #27)', () => {
  it('integridade da faixa: JSON, catálogo, lote e conclusão', () => {
    const src = readFileSync(`packages/shared/src/species/${BATCH}.ts`, 'utf8');
    const sourceNos = [...src.matchAll(/no:\s*(\d+)\s*,/g)].map(m => Number(m[1]));
    expect(sourceNos).toEqual(RANGE);
    expect(SPECIES.filter(s => s.no >= FIRST && s.no <= LAST)).toHaveLength(COUNT);
    expect(batch).toHaveLength(COUNT);
    for (const s of batch) {
      expect(s, `#${s.no}`).toBeDefined();
      const row = rows.get(s.no)!;
      expect(row, `JSON #${s.no}`).toBeDefined();
      expect(s.name).toBe(row.name);
      expect(s.slug).toBe(row.slug);
      expect(s.types).toEqual(row.types);
      expect(s.stats).toEqual({
        hp: row.hp, atk: row.atk, def: row.def, spa: row.spa, spd: row.spd, spe: row.spe, total: row.total,
      });
      expect(s.kind).toBe(kindOfNo(s.no));
      expect(s.kind).toBe(1000 + s.no);
      expect(s.legacy).toBe(false);
      expect(s.classicName).toBeNull();
      expect(s.done).toBe(true);
      expect(isPlaceholder(s)).toBe(false);
      expect(speciesByNo(s.no)).toBe(s);
      expect(speciesBySlug(s.slug)).toBe(s);
      expect(speciesByKind(s.kind)).toBe(s);
      expect(src).toContain(`{ no: ${s.no}, done: true,`);
      const expectedRarity = special.legendary.includes(s.no) ? 'legendary'
        : special.mythical.includes(s.no) ? 'mythical' : 'common';
      expect(s.rarity).toBe(expectedRarity);
      expect(isLegendary(s.kind)).toBe(expectedRarity === 'legendary');
      expect(isMythical(s.kind)).toBe(expectedRarity === 'mythical');
      expect(s.flags.legendary).toBe(expectedRarity === 'legendary');
      expect(s.flags.mythical).toBe(expectedRarity === 'mythical');
    }
  });

  it('gera modelos válidos, determinísticos e sem silhuetas quase idênticas no lote', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of batch) {
      const meta = speciesModelMeta(s);
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette).toHaveLength(4);
      const spec = generateSpeciesModel(meta);
      expect(spec.plan, s.name).toBe(s.plan);
      expect(spec.palette, s.name).toEqual(s.palette);
      expect(spec.width, s.name).toBe(s.size[0]);
      expect(spec.height, s.name).toBe(s.size[1]);
      expect(spec.boxes.length, s.name).toBeGreaterThanOrEqual(10);
      expect(spec.boxes.length, s.name).toBeLessThanOrEqual(30);
      expect(validateSpeciesModel(spec, { complete: true }), s.name).toEqual([]);
      expect(floatingExceptions(spec.boxes), s.name).toEqual([]);
      expect(spec.boxes.some(b => b.part === 'body'), s.name).toBe(true);
      expect(spec.boxes.some(b => b.part === 'head'), s.name).toBe(true);
      expect(spec.boxes.filter(b => b.part === 'limb' || b.part === 'tail' || b.part === 'wing').length, s.name)
        .toBeGreaterThan(0);
      expect(spec, s.name).toEqual(generateSpeciesModel(meta));
      entries.push({ kind: s.kind, spec });
    }
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });

  it('voz determinística e única no lote, nos dois Temas e com legendas', () => {
    const signatures = new Set<string>();
    const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    for (const s of batch) {
      const preset = voicePreset(s);
      expect(preset, s.name).toEqual(voicePreset(s));
      expect(preset.hz).toBe(s.voice.hz);
      expect(preset.size).toBe(s.voice.size);
      expect(preset.rasp).toBe(s.voice.rasp);
      expect(preset.syllables.idle.length, s.name).toBeGreaterThanOrEqual(2);
      expect(preset.syllables.idle.every(v => v.length > 0), s.name).toBe(true);
      expect(preset.syllables.hurt.length, s.name).toBeGreaterThan(0);
      expect(preset.syllables.die.length, s.name).toBeGreaterThan(0);
      const signature = JSON.stringify([preset.hz, preset.size, preset.rasp, preset.syllables]);
      expect(signatures.has(signature), `${s.name} voz única`).toBe(false);
      signatures.add(signature);

      const idleEvent = `mob_idle_${s.kind}`;
      const versions = auroraEvents.get(idleEvent)!;
      expect(versions.length, s.name).toBeGreaterThan(1);
      expect(versions[0], s.name).not.toBe(versions[1]);
      expect(sound(idleEvent, true, () => 0), s.name).toBe(versions[0]);
      expect(sound(idleEvent, true, () => .999999), s.name).toBe(versions[versions.length - 1]);
      const picks = (seed: number) => {
        const rng = createRng(seed);
        return [0, 1, 2].map(() => versions.indexOf(sound(idleEvent, true, rng)!));
      };
      expect(picks(2026 + s.no), s.name).toEqual(picks(2026 + s.no));

      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${s.kind}`;
        const aurora = sound(event, true);
        const classic = sound(event, false);
        expect(aurora, `${s.name} ${event} Aurora`).toBeDefined();
        expect(classic, `${s.name} ${event} Clássico`).toBeDefined();
        expect(aurora!.bus, event).toBe('volumeMobs');
        expect(classic!.bus, event).toBe('volumeMobs');
        expect(aurora!.layers.length, event).toBeGreaterThan(0);
        expect(classic!.layers.length, event).toBeGreaterThan(0);
        for (const layer of [...aurora!.layers, ...classic!.layers]) {
          expect(Math.min(layer.hz, layer.end), event).toBeGreaterThan(20);
          expect(layer.duration, event).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + .003);
        }
        expect(aurora!.layers.some(l => l.mouth), `${s.name} Aurora boca`).toBe(true);
        expect(classic!.layers.some(l => l.mouth), `${s.name} Clássico sem boca`).toBe(false);
        expect(captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true))
          .toBe(`${s.name} ${states[state]}`);
        expect(captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false))
          .toBe(`${s.name} ${states[state]}`);
      }
    }
    expect(signatures.size).toBe(COUNT);
  });

  it('esfera, captura, Mestra e resolução de slug/nome conforme raridade', () => {
    for (const s of batch) {
      const kind = s.kind;
      const rare = isRare(kind);
      expect(s.ball, s.name).toBe(ITEM.POKEBOLA + kind);
      expect(s.ball, s.name).toBe(ballItemId(kind));
      expect(capturable(kind), s.name).toBe(true);
      expect(capturedKind(s.ball), s.name).toBe(kind);
      expect(ballFor(kind), s.name).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.name, s.name).toBe(`esfera_ocupada_${kind}`);
      expect(item.desc, s.name).toBe(`Esfera com ${s.name}`);
      expect(item.stack, s.name).toBe(1);
      expect(item.tile, s.name).toBe(rare ? 219 : 217);
      expect(resolveSpeciesKind(s.slug), s.name).toBe(kind);
      expect(resolveSpeciesKind(s.name), s.name).toBe(kind);
      expect(resolveSpeciesKind(s.name.toLowerCase()), s.name).toBe(kind);
      expect(resolveSpeciesKind(`#${String(s.no).padStart(3, '0')}`), s.name).toBe(kind);
      expect(resolveSpeciesKind(String(s.no)), s.name).toBe(kind);
      expect(speciesDisplayName(kind, true), s.name).toBe(s.name);
      expect(speciesDisplayName(kind, false), s.name).toBe(s.name);
      expect(nextForm(kind), s.name).toBeUndefined();
      expect(isMobEligible(kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(kind, 'classic'), s.name).toBe(false);
      expect(isItemEligible(s.ball, 'pokemon'), s.name).toBe(true);
      expect(isItemEligible(s.ball, 'classic'), s.name).toBe(false);

      const def = MOBS[kind]!;
      expect(def, s.name).toBeDefined();
      expect(def.name, s.name).toBe(s.name);
      expect(def.category, s.name).toBe(s.category);
      expect(def.width, s.name).toBe(s.size[0]);
      expect(def.height, s.name).toBe(s.size[1]);
      expect(def.legendary, s.name).toBe(isLegendary(kind));
      expect(def.mythical, s.name).toBe(isMythical(kind));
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
      expect(def.drops, s.name).toEqual(deriveSpeciesDrops(s));
      const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
      let expectedItems = 0;
      for (const drop of def.drops) {
        expect(itemDef(drop.item), `${s.name} drop ${drop.item}`).toBeDefined();
        expect(legacyFood.has(drop.item), s.name).toBe(false);
        expect(drop.chance, s.name).toBeGreaterThan(0);
        expect(drop.chance, s.name).toBeLessThanOrEqual(0.6);
        expectedItems += drop.chance * ((drop.min + drop.max) / 2);
      }
      expect(expectedItems, s.name).toBeLessThan(0.6);
      expect(def.drops.some(d => d.item === ITEM.CRISTALITA), s.name).toBe(rare);
    }
  });

  it('spawn habilitado e coerente, só no tema Pokémon, com terreno/hora/luz/RNG controlados', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    for (const s of batch) {
      const sp = s.spawn;
      expect(sp.enabled, s.name).toBe(true);
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      expect(sp.weight, s.name).toBeGreaterThan(0);
      expect(sp.biomes.length, s.name).toBeGreaterThan(0);
      expect(new Set(sp.biomes).size, s.name).toBe(sp.biomes.length);
      for (const biome of sp.biomes) {
        expect(Number.isInteger(biome), s.name).toBe(true);
        expect(biome, s.name).toBeGreaterThanOrEqual(0);
        expect(biome, s.name).toBeLessThanOrEqual(7);
      }
      expect(sp.minY, s.name).toBeGreaterThanOrEqual(0);
      expect(sp.maxY, s.name).toBeLessThanOrEqual(256);
      expect(sp.minY, s.name).toBeLessThanOrEqual(sp.maxY);
      expect(sp.minLight, s.name).toBeGreaterThanOrEqual(0);
      expect(sp.maxLight, s.name).toBeLessThanOrEqual(15);
      expect(sp.minLight, s.name).toBeLessThanOrEqual(sp.maxLight);
      expect(sp.water && sp.air, s.name).toBe(false);
      const placement = placementOf(s);
      expect(placement, s.name).toBe(sp.air ? 'air' : sp.water ? 'water' : 'land');
      if (s.rarity === 'legendary') {
        expect(sp.group, s.name).toBe('rare');
        expect(sp.weight, s.name).toBe(4);
      } else if (s.rarity === 'mythical') {
        expect(sp.group, s.name).toBe('rare');
        expect(sp.weight, s.name).toBe(2);
      } else {
        expect(sp.group, s.name).toBe(sp.air ? 'air' : sp.water ? 'water' : 'land');
        expect(sp.weight, s.name).toBe(100);
      }
      if (sp.time === 'day') {
        expect(sp.minLight, s.name).toBe(8);
        expect(sp.maxLight, s.name).toBe(15);
      } else if (sp.time === 'night') {
        expect(sp.minLight, s.name).toBe(0);
        expect(sp.maxLight, s.name).toBe(7);
      }
      if (s.flags.flying === true) expect(sp.air, s.name).toBe(true);
      if (s.flags.aquatic === true || s.category === 'aquatic') expect(sp.water, s.name).toBe(true);

      const night = sp.time === 'night';
      const env = { biome: sp.biomes[0], placement, night, y: sp.minY, light: night ? 0 : 15 };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: sp.minY - 1 }), `${s.name} y mín`).toBe(false);
      expect(profileAllows(s, { ...env, y: sp.maxY + 1 }), `${s.name} y máx`).toBe(false);
      expect(profileAllows(s, { ...env, light: sp.minLight - 1 }), `${s.name} luz mín`).toBe(false);
      expect(profileAllows(s, { ...env, light: sp.maxLight + 1 }), `${s.name} luz máx`).toBe(false);
      const wrongBiome = [...Array(8).keys()].find(b => !sp.biomes.includes(b));
      if (wrongBiome !== undefined) expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente`).toBe(false);
      if (sp.time === 'day') expect(profileAllows(s, { ...env, night: true }), s.name).toBe(false);
      else if (sp.time === 'night') expect(profileAllows(s, { ...env, night: false }), s.name).toBe(false);
      else {
        expect(profileAllows(s, { ...env, night: false, light: 15 }), s.name).toBe(true);
        expect(profileAllows(s, { ...env, night: true, light: 0 }), s.name).toBe(true);
      }

      const hit = POKEMON_SPAWN_TABLE.entries({ biome: sp.biomes[0], placement, night }).find(e => e.kind === s.kind);
      expect(hit, `${s.name} no índice Pokémon`).toBeDefined();
      expect(hit!.group, s.name).toBe(sp.group);
      expect(hit!.weight, s.name).toBe(sp.weight);

      const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
      const mock = constantWorld(sp.biomes[0], ground, placement === 'water');
      const table = new SpawnTable([s], 'pokemon');
      const player = { id: 1, x: 8.5, z: 8.5 };
      const counts = collectWildCounts([], [player]);
      const plan = planPokemonSpawn({
        world: mock.world as never, get: mock.getBlock, table,
        players: [player], player, counts, caps: spawnCaps(2), difficulty: 2,
        night, rng: seededRng(9000 + s.no),
      });
      expect(plan, s.name).toBeDefined();
      expect(plan!.kind, s.name).toBe(s.kind);
      expect(plan!.y, s.name).toBeGreaterThanOrEqual(sp.minY);
      expect(plan!.y, s.name).toBeLessThanOrEqual(sp.maxY);
      const bx = Math.floor(plan!.x), bz = Math.floor(plan!.z);
      if (placement === 'land') {
        expect(mock.getBlock(bx, Math.floor(plan!.y) - 1, bz), s.name).toBe(B.STONE);
      } else if (placement === 'water') {
        expect(mock.getBlock(bx, Math.floor(plan!.y), bz), s.name).toBe(B.WATER_0);
      } else {
        expect(mock.getBlock(bx, Math.floor(plan!.y), bz), s.name).toBe(B.AIR);
      }
    }
  });

  it('ajustes curados de B23 conferem no catálogo e em MOBS (planos, flags, spawn e montaria)', () => {
    for (const [rawNo, c] of Object.entries(CURATED)) {
      const no = Number(rawNo);
      const s = speciesByNo(no)!;
      const def = MOBS[s.kind];
      if (c.plan) expect(s.plan, s.name).toBe(c.plan);
      if (c.archetype) expect(s.archetype, s.name).toBe(c.archetype);
      if (c.palette) expect(s.palette, s.name).toEqual(c.palette);
      if (c.voice) expect(s.voice, s.name).toMatchObject(c.voice);
      if (c.spawn) expect(s.spawn, s.name).toMatchObject(c.spawn);
      if (c.flags) {
        expect(s.flags, s.name).toMatchObject(c.flags);
        for (const key of ['provokedOnly', 'aquatic', 'flying', 'nightSpawn', 'climbs', 'shootsArrows', 'explodes'] as const) {
          if (key in c.flags) expect(def[key as keyof typeof def], `${s.name}.${key}`).toBe(c.flags[key]);
        }
      }
      for (const key of c.negativeFlags ?? []) {
        expect((s.flags as Record<string, unknown>)[key], `${s.name} sem ${key}`).toBeUndefined();
        if (key in def) expect((def as unknown as Record<string, unknown>)[key], `${s.name} MOBS sem ${key}`).toBeFalsy();
      }
      if (c.mount) expect(def.mount, s.name).toEqual(c.mount);
      if (c.derivedMount) {
        expect(def.mount, `${s.name} montaria derivada`).toBeDefined();
        expect(def.mount!.seat, s.name).toBeGreaterThanOrEqual(0.9);
        expect(def.mount!.seat, s.name).toBeLessThanOrEqual(1.5);
      }
    }
    const lycanroc = speciesByNo(745)!;
    expect(lycanroc.spawn.time).toBe('day');
    expect(MOBS[lycanroc.kind].nightSpawn).toBeUndefined();
    expect(MOBS[1750].mount).toEqual({ seat: 1.18 });
  });

  it('Decidueye (#0724) atira flechas de verdade com shootsArrows no tema Pokémon', () => {
    const kind = kindOfNo(724);
    expect(MOBS[kind].shootsArrows).toBe(true);
    const { server } = arena();
    const archer = makeEntity(kind, 8.5, 71, 8.5);
    archer.health = 100;
    archer.wanderAt = Infinity;
    server.ents.add(archer);
    let sawArrow = false;
    for (let t = 1; t <= 10; t++) {
      server.ents.tick(t);
      if ([...server.ents.entities.values()].some(e => e.kind === MOB.ARROW && e.ownerId === archer.id)) sawArrow = true;
    }
    expect(sawArrow).toBe(true);
  });
});
