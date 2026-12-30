import { expect, test } from 'vitest';
import { MOB, SPECIES, isMobEligible, speciesByKind } from '@marcocraft/shared';
import { auroraEvents } from '../packages/client/src/audio/aurora-events.js';
import { classicEvents, sound, soundNames } from '../packages/client/src/audio/events.js';
import { createRng, seedFrom } from '../packages/client/src/audio/random.js';
import {
  batchOfNo, speciesAudioMeta, typeAccents, voicePreset,
} from '../packages/client/src/audio/voice.js';
import { parseExportFilter, selectExportItems } from '../scripts/export-audio.mjs';

// Medido antes de qualquer chamada a sound(): o boot não pode montar os 1025 × 3 sons.
const bootAuroraBuilt = auroraEvents.built;
const bootClassicBuilt = classicEvents.built;

test('o boot não constrói os 1025 sons; cada chamado é materializado sob demanda', () => {
  expect(bootAuroraBuilt).toBe(0);
  expect(bootClassicBuilt).toBe(0);
  expect(auroraEvents.size).toBeGreaterThan(SPECIES.length * 3);
  expect(classicEvents.size).toBeGreaterThan(SPECIES.length * 3);
  expect(soundNames.length).toBeGreaterThan(SPECIES.length * 3);
  expect(auroraEvents.built).toBe(0);
  expect(classicEvents.built).toBe(0);

  const aurora = sound('mob_idle_1002', true);
  expect(aurora?.bus).toBe('volumeMobs');
  expect(aurora?.layers.length).toBeGreaterThan(0);
  expect(auroraEvents.built).toBe(1);
  expect(classicEvents.built).toBe(0);

  const classic = sound('mob_idle_1002', false);
  expect(classic?.bus).toBe('volumeMobs');
  expect(classic?.layers.length).toBeGreaterThan(0);
  expect(classicEvents.built).toBe(1);
  expect(sound('break_stone', true)).toBe(sound('break_stone', false));
});

test('preset procedural é determinístico por espécie e não usa Math.random', () => {
  const original = Math.random;
  Math.random = () => { throw new Error('Math.random não pode participar do preset'); };
  try {
    const signatures = new Set<string>();
    for (const species of SPECIES) {
      const preset = voicePreset(species);
      expect(preset).toEqual(voicePreset(species));
      expect(preset.kind).toBe(species.kind);
      expect(preset.no).toBe(species.no);
      expect(preset.hz).toBe(species.voice.hz);
      expect(preset.size).toBe(species.voice.size);
      expect(preset.rasp).toBe(species.voice.rasp);
      expect(preset.syllables.idle.length).toBeGreaterThanOrEqual(2);
      expect(preset.syllables.hurt.length).toBeGreaterThan(0);
      expect(preset.syllables.die.length).toBeGreaterThan(0);
      for (const version of preset.syllables.idle) expect(version.length).toBeGreaterThan(0);
      signatures.add(JSON.stringify([preset.hz, preset.size, preset.rasp, preset.syllables]));
    }
    expect(signatures.size).toBeGreaterThan(1000);
  } finally {
    Math.random = original;
  }
});

test('cada tipo deixa característica própria no som procedural', () => {
  const types = [
    'Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground',
    'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy',
  ] as const;
  const signatures = new Map<string, string>();
  for (const type of types) {
    const species = SPECIES.find(s => s.types[0] === type);
    expect(species, type).toBeDefined();
    const preset = voicePreset(species!);
    const layers = typeAccents(preset, 'idle');
    expect(layers.length, type).toBeGreaterThan(0);
    for (const layer of layers) {
      expect(Math.min(layer.hz, layer.end), type).toBeGreaterThan(20);
      expect(layer.duration, type).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + .003);
    }
    const signature = JSON.stringify(layers.map(l => [l.wave, Math.round(l.hz), Math.round(l.end)]));
    expect(signatures.has(signature), type).toBe(false);
    signatures.set(signature, type);
    if (type === 'Electric') expect(layers.some(l => l.wave === 'noise' && l.hz > 3000)).toBe(true);
    if (type === 'Fire') expect(layers.some(l => l.wave === 'noise' && l.hz > 2000)).toBe(true);
    if (type === 'Water') expect(layers.some(l => l.wave !== 'noise' && l.end > l.hz)).toBe(true);
  }
  // A característica por tipo também aparece no Tema clássico e no Aurora procedural.
  const electric = SPECIES.find(s => !s.legacy && s.types[0] === 'Electric')!;
  for (const inAurora of [true, false]) {
    const event = sound(`mob_hurt_${electric.kind}`, inAurora)!;
    expect(event.layers.some(l => l.wave === 'noise' && l.hz > 3000), `${electric.name} ${inAurora}`).toBe(true);
  }
});

test('variação por chamado é reproduzível com RNG semeado em todas as espécies', () => {
  for (const species of SPECIES) {
    const name = `mob_idle_${species.kind}`;
    const versions = auroraEvents.get(name)!;
    expect(versions.length, name).toBeGreaterThan(1);
    expect(versions[0], name).not.toBe(versions[1]);
    expect(sound(name, true, () => 0), name).toBe(versions[0]);
    expect(sound(name, true, () => .999999), name).toBe(versions[versions.length - 1]);
    const picks = (seed: number) => {
      const rng = createRng(seed);
      return [sound(name, true, rng), sound(name, true, rng), sound(name, true, rng)]
        .map(sound => versions.indexOf(sound!));
    };
    expect(picks(2026), name).toEqual(picks(2026));
  }
  const a = createRng(7), b = createRng(7);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  expect(seedFrom('preset', 25)).toBe(seedFrom('preset', 25));
  expect(seedFrom('preset', 25)).not.toBe(seedFrom('preset', 26));
});

