import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  B, ITEM, MOBS, SPECIES, SEA_LEVEL, speciesByNo, speciesByKind, speciesBySlug,
  ballFor, ballItemId, capturable, capturedKind, deriveSpeciesDrops, findNearDuplicateSilhouettes,
  floatingExceptions, generateSpeciesModel, isItemEligible, isMobEligible, isPlaceholder,
  itemDef, kindOfNo, nextForm, resolveSpeciesKind, speciesDisplayName, speciesModelMeta,
  validateSpeciesModel, validateSpeciesPalette, type Species,
} from '@marcocraft/shared';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, isSpawnEligible, placementOf,
  planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt,
} from '../../packages/server/src/spawn';
import { sound } from '../../packages/client/src/audio/events';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events';
import { voicePreset } from '../../packages/client/src/audio/voice';
import { captionOf } from '../../packages/client/src/audio/captions';

const BATCH = 16;
const FIRST = 494;
const LAST = 525;
const COUNT = 32;
const SRC_PATH = 'packages/shared/src/species/b16.ts';
const STATES = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;

interface JsonSpecies {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}
const json = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: JsonSpecies[] };
const special = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };
const ROWS = json.species.filter(r => r.no >= FIRST && r.no <= LAST).sort((a, b) => a.no - b.no);
const BATCH_SPECIES: Species[] = [];
for (let no = FIRST; no <= LAST; no++) BATCH_SPECIES.push(speciesByNo(no)!);

