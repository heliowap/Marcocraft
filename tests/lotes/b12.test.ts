import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ITEM, ITEMS, LEGACY_MOBS, LEGACY_SPECIES, MOBS, SPECIES, ballFor, ballItemId, capturable,
  capturedKind, findNearDuplicateSilhouettes, floatingExceptions, generateSpeciesModel,
  isItemEligible, isMobEligible, isNewKind, isPlaceholder, isRare, kindOfNo, nextForm,
  resolveSpeciesKind, speciesByKind, speciesByNo, speciesBySlug, speciesDisplayName,
  speciesModelMeta, validateModelCollection, validateSpeciesModel, validateSpeciesPalette,
} from '@marcocraft/shared';
import { B12 } from '../../packages/shared/src/species/b12.js';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, isSpawnEligible, placementOf, profileAllows,
  speciesCanSpawnAt,
} from '../../packages/server/src/spawn.js';
import { sound } from '../../packages/client/src/audio/events.js';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events.js';
import { createRng } from '../../packages/client/src/audio/random.js';
import { batchOfNo, speciesAudioMeta, typeAccents, voicePreset } from '../../packages/client/src/audio/voice.js';
import { captionOf } from '../../packages/client/src/audio/captions.js';

const FIRST = 354;
const LAST = 386;
const COUNT = 33;
const BATCH = 'b12';
const FILE = 'packages/shared/src/species/b12.ts';

interface RawSpecies {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}
const RAW = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: RawSpecies[] };
const SPECIAL = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };

const BATCH_SPECIES = SPECIES.filter(s => s.no >= FIRST && s.no <= LAST);
const NEW_SPECIES = BATCH_SPECIES.filter(s => !s.legacy);
const species = (no: number) => speciesByNo(no)!;