test('lotes b01..b32 cobrem as 1025 espécies e alimentam o filtro', () => {
  const batches = new Set<string>();
  for (const species of SPECIES) {
    const batch = batchOfNo(species.no);
    expect(batch, species.name).toMatch(/^b\d{2}$/);
    batches.add(batch!);
    expect(speciesAudioMeta(species.kind)?.batch).toBe(batch);
    expect(speciesAudioMeta(species.kind)?.no).toBe(species.no);
  }
  expect(batches.size).toBe(32);
});

test('filtro de exportação seleciona por tema, espécie e lote antes de sintetizar', () => {
  const pikachu = speciesAudioMeta(MOB.VUVU)!;
  const ivysaur = speciesAudioMeta(1002)!;
  const b06Species = speciesAudioMeta(SPECIES.find(s => s.no === 152)!.kind)!;
  const descriptors = [
    { theme: 'Pokémon', type: 'music', piece: 'peça', name: 'pokemon peça' },
    { theme: 'Pokémon', type: 'event', event: 'mob_idle_1', species: pikachu },
    { theme: 'Pokémon', type: 'event', event: 'mob_hurt_1', species: pikachu },
    { theme: 'Pokémon', type: 'event', event: 'mob_idle_1002', species: ivysaur },
    { theme: 'Pokémon', type: 'event', event: 'capture' },
    { theme: 'Pokémon', type: 'event', event: 'mob_idle_1152', species: b06Species },
    { theme: 'Clássico', type: 'event', event: 'break_stone' },
    { theme: 'Clássico', type: 'event', event: 'mob_idle_1', species: pikachu },
    { theme: 'Clássico', type: 'music', piece: 'peça', name: 'peça' },
  ];
  const classicPikachu = parseExportFilter(['dist/x', 'Clássico', '--species=pikachu'], {});
  expect(classicPikachu).toMatchObject({ dir: 'dist/x', theme: 'Clássico', species: ['pikachu'] });
  expect(selectExportItems(descriptors, classicPikachu).map(i => i.event)).toEqual(['mob_idle_1']);

  const pokemon25 = parseExportFilter(['--theme=Pokémon', '--species=25'], {});
  expect(pokemon25.theme).toBe('Pokémon');
  expect(selectExportItems(descriptors, pokemon25).map(i => i.event)).toEqual(['mob_idle_1', 'mob_hurt_1']);

  const batch06 = parseExportFilter(['--batch=6'], {});
  expect(batch06.batches).toEqual(['b06']);
  expect(selectExportItems(descriptors, batch06).map(i => i.event)).toEqual(['mob_idle_1152']);
  expect(parseExportFilter(['--batch=b05-b06'], {}).batches).toEqual(['b05', 'b06']);
  expect(parseExportFilter(['dist/x', 'Clássico', '--theme=Pokémon'], {}).theme).toBe('Pokémon');

  const range = parseExportFilter(['--species=1-2'], {});
  expect(selectExportItems(descriptors, range).map(i => i.event)).toEqual(['mob_idle_1002']);

  const byEnv = parseExportFilter([], {
    EXPORT_THEME: 'classic', EXPORT_SPECIES: 'Vuvu', EXPORT_BATCH: '1', EXPORT_LIMIT: '1', EXPORT_DIR: 'saida',
  });
  expect(byEnv).toMatchObject({ dir: 'saida', theme: 'Clássico', species: ['vuvu'], batches: ['b01'], limit: 1 });
  expect(selectExportItems(descriptors, byEnv).map(i => i.event)).toEqual(['mob_idle_1']);
  expect(selectExportItems(descriptors, { ...byEnv, species: ['kind:1'], theme: undefined, batches: undefined, limit: undefined }))
    .toHaveLength(3);

  expect(() => parseExportFilter(['--theme=coisa'], {})).toThrow();
  expect(() => parseExportFilter(['--limit=0'], {})).toThrow();
  expect(selectExportItems(descriptors, { theme: 'Pokémon', limit: 2 })).toHaveLength(2);
  expect(ivysaur.slug).toBe('ivysaur');
});

test('mundo Clássico não ganha espécies novas, mas o áudio delas existe nos dois Temas', () => {
  for (const species of SPECIES) {
    if (species.legacy) continue;
    expect(isMobEligible(species.kind, 'classic'), species.name).toBe(false);
    expect(isMobEligible(species.kind, 'pokemon'), species.name).toBe(true);
  }
  expect(isMobEligible(MOB.VUVU, 'classic')).toBe(true);
  const fresh = SPECIES.find(s => !s.legacy)!;
  expect(speciesByKind(fresh.kind)?.name).toBe(fresh.name);
  for (const state of ['idle', 'hurt', 'die']) {
    expect(sound(`mob_${state}_${fresh.kind}`, true), fresh.name).toBeDefined();
    expect(sound(`mob_${state}_${fresh.kind}`, false), fresh.name).toBeDefined();
  }
});