function constantWorld(biome: number, ground: number, water: boolean) {
  const chunk = { biomes: new Uint8Array(256).fill(biome), heights: new Uint8Array(256).fill(ground) };
  const getBlock = (_x: number, y: number, _z: number): number => {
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

describe('B16 — integridade, modelo, voz, captura e spawn', () => {
  it('faixa 0494–0525: quantidade, números, dados do JSON/catálogo e conclusão', () => {
    expect(BATCH).toBe(16);
    expect(ROWS).toHaveLength(COUNT);
    expect(BATCH_SPECIES).toHaveLength(COUNT);
    expect(ROWS.map(r => r.no)).toEqual(Array.from({ length: COUNT }, (_, i) => FIRST + i));
    const src = readFileSync(SRC_PATH, 'utf8');
    for (const raw of ROWS) {
      const s = speciesByNo(raw.no);
      expect(s, `#${raw.no}`).toBeDefined();
      expect(s!.name).toBe(raw.name);
      expect(s!.slug).toBe(raw.slug);
      expect(s!.types).toEqual(raw.types);
      expect(s!.stats).toEqual({
        hp: raw.hp, atk: raw.atk, def: raw.def, spa: raw.spa, spd: raw.spd, spe: raw.spe, total: raw.total,
      });
      expect(s!.kind).toBe(1000 + raw.no);
      expect(s!.kind).toBe(kindOfNo(raw.no));
      expect(s!.legacy).toBe(false);
      expect(s!.done).toBe(true);
      expect(isPlaceholder(s!)).toBe(false);
      expect(s!.rarity).toBe(special.legendary.includes(raw.no) ? 'legendary' : special.mythical.includes(raw.no) ? 'mythical' : 'common');
      expect(s!.spawn.enabled).toBe(true);
      expect(s!.spawn.weight).toBeGreaterThan(0);
      const line = src.split('\n').find(l => l.includes(`{ no: ${raw.no},`));
      expect(line, `#${raw.no} em ${SRC_PATH}`).toBeDefined();
      expect(line).toContain('done: true');
    }
  });

  it('modelos gerados válidos, paleta, 10–30 caixas e silhuetas distintas', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of BATCH_SPECIES) {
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
      expect(spec.boxes.filter(b => b.part === 'limb' || b.part === 'tail' || b.part === 'wing').length, s.name)
        .toBeGreaterThan(0);
      expect(spec, s.name).toEqual(generateSpeciesModel(meta));
      entries.push({ kind: s.kind, spec });
    }
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });

  it('voz procedural única e determinística nos dois Temas, com legendas', () => {
    const signatures = new Set<string>();
    for (const s of BATCH_SPECIES) {
      const preset = voicePreset(s);
      expect(preset, s.name).toEqual(voicePreset(s));
      expect(preset.kind, s.name).toBe(s.kind);
      expect(preset.no, s.name).toBe(s.no);
      expect(preset.hz, s.name).toBe(s.voice.hz);
      expect(preset.size, s.name).toBe(s.voice.size);
      expect(preset.rasp, s.name).toBe(s.voice.rasp);
      expect(preset.syllables.idle.length, s.name).toBeGreaterThanOrEqual(2);
      expect(preset.syllables.hurt.length, s.name).toBeGreaterThan(0);
      expect(preset.syllables.die.length, s.name).toBeGreaterThan(0);
      signatures.add(JSON.stringify([preset.hz, preset.size, preset.rasp, preset.syllables]));

      const idleName = `mob_idle_${s.kind}`;
      const versions = auroraEvents.get(idleName)!;
      expect(versions.length, s.name).toBeGreaterThan(1);
      expect(versions[0], s.name).not.toBe(versions[1]);
      expect(sound(idleName, true, () => 0), s.name).toBe(versions[0]);
      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${s.kind}`;
        const aurora = sound(event, true);
        const classic = sound(event, false);
        expect(aurora, `${s.name} ${event} Aurora`).toBeDefined();
        expect(classic, `${s.name} ${event} Clássico`).toBeDefined();
        expect(aurora!.bus, s.name).toBe('volumeMobs');
        expect(classic!.bus, s.name).toBe('volumeMobs');
        expect(aurora!.layers.length, s.name).toBeGreaterThan(0);
        expect(classic!.layers.length, s.name).toBeGreaterThan(0);
        expect(aurora!.layers.some(l => l.mouth), `${s.name} Aurora boca`).toBe(true);
        expect(classic!.layers.some(l => l.mouth), `${s.name} Clássico sem boca`).toBe(false);
        for (const l of aurora!.layers) {
          expect(Math.min(l.hz, l.end), `${s.name} ${event} hz`).toBeGreaterThan(20);
          expect(l.duration, `${s.name} ${event} duração`).toBeGreaterThan(Math.max(l.attack, l.sustain ?? 0) + .003);
        }
        expect(captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true), event)
          .toBe(`${s.name} ${STATES[state]}`);
        expect(captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false), event)
          .toBe(`${s.name} ${STATES[state]}`);
      }
    }
    expect(signatures.size).toBe(COUNT);
  });

  it('esfera, captura, resolução de nome/slug, raridade e elegibilidade por tema', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    for (const s of BATCH_SPECIES) {
      const rare = s.rarity !== 'common';
      expect(s.ball, s.name).toBe(ballItemId(s.kind));
      expect(s.ball, s.name).toBe(1600 + s.kind);
      expect(capturable(s.kind), s.name).toBe(true);
      expect(capturedKind(s.ball), s.name).toBe(s.kind);
      expect(ballFor(s.kind), s.name).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.name, s.name).toBe(`esfera_ocupada_${s.kind}`);
      expect(item.desc, s.name).toBe(`Esfera com ${s.name}`);
      expect(item.stack, s.name).toBe(1);
      expect(item.tile, s.name).toBe(rare ? 219 : 217);
      expect(isItemEligible(s.ball, 'pokemon'), s.name).toBe(true);
      expect(isItemEligible(s.ball, 'classic'), s.name).toBe(false);
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
      expect(speciesByKind(s.kind), s.name).toBe(s);
      expect(speciesBySlug(s.slug), s.name).toBe(s);
      for (const key of [s.slug, s.name, s.name.toLowerCase(), `#${String(s.no).padStart(3, '0')}`, String(s.no)]) {
        expect(resolveSpeciesKind(key), `${s.name} ${key}`).toBe(s.kind);
      }
      expect(speciesDisplayName(s.kind, true), s.name).toBe(s.name);
      expect(speciesDisplayName(s.kind, false), s.name).toBe(s.name);
      expect(nextForm(s.kind), s.name).toBeUndefined();
      const drops = deriveSpeciesDrops(s);
      expect(drops.some(d => [1400, 1405, 1406, 1407, 1408].includes(d.item)), s.name).toBe(false);
      if (rare) expect(drops.some(d => d.item === 1102), s.name).toBe(true);
    }
  });

  it('spawn habilitado, coerente e posicionável em terreno controlado', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    for (const s of BATCH_SPECIES) {
      expect(s.done, s.name).toBe(true);
      expect(s.spawn.enabled, s.name).toBe(true);
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      const p = s.spawn;
      expect(p.weight, s.name).toBeGreaterThan(0);
      expect(p.biomes.length, s.name).toBeGreaterThan(0);
      expect(new Set(p.biomes).size, s.name).toBe(p.biomes.length);
      for (const b of p.biomes) expect(Number.isInteger(b) && b >= 0 && b < 8, s.name).toBe(true);
      expect(p.minY, s.name).toBeGreaterThanOrEqual(0);
      expect(p.maxY, s.name).toBeLessThanOrEqual(256);
      expect(p.minY, s.name).toBeLessThanOrEqual(p.maxY);
      expect(p.minLight, s.name).toBeGreaterThanOrEqual(0);
      expect(p.maxLight, s.name).toBeLessThanOrEqual(15);
      expect(p.minLight, s.name).toBeLessThanOrEqual(p.maxLight);
      const placement = placementOf(s);
      expect(placement, s.name).toBe(p.water ? 'water' : p.air ? 'air' : 'land');
      expect(p.water && p.air, s.name).toBe(false);
      if (p.time === 'day') expect(p.minLight, s.name).toBeGreaterThanOrEqual(8);
      if (p.time === 'night') expect(p.maxLight, s.name).toBeLessThanOrEqual(7);
      if (s.rarity === 'legendary') {
        expect(p.group, s.name).toBe('rare');
        expect(p.weight, s.name).toBe(4);
      } else if (s.rarity === 'mythical') {
        expect(p.group, s.name).toBe('rare');
        expect(p.weight, s.name).toBe(2);
      } else {
        expect(p.group, s.name).toBe(placement);
      }
      if (p.water) expect(p.maxY, s.name).toBeLessThanOrEqual(61);
      if (p.air) {
        expect(p.minY, s.name).toBeGreaterThanOrEqual(70);
        expect(p.maxY, s.name).toBeLessThanOrEqual(190);
      }
      const biome = p.biomes[0]!;
      const night = p.time === 'night';
      const env = { biome, placement, night, y: p.minY, light: night ? 0 : 15 };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: p.maxY + 1 }), `${s.name} y+`).toBe(false);
      if (p.minY > 0) expect(profileAllows(s, { ...env, y: p.minY - 1 }), `${s.name} y-`).toBe(false);
      expect(profileAllows(s, { ...env, light: p.minLight - 1 }), `${s.name} luz-`).toBe(false);
      expect(profileAllows(s, { ...env, light: p.maxLight + 1 }), `${s.name} luz+`).toBe(false);
      const wrongBiome = [...Array(8).keys()].find(b => !p.biomes.includes(b))!;
      expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(x => x !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente`).toBe(false);
      if (p.time === 'day') expect(profileAllows(s, { ...env, night: true }), s.name).toBe(false);
      if (p.time === 'night') expect(profileAllows(s, { ...env, night: false }), s.name).toBe(false);
      if (p.time === 'any') {
        expect(profileAllows(s, { ...env, night: false }), s.name).toBe(true);
        expect(profileAllows(s, { ...env, night: true }), s.name).toBe(true);
      }
      const entries = POKEMON_SPAWN_TABLE.entries({ biome, placement, night });
      const hit = entries.find(e => e.kind === s.kind);
      expect(hit, `${s.name} no índice`).toBeDefined();
      expect(hit!.group).toBe(p.group);
      expect(hit!.weight).toBe(p.weight);

      const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
      const mock = constantWorld(biome, ground, placement === 'water');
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
      expect(plan!.y, s.name).toBeGreaterThanOrEqual(p.minY);
      expect(plan!.y, s.name).toBeLessThanOrEqual(p.maxY);
      const at = mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z));
      if (placement === 'land') {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y) - 1, Math.floor(plan!.z)), s.name).toBe(B.STONE);
      } else if (placement === 'water') {
        expect(at, s.name).toBe(B.WATER_0);
      } else {
        expect(at, s.name).toBe(B.AIR);
      }
    }
  });

  it('flags especiais derivadas e ajustes curados do lote', () => {
    for (const s of BATCH_SPECIES) {
      const def = MOBS[s.kind]!;
      expect(def, s.name).toBeDefined();
      expect(def.name).toBe(s.name);
      expect(def.category).toBe(s.category);
      expect(def.width).toBe(s.size[0]);
      expect(def.height).toBe(s.size[1]);
      expect(def.aquatic, s.name).toBe(
        s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true),
      );
      expect(def.flying, s.name).toBe(s.flags.flying === true);
      expect(def.provokedOnly, s.name).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
      expect(def.climbs, s.name).toBe(s.flags.climbs === true);
      expect(def.nightSpawn, s.name).toBe(s.flags.nightSpawn);
      expect(def.explodes, s.name).toBe(s.flags.explodes === true);
      expect(def.explodesRadius, s.name).toBe(s.flags.explodesRadius);
      expect(def.shootsArrows, s.name).toBe(s.flags.shootsArrows === true);
      expect(def.legendary, s.name).toBe(s.rarity === 'legendary');
      expect(def.mythical, s.name).toBe(s.rarity === 'mythical');
    }

    const victini = speciesByNo(494)!;
    expect(victini.plan).toBe('biped');
    expect(victini.archetype).toBe('neutral');
    expect(victini.category).toBe('neutral');
    expect(victini.palette).toEqual(['#f3d58a', '#e86a2e', '#f7efd9', '#1b1a24']);
    expect(victini.size).toEqual([1.05, 1.35]);
    expect(victini.spawn.time).toBe('any');
    expect(victini.spawn.minLight).toBe(0);
    expect(victini.spawn.maxLight).toBe(15);
    expect(victini.spawn.biomes).toEqual([0, 1, 4]);
    expect(victini.flags.provokedOnly).toBe(true);
    expect(victini.flags.nightSpawn).toBeUndefined();
    expect(MOBS[victini.kind].provokedOnly).toBe(true);
    expect(MOBS[victini.kind].nightSpawn).toBeUndefined();

    expect(speciesByNo(497)!.plan).toBe('serpent');

    for (const no of [499, 500]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('biped');
      expect(s.archetype, s.name).toBe('hostile');
      expect(s.spawn.time, s.name).toBe('day');
      expect(s.spawn.minLight, s.name).toBe(8);
      expect(s.spawn.maxLight, s.name).toBe(15);
      expect(s.flags.nightSpawn, s.name).toBeUndefined();
      expect(MOBS[s.kind].nightSpawn, s.name).toBeUndefined();
    }

    for (const no of [501, 502]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('biped');
      expect(s.archetype, s.name).toBe('aquatic');
      expect(s.spawn.water, s.name).toBe(true);
      expect(s.flags.aquatic, s.name).toBe(true);
      expect(MOBS[s.kind].aquatic, s.name).toBe(true);
    }
    const samurott = speciesByNo(503)!;
    expect(samurott.plan).toBe('quad');
    expect(samurott.archetype).toBe('aquatic');
    expect(samurott.spawn.water).toBe(true);
    expect(samurott.flags.aquatic).toBe(true);

    expect(speciesByNo(506)!.plan).toBe('quad');
    for (const no of [509, 510]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('quad');
      expect(s.flags.nightSpawn, s.name).toBe(true);
    }
    expect(speciesByNo(509)!.archetype).toBe('passive');
    expect(speciesByNo(510)!.archetype).toBe('hostile');

    for (const no of [515, 516]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('biped');
      expect(s.archetype, s.name).toBe('aquatic');
      expect(s.spawn.water, s.name).toBe(true);
      expect(s.flags.aquatic, s.name).toBe(true);
    }

    for (const no of [517, 518]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('float');
      expect(s.category, s.name).toBe(no === 517 ? 'passive' : 'neutral');
    }

    for (const no of [522, 523]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('quad');
      expect(s.category, s.name).toBe(no === 522 ? 'passive' : 'neutral');
    }
  });
});