describe('lote B12 — #0354 Banette a #0386 Deoxys (com #0382 Kyogre/Lambari legado)', () => {
  it('integridade: faixa, números, nomes/slugs/tipos/stats do JSON, done e sem placeholder', () => {
    expect(BATCH).toBe('b12');
    expect(COUNT).toBe(33);
    expect(B12.length).toBe(COUNT);
    expect(B12.map(t => t.no)).toEqual(Array.from({ length: COUNT }, (_, i) => FIRST + i));
    expect(BATCH_SPECIES.map(s => s.no)).toEqual(Array.from({ length: COUNT }, (_, i) => FIRST + i));
    const src = readFileSync(FILE, 'utf8');
    expect([...src.matchAll(/no:\s*(\d+)\s*,/g)].map(m => Number(m[1]))).toEqual(B12.map(t => t.no));
    expect(src).not.toMatch(/done:\s*false/);
    const raws = RAW.species.filter(r => r.no >= FIRST && r.no <= LAST).sort((a, b) => a.no - b.no);
    expect(raws.length).toBe(COUNT);
    for (const raw of raws) {
      const t = B12.find(x => x.no === raw.no)!;
      const s = species(raw.no);
      const isLegacy = raw.no === 382;
      expect(t, `#${raw.no} tuning`).toBeDefined();
      expect(s, `#${raw.no} catálogo`).toBeDefined();
      expect(t.done, `#${raw.no} tuning done`).toBe(true);
      expect(s.done, `#${raw.no} done`).toBe(true);
      expect(isPlaceholder(s), `#${raw.no} placeholder`).toBe(false);
      expect(s.name, `#${raw.no} nome`).toBe(raw.name);
      expect(s.slug, `#${raw.no} slug`).toBe(raw.slug);
      expect(s.types, `#${raw.no} tipos`).toEqual(raw.types);
      expect(s.stats, `#${raw.no} stats`).toEqual({
        hp: raw.hp, atk: raw.atk, def: raw.def, spa: raw.spa, spd: raw.spd, spe: raw.spe, total: raw.total,
      });
      expect(t.legacy === true, `#${raw.no} legado`).toBe(isLegacy);
      expect(s.legacy, `#${raw.no} legado catálogo`).toBe(isLegacy);
      expect(s.kind, `#${raw.no} kind`).toBe(kindOfNo(raw.no));
      if (isLegacy) {
        expect(s.kind, `#${raw.no} kind legado`).toBe(5);
        expect(s.classicName, `#${raw.no} classicName`).toBe('Lambari');
      } else {
        expect(s.kind, `#${raw.no} kind novo`).toBe(1000 + raw.no);
        expect(s.classicName, `#${raw.no} classicName`).toBeNull();
      }
      expect(speciesByKind(s.kind), `#${raw.no} por kind`).toBe(s);
      expect(speciesBySlug(s.slug), `#${raw.no} por slug`).toBe(s);
      const rarity = SPECIAL.legendary.includes(raw.no) ? 'legendary' : SPECIAL.mythical.includes(raw.no) ? 'mythical' : 'common';
      expect(s.rarity, `#${raw.no} raridade`).toBe(rarity);
      expect(isRare(s.kind), `#${raw.no} isRare`).toBe(rarity !== 'common');
      expect(s.flags.legendary === true).toBe(rarity === 'legendary');
      expect(s.flags.mythical === true).toBe(rarity === 'mythical');
      expect(nextForm(s.kind), `#${raw.no} sem evolução`).toBeUndefined();
      expect(batchOfNo(s.no), `#${raw.no} lote de áudio`).toBe(BATCH);
      expect(speciesAudioMeta(s.kind)?.batch, `#${raw.no} meta de áudio`).toBe(BATCH);
    }
  });

  it('modelos voxel determinísticos: 10–30 caixas, paleta válida, peças e sem silhuetas quase idênticas', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of BATCH_SPECIES) {
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette.length, s.name).toBe(4);
      if (s.legacy) continue;
      const meta = speciesModelMeta(s);
      expect(meta.plan, s.name).toBe(s.plan);
      expect(meta.width, s.name).toBe(s.size[0]);
      expect(meta.height, s.name).toBe(s.size[1]);
      expect(meta.seed, s.name).toBe(s.seed);
      const spec = generateSpeciesModel(meta);
      expect(generateSpeciesModel(meta), `${s.name} determinístico`).toEqual(spec);
      expect(spec.plan, s.name).toBe(s.plan);
      expect(spec.palette, s.name).toEqual(s.palette);
      expect(spec.boxes.length, `${s.name} caixas`).toBeGreaterThanOrEqual(10);
      expect(spec.boxes.length, `${s.name} caixas`).toBeLessThanOrEqual(30);
      expect(validateSpeciesModel(spec, { complete: true }), s.name).toEqual([]);
      expect(floatingExceptions(spec.boxes), s.name).toEqual([]);
      expect(spec.boxes.some(b => b.floating === true), s.name).toBe(false);
      expect(spec.boxes.some(b => b.part === 'body'), s.name).toBe(true);
      expect(spec.boxes.some(b => b.part === 'head'), s.name).toBe(true);
      expect(spec.boxes.some(b => b.part === 'limb' || b.part === 'tail'), s.name).toBe(true);
      for (const box of spec.boxes) expect(box.color, s.name).toMatch(/^#[0-9a-f]{6}$/i);
      entries.push({ kind: s.kind, spec });
    }
    expect(entries.length).toBe(NEW_SPECIES.length);
    const collection = validateModelCollection(entries, { complete: true });
    expect(collection.errors).toEqual([]);
    expect(collection.duplicates).toEqual([]);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
    // O legado #0382 usa o modelo manual preservado, fora do gerador.
    expect(NEW_SPECIES.length).toBe(32);
    expect(LEGACY_MOBS[5]).toBeDefined();
    expect(MOBS[5]).toBe(LEGACY_MOBS[5]);
    expect(MOBS[5]!.bodyParts.length).toBeGreaterThan(1);
  });

  it('voz: preset determinístico, distinto por espécie e com acentos de tipo', () => {
    const original = Math.random;
    const signatures = new Set<string>();
    Math.random = () => { throw new Error('Math.random não pode participar do preset'); };
    try {
      for (const s of BATCH_SPECIES) {
        const preset = voicePreset(s);
        expect(voicePreset(s), s.name).toEqual(preset);
        expect(preset.kind, s.name).toBe(s.kind);
        expect(preset.no, s.name).toBe(s.no);
        expect(preset.hz, s.name).toBe(s.voice.hz);
        expect(preset.size, s.name).toBe(s.voice.size);
        expect(preset.rasp, s.name).toBe(s.voice.rasp);
        expect(preset.bend, s.name).toBe(s.voice.bend);
        expect(preset.pulses, s.name).toBe(s.voice.pulses);
        expect(preset.breath, s.name).toBe(s.voice.breath);
        expect(preset.types, s.name).toEqual(s.types);
        expect(preset.syllables.idle.length, s.name).toBeGreaterThanOrEqual(2);
        expect(preset.syllables.hurt.length, s.name).toBeGreaterThan(0);
        expect(preset.syllables.die.length, s.name).toBeGreaterThan(0);
        for (const version of preset.syllables.idle) expect(version.length, s.name).toBeGreaterThan(0);
        signatures.add(JSON.stringify([preset.kind, preset.hz, preset.size, preset.rasp, preset.bend, preset.pulses, preset.breath, preset.syllables]));
        const accents = typeAccents(preset, 'idle');
        expect(accents.length, s.name).toBeGreaterThan(0);
        for (const layer of accents) {
          expect(Math.min(layer.hz, layer.end), s.name).toBeGreaterThan(20);
          expect(layer.duration, s.name).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + 0.003);
        }
      }
      expect(signatures.size).toBe(BATCH_SPECIES.length);
    } finally {
      Math.random = original;
    }
  });

  it('voz: idle/hurt/die nos dois Temas, variação reproduzível e legendas com o nome do Tema', () => {
    const words = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    for (const s of BATCH_SPECIES) {
      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${s.kind}`;
        for (const inAurora of [true, false]) {
          const ev = sound(event, inAurora, () => 0);
          const label = `${event} ${inAurora ? 'Aurora' : 'Clássico'}`;
          expect(ev, label).toBeDefined();
          expect(ev!.bus, label).toBe('volumeMobs');
          expect(ev!.layers.length, label).toBeGreaterThan(0);
          for (const layer of ev!.layers) {
            expect(Math.min(layer.hz, layer.end), label).toBeGreaterThan(20);
            expect(layer.duration, label).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + 0.003);
          }
          expect(ev!.layers.some(l => l.mouth), label).toBe(inAurora);
        }
        const auroraCaption = captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true);
        const classicCaption = captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false);
        expect(auroraCaption, event).toBe(`${s.name} ${words[state]}`);
        expect(classicCaption, event).toBe(`${s.classicName ?? s.name} ${words[state]}`);
      }
      const event = `mob_idle_${s.kind}`;
      const versions = auroraEvents.get(event);
      expect(versions, event).toBeDefined();
      expect(versions!.length, event).toBeGreaterThan(1);
      expect(versions![0], event).not.toBe(versions![1]);
      expect(sound(event, true, () => 0), event).toBe(versions![0]);
      expect(sound(event, true, () => 0.999999), event).toBe(versions![versions!.length - 1]);
      const picks = (seed: number) => {
        const rng = createRng(seed);
        return [sound(event, true, rng), sound(event, true, rng), sound(event, true, rng)]
          .map(picked => versions!.indexOf(picked!));
      };
      expect(picks(2026), event).toEqual(picks(2026));
    }
  });

  it('esferas, captura, Mestra por raridade, slug/nome e elegibilidade por tema', () => {
    expect(new Set(BATCH_SPECIES.map(s => s.ball)).size).toBe(BATCH_SPECIES.length);
    for (const s of BATCH_SPECIES) {
      expect(capturable(s.kind), s.name).toBe(true);
      expect(s.ball, s.name).toBe(1600 + s.kind);
      expect(s.ball, s.name).toBe(ballItemId(s.kind));
      expect(capturedKind(s.ball), s.name).toBe(s.kind);
      const item = ITEMS[s.ball];
      expect(item, `${s.name} esfera`).toBeDefined();
      expect(item!.id, s.name).toBe(s.ball);
      expect(item!.stack, s.name).toBe(1);
      expect(item!.tile, s.name).toBe(isRare(s.kind) ? 219 : 217);
      expect(ballFor(s.kind), s.name).toBe(isRare(s.kind) ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      expect(resolveSpeciesKind(s.slug), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(s.name), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(String(s.no)), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(`#${String(s.no).padStart(4, '0')}`), s.name).toBe(s.kind);
      expect(speciesDisplayName(s.kind, true), s.name).toBe(s.name);
      expect(speciesDisplayName(s.kind, false), s.name).toBe(s.classicName ?? s.name);
      if (!s.legacy) {
        expect(s.classicName, s.name).toBeNull();
        expect(isNewKind(s.kind), s.name).toBe(true);
        expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
        expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
        expect(isItemEligible(s.ball, 'pokemon'), s.name).toBe(true);
        expect(isItemEligible(s.ball, 'classic'), s.name).toBe(false);
      } else {
        expect(s.classicName, s.name).toBe('Lambari');
        expect(resolveSpeciesKind('lambari'), s.name).toBe(s.kind);
        expect(resolveSpeciesKind('Lambari'), s.name).toBe(s.kind);
        expect(isNewKind(s.kind), s.name).toBe(false);
        expect(isMobEligible(s.kind, 'classic'), s.name).toBe(true);
        expect(isItemEligible(s.ball, 'classic'), s.name).toBe(true);
      }
    }
  });

  it('spawn habilitado e coerente em mundo Pokémon, bloqueado no Clássico, com terreno/hora/luz controlados', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    expect(POKEMON_SPAWN_TABLE.speciesCount).toBe(SPECIES.length);
    for (const s of BATCH_SPECIES) {
      const p = s.spawn;
      const placement = placementOf(s);
      expect(p.enabled, s.name).toBe(true);
      expect(p.weight, s.name).toBeGreaterThan(0);
      expect(p.biomes.length, s.name).toBeGreaterThan(0);
      expect(new Set(p.biomes).size, s.name).toBe(p.biomes.length);
      for (const biome of p.biomes) {
        expect(Number.isInteger(biome), `${s.name} bioma`).toBe(true);
        expect(biome, `${s.name} bioma`).toBeGreaterThanOrEqual(0);
        expect(biome, `${s.name} bioma`).toBeLessThan(8);
      }
      expect(['day', 'night', 'any'], s.name).toContain(p.time);
      expect(['land', 'water', 'air', 'rare'], s.name).toContain(p.group);
      expect(p.minLight, s.name).toBeGreaterThanOrEqual(0);
      expect(p.maxLight, s.name).toBeLessThanOrEqual(15);
      expect(p.minLight, s.name).toBeLessThanOrEqual(p.maxLight);
      expect(p.minY, s.name).toBeGreaterThanOrEqual(0);
      expect(p.maxY, s.name).toBeLessThanOrEqual(256);
      expect(p.minY, s.name).toBeLessThanOrEqual(p.maxY);
      expect(p.water && p.air, s.name).toBe(false);
      expect(placement).toBe(p.water ? 'water' : p.air ? 'air' : 'land');
      if (s.legacy) {
        expect(p.group).toBe('rare');
        expect(p.weight).toBe(700);
      } else if (isRare(s.kind)) {
        expect(p.group, s.name).toBe('rare');
        expect(p.weight, s.name).toBe(s.rarity === 'legendary' ? 4 : 2);
      } else {
        expect(p.group, s.name).not.toBe('rare');
        expect(p.weight, s.name).toBe(100);
      }
      if (p.group === 'water') expect(placement, s.name).toBe('water');
      if (p.group === 'air') expect(placement, s.name).toBe('air');
      if (p.group === 'land') expect(placement, s.name).toBe('land');
      if (placement === 'water') {
        expect(p.maxY, s.name).toBeLessThanOrEqual(61);
        expect(s.archetype, s.name).toBe('aquatic');
      } else if (placement === 'air') {
        expect(p.minY, s.name).toBeGreaterThanOrEqual(70);
        expect(p.maxY, s.name).toBeLessThanOrEqual(190);
        expect(s.flags.flying === true, s.name).toBe(true);
      } else {
        expect(p.minY, s.name).toBeGreaterThanOrEqual(55);
        expect(p.maxY, s.name).toBeLessThanOrEqual(200);
      }
      if (s.archetype === 'flying') {
        expect(placement, s.name).toBe('air');
        expect(s.flags.flying === true, s.name).toBe(true);
      }
      if (s.archetype === 'aquatic') expect(placement, s.name).toBe('water');
      if (s.flags.flying === true) expect(placement, s.name).toBe('air');
      if (s.flags.nightSpawn === true) expect(p.time, s.name).toBe('night');
      if (p.time === 'night') expect(s.flags.nightSpawn === true, s.name).toBe(true);

      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(s.legacy);
      expect(POKEMON_SPAWN_TABLE.eligibleSpecies.some(x => x.kind === s.kind), s.name).toBe(true);

      const night = p.time === 'night';
      const env = { biome: p.biomes[0]!, placement, night, y: p.minY, light: p.minLight };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(POKEMON_SPAWN_TABLE.entries({ biome: env.biome, placement, night, difficulty: 2 }).some(e => e.kind === s.kind), s.name).toBe(true);
      expect(profileAllows(s, { ...env, y: p.maxY + 1 }), `${s.name} y alto`).toBe(false);
      expect(profileAllows(s, { ...env, y: p.minY - 1 }), `${s.name} y baixo`).toBe(false);
      if (p.minLight > 0) expect(profileAllows(s, { ...env, light: p.minLight - 1 }), `${s.name} luz baixa`).toBe(false);
      if (p.maxLight < 15) expect(profileAllows(s, { ...env, light: p.maxLight + 1 }), `${s.name} luz alta`).toBe(false);
      if (p.time === 'day') {
        expect(profileAllows(s, { ...env, night: true }), s.name).toBe(false);
      } else if (p.time === 'night') {
        expect(profileAllows(s, { ...env, night: false }), s.name).toBe(false);
      } else {
        expect(profileAllows(s, { ...env, night: true }), s.name).toBe(true);
        expect(profileAllows(s, { ...env, night: false }), s.name).toBe(true);
      }
      const wrongBiome = [...Array(8).keys()].find(b => !p.biomes.includes(b));
      if (wrongBiome !== undefined) expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma errado`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(x => x !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente errado`).toBe(false);
    }
  });

  it('legado #0382 Kyogre/Lambari preservado: linha, perfil, MobDef, esfera e nomes dos dois Temas', () => {
    const s = species(382);
    const tuning = B12.find(t => t.no === 382)!;
    expect(s.legacy).toBe(true);
    expect(s.kind).toBe(5);
    expect(s.name).toBe('Kyogre');
    expect(s.slug).toBe('kyogre');
    expect(s.classicName).toBe('Lambari');
    expect(LEGACY_SPECIES.get(382)).toEqual({ kind: 5, classicName: 'Lambari' });
    expect([...LEGACY_SPECIES.values()].filter(v => v.kind === 5)).toHaveLength(1);
    expect(tuning.legacy).toBe(true);
    expect(tuning.done).toBe(true);
    const legacySpawn = {
      enabled: true, water: true, air: false, biomes: [5, 6, 7], minLight: 0, maxLight: 15,
      time: 'any', minY: 0, maxY: 61, weight: 700, group: 'rare',
    };
    expect(tuning.spawn).toEqual(legacySpawn);
    expect(s.spawn).toEqual(legacySpawn);
    expect(s.archetype).toBe('aquatic');
    expect(s.plan).toBe('fish');
    expect(s.seed).toBe(382);
    expect(B12.filter(t => t.legacy === true).map(t => t.no)).toEqual([382]);
    expect(NEW_SPECIES.length).toBe(32);
    expect(NEW_SPECIES.every(x => !x.legacy)).toBe(true);
    expect(LEGACY_MOBS[5]).toBeDefined();
    expect(MOBS[5]).toBe(LEGACY_MOBS[5]);
    expect(MOBS[5]!.name).toBe('Lambari');
    expect(MOBS[5]!.category).toBe('aquatic');
    expect(MOBS[5]!.aquatic).toBe(true);
    expect(MOBS[5]!.legendary).toBe(true);
    expect(MOBS[5]!.bodyParts.length).toBeGreaterThan(1);
    expect(MOBS[5]!.drops.some(d => d.item === 1407)).toBe(true);
    expect(speciesDisplayName(5, true)).toBe('Kyogre');
    expect(speciesDisplayName(5, false)).toBe('Lambari');
    expect(resolveSpeciesKind('kyogre')).toBe(5);
    expect(resolveSpeciesKind('lambari')).toBe(5);
    expect(ballItemId(5)).toBe(1605);
    expect(capturedKind(1605)).toBe(5);
    expect(ITEMS[1605]).toBeDefined();
    expect(ballFor(5)).toBe(ITEM.ESFERA_MESTRA);
    expect(isItemEligible(1605, 'classic')).toBe(true);
    const line = readFileSync(FILE, 'utf8').split('\n').find(l => l.includes('no: 382,'))!;
    expect(line).toContain('legacy: true');
    expect(line).toContain("plan: 'fish'");
    expect(line).toContain('"weight":700');
    expect(line).toContain('"group":"rare"');
  });

  it('lendárias e míticas do B12 exigem Esfera Mestra, são territoriais e não entram no Clássico', () => {
    const legendary = [377, 378, 379, 380, 381, 382, 383, 384];
    const mythical = [385, 386];
    for (const no of [...legendary, ...mythical]) {
      const s = species(no);
      const isMyth = mythical.includes(no);
      expect(s.rarity, `#${no}`).toBe(isMyth ? 'mythical' : 'legendary');
      expect(s.flags.legendary === true, `#${no}`).toBe(!isMyth);
      expect(s.flags.mythical === true, `#${no}`).toBe(isMyth);
      expect(ballFor(s.kind), `#${no}`).toBe(ITEM.ESFERA_MESTRA);
      expect(s.spawn.group, `#${no}`).toBe('rare');
      expect(s.spawn.weight, `#${no}`).toBe(s.legacy ? 700 : isMyth ? 2 : 4);
      expect(isMobEligible(s.kind, 'pokemon'), `#${no}`).toBe(true);
      if (s.legacy) {
        expect(MOBS[s.kind]!.legendary, `#${no}`).toBe(true);
        expect(isMobEligible(s.kind, 'classic'), `#${no}`).toBe(true);
      } else {
        const def = MOBS[s.kind]!;
        expect(def.legendary, `#${no}`).toBe(!isMyth);
        expect(def.mythical, `#${no}`).toBe(isMyth);
        expect(isMobEligible(s.kind, 'classic'), `#${no}`).toBe(false);
      }
    }
  });

  it('ajustes curados de B12: planos, paletas, montaria de Tropius, noite de Dusclops e Regis', () => {
    const plans: Record<number, string> = {
      359: 'quad', 360: 'blob', 362: 'float', 374: 'float', 377: 'biped', 378: 'biped',
      379: 'mech', 385: 'float',
    };
    for (const [no, plan] of Object.entries(plans)) expect(species(Number(no)).plan, `#${no}`).toBe(plan);
    const palettes: Record<number, readonly string[]> = {
      355: ['#4a4558', '#8a3d4b', '#c9c3ce', '#1b1a24'],
      356: ['#5a4f6e', '#8a3d4b', '#c9c3ce', '#1b1a24'],
      357: ['#6fb84a', '#9a7a4f', '#e8d7a1', '#1b1a24'],
      358: ['#f0df9c', '#d65f6a', '#f7efd9', '#1b1a24'],
      359: ['#e9e6df', '#3b4668', '#bfc4d1', '#1b1a24'],
      360: ['#5d9ad9', '#3b5c9c', '#c1d4e8', '#1b1a24'],
      362: ['#9fdce6', '#5b8fa8', '#e6f4f2', '#1b1a24'],
      366: ['#4b84c9', '#d47a9a', '#d7e0e8', '#1b1a24'],
      367: ['#3e5f9e', '#b84f5a', '#c1d0d8', '#1b1a24'],
      368: ['#e06a9a', '#9c3f6d', '#f1c4c4', '#1b1a24'],
      369: ['#8a7a62', '#4f6b8a', '#d6cfc0', '#1b1a24'],
      370: ['#e06a8a', '#b3455a', '#f1c4c4', '#1b1a24'],
      374: ['#8aa3b3', '#c94f5a', '#d6d4cd', '#1b1a24'],
      383: ['#b84532', '#3a2b33', '#e0c58a', '#1b1a24'],
      384: ['#3f9a5c', '#d9c64a', '#b7d9c0', '#1b1a24'],
      385: ['#ebd96b', '#5f86d6', '#f4efd8', '#1b1a24'],
      386: ['#e0674a', '#3f8fb8', '#f1c4b0', '#1b1a24'],
    };
    for (const [no, palette] of Object.entries(palettes)) {
      expect(species(Number(no)).palette, `#${no}`).toEqual(palette);
    }
    expect(species(357).mount).toEqual({ seat: 1 });
    expect(MOBS[species(357).kind]!.mount).toEqual({ seat: 1 });
    expect(species(356).spawn.time).toBe('night');
    expect(species(356).flags.nightSpawn).toBe(true);
    expect(MOBS[species(356).kind]!.nightSpawn).toBe(true);
    expect(species(358).plan).toBe('float');
  });
});
