import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ITEM, ITEMS, MOBS, SPECIES, ballFor, ballItemId, capturable, capturedKind,
  findNearDuplicateSilhouettes, floatingExceptions, generateSpeciesModel, isItemEligible,
  isMobEligible, isNewKind, isPlaceholder, isRare, kindOfNo, nextForm, resolveSpeciesKind,
  speciesByKind, speciesByNo, speciesBySlug, speciesDisplayName, speciesModelMeta,
  validateModelCollection, validateSpeciesModel, validateSpeciesPalette,
} from '@marcocraft/shared';
import { B11 } from '../../packages/shared/src/species/b11.js';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, isSpawnEligible, placementOf, profileAllows,
  speciesCanSpawnAt,
} from '../../packages/server/src/spawn.js';
import { sound } from '../../packages/client/src/audio/events.js';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events.js';
import { createRng } from '../../packages/client/src/audio/random.js';
import { batchOfNo, speciesAudioMeta, typeAccents, voicePreset } from '../../packages/client/src/audio/voice.js';
import { captionOf } from '../../packages/client/src/audio/captions.js';

const FIRST = 320;
const LAST = 353;
const COUNT = 34;
const BATCH = 'b11';
const FILE = 'packages/shared/src/species/b11.ts';

interface RawSpecies {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}
const RAW = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: RawSpecies[] };
const SPECIAL = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };

const BATCH_SPECIES = SPECIES.filter(s => s.no >= FIRST && s.no <= LAST);
const NEW_SPECIES = BATCH_SPECIES.filter(s => !s.legacy);
const species = (no: number) => speciesByNo(no)!;

describe('lote B11 — #0320 Wailmer a #0353 Shuppet', () => {
  it('integridade: faixa, números, nomes/slugs/tipos/stats do JSON, done e sem placeholder', () => {
    expect(BATCH).toBe('b11');
    expect(COUNT).toBe(34);
    expect(B11.length).toBe(COUNT);
    expect(B11.map(t => t.no)).toEqual(Array.from({ length: COUNT }, (_, i) => FIRST + i));
    expect(BATCH_SPECIES.map(s => s.no)).toEqual(Array.from({ length: COUNT }, (_, i) => FIRST + i));
    const src = readFileSync(FILE, 'utf8');
    expect([...src.matchAll(/no:\s*(\d+)\s*,/g)].map(m => Number(m[1]))).toEqual(B11.map(t => t.no));
    expect(src).not.toMatch(/done:\s*false/);
    const raws = RAW.species.filter(r => r.no >= FIRST && r.no <= LAST).sort((a, b) => a.no - b.no);
    expect(raws.length).toBe(COUNT);
    for (const raw of raws) {
      const t = B11.find(x => x.no === raw.no)!;
      const s = species(raw.no);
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
      expect(t.legacy === true, `#${raw.no} legado`).toBe(false);
      expect(s.legacy, `#${raw.no} legado catálogo`).toBe(false);
      expect(s.kind, `#${raw.no} kind`).toBe(kindOfNo(raw.no));
      expect(s.kind, `#${raw.no} kind novo`).toBe(1000 + raw.no);
      expect(s.classicName, `#${raw.no} classicName`).toBeNull();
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

  it('ajustes curados de B11: planos, paletas, Seviper/Milotic serpentes e Solrock/Lunatone dia/noite', () => {
    const plans: Record<number, string> = {
      329: 'insect', 330: 'biped', 336: 'serpent', 337: 'float', 338: 'float', 343: 'float',
      344: 'float', 346: 'plant', 348: 'biped', 350: 'serpent', 351: 'blob',
    };
    for (const [no, plan] of Object.entries(plans)) expect(species(Number(no)).plan, `#${no}`).toBe(plan);
    expect(species(324).palette).toEqual(['#5b5350', '#d96b3a', '#d9c2a0', '#1b1a24']);
    expect(species(333).palette).toEqual(['#6aa8e0', '#f4f1e4', '#d9d4ba', '#1b1a24']);
    expect(species(334).palette).toEqual(['#5f9ed8', '#f4f1e4', '#c9bdd9', '#1b1a24']);
    expect(species(337).palette).toEqual(['#d9c56a', '#b5475a', '#efe6c4', '#1b1a24']);
    expect(species(338).palette).toEqual(['#e08a3f', '#c9b24a', '#f0d9a6', '#1b1a24']);
    expect(species(352).palette).toEqual(['#58b86b', '#d9534f', '#e8d7a8', '#1b1a24']);
    expect(species(337).flags.nightSpawn).toBe(true);
    expect(species(337).spawn.time).toBe('night');
    expect(MOBS[species(337).kind]!.nightSpawn).toBe(true);
    expect(species(338).flags.nightSpawn).not.toBe(true);
    expect(species(338).spawn.time).toBe('day');
    expect(MOBS[species(338).kind]!.nightSpawn).not.toBe(true);
    expect(species(336).types).toEqual(['Poison']);
    expect(species(336).flags.aquatic).not.toBe(true);
    expect(species(336).spawn.water).toBe(false);
    expect(species(350).flags.aquatic).toBe(true);
    expect(species(350).spawn.water).toBe(true);
    expect(BATCH_SPECIES.every(s => s.rarity === 'common')).toBe(true);
  });
});
