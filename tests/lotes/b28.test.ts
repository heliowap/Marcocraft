import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  B, ITEM, MOBS, SPECIES,
  ballFor, ballItemId, capturable, capturedKind, findNearDuplicateSilhouettes,
  floatingExceptions, generateSpeciesModel, isLegendary, isMobEligible, isMythical,
  isPlaceholder, itemDef, kindOfNo, mkStack, nextForm, resolveSpeciesKind,
  speciesByKind, speciesByNo, speciesBySlug, speciesDisplayName, speciesModelMeta,
  validateSpeciesModel, validateSpeciesPalette,
  type Species,
} from '@marcocraft/shared';
import { B28 } from '../../packages/shared/src/species/b28.js';
import { GameServer } from '../../packages/server/src/server';
import { makeEntity } from '../../packages/server/src/entities';
import { newPlayer } from '../../packages/server/src/player';
import {
  POKEMON_SPAWN_TABLE, isSpawnEligible, placementOf, profileAllows, speciesCanSpawnAt,
} from '../../packages/server/src/spawn';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events';
import { sound } from '../../packages/client/src/audio/events';
import { voicePreset } from '../../packages/client/src/audio/voice';
import { captionOf } from '../../packages/client/src/audio/captions';

const BATCH = 28;
const FROM = 874;
const TO = 905;
const COUNT = 32;
const FILE = 'b28';
const APPROVER = 'Swarm de lotes (DeepSeek V4.1 Flash)';

interface RawSpecies {
  no: number; name: string; slug: string; types: string[];
  total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}

const RAW = (JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: RawSpecies[] })
  .species.filter(s => s.no >= FROM && s.no <= TO);
const SPECIAL = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as {
  legendary: number[]; mythical: number[];
};
const SPECIAL_LEGENDARY = new Set(SPECIAL.legendary);
const SPECIAL_MYTHICAL = new Set(SPECIAL.mythical);

const batchSpecies = (): Species[] => RAW.map(raw => speciesByNo(raw.no)!);

function captureTrial(species: Species, ballId: number) {
  const p = newPlayer(123, null!, 'Treinador');
  Object.assign(p, { x: .5, y: 60, z: .5, hotbarSlot: 0 });
  const mob = makeEntity(species.kind, 3.5, 60, .5);
  const entities = new Map([[mob.id, mob]]);
  const notifications: string[] = [];
  const server = Object.assign(Object.create(GameServer.prototype), {
    worldTheme: 'pokemon',
    ents: { entities, byId: (id: number) => entities.get(id) },
    world: { getBlock: () => B.AIR },
    playerMap: new Map(),
    sendInventory: vi.fn(),
    notify: (_player: unknown, message: string) => notifications.push(message),
  }) as GameServer;
  p.inventory.fill(mkStack(B.STONE, 1));
  p.inventory[27] = mkStack(ballId, 1);
  server.interactEntity(p, mob.id);
  return { p, mob, entities, notifications };
}

describe(`lote B28 (#${FROM}–#${TO}) — integridade, modelos, voz, captura e spawn`, () => {
  it('integridade da faixa: quantidade, números, JSON, catálogo e done', () => {
    expect(BATCH).toBe(Number(FILE.slice(1)));
    expect(B28).toHaveLength(COUNT);
    expect(B28.map(t => t.no)).toEqual(Array.from({ length: COUNT }, (_, i) => FROM + i));
    expect(B28.every(t => t.done === true)).toBe(true);
    expect(RAW).toHaveLength(COUNT);

    for (const raw of RAW) {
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
      expect(s!.classicName).toBeNull();
      expect(s!.done).toBe(true);
      expect(isPlaceholder(s!)).toBe(false);
    }

    const src = readFileSync(`packages/shared/src/species/${FILE}.ts`, 'utf8');
    for (const raw of RAW) {
      const line = src.split('\n').find(l => l.includes(`{ no: ${raw.no},`));
      expect(line, `${raw.name} em ${FILE}.ts`).toBeDefined();
      expect(line).toContain('done: true');
    }
  });

  it('modelos voxel: 10–30 caixas, paleta válida, peças ligadas e sem silhuetas quase idênticas', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    const signatures = new Set<string>();
    for (const s of batchSpecies()) {
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette).toHaveLength(4);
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
      signatures.add(JSON.stringify(spec.boxes));
      entries.push({ kind: s.kind, spec });
    }
    expect(signatures.size).toBe(COUNT);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });

  it('voz própria determinística nos dois Temas, com variação por chamado e legendas', () => {
    const signatures = new Set<string>();
    const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    for (const s of batchSpecies()) {
      const a = voicePreset(s);
      const b = voicePreset(s);
      expect(a).toEqual(b);
      expect(a.kind).toBe(s.kind);
      expect(a.no).toBe(s.no);
      expect(a.hz).toBe(s.voice.hz);
      expect(a.size).toBe(s.voice.size);
      expect(a.rasp).toBe(s.voice.rasp);
      expect(a.syllables.idle.length).toBeGreaterThanOrEqual(2);
      for (const version of a.syllables.idle) expect(version.length).toBeGreaterThan(0);
      expect(a.syllables.hurt.length).toBeGreaterThan(0);
      expect(a.syllables.die.length).toBeGreaterThan(0);
      signatures.add(JSON.stringify([a.hz, a.size, a.rasp, a.bend, a.pulses, a.breath, a.syllables]));

      const idleName = `mob_idle_${s.kind}`;
      const versions = auroraEvents.get(idleName)!;
      expect(versions.length, idleName).toBeGreaterThan(1);
      expect(sound(idleName, true, () => 0), idleName).toBe(versions[0]);
      expect(sound(idleName, true, () => .999999), idleName).toBe(versions[versions.length - 1]);

      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${s.kind}`;
        const aurora = sound(event, true);
        const classic = sound(event, false);
        for (const [label, result] of [['Aurora', aurora], ['Clássico', classic]] as const) {
          expect(result, `${s.name} ${event} ${label}`).toBeDefined();
          expect(result!.bus, `${s.name} ${event} ${label}`).toBe('volumeMobs');
          expect(result!.layers.length, `${s.name} ${event} ${label}`).toBeGreaterThan(0);
          for (const layer of result!.layers) {
            expect(Math.min(layer.hz, layer.end), `${s.name} ${event} ${label}`).toBeGreaterThan(20);
            expect(layer.duration, `${s.name} ${event} ${label}`)
              .toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + .003);
          }
        }
        expect(aurora!.layers.some(l => l.mouth), `${s.name} Aurora com boca`).toBe(true);
        expect(classic!.layers.some(l => l.mouth), `${s.name} Clássico sem boca`).toBe(false);
        for (const inAurora of [true, false]) {
          expect(captionOf(event, kind => speciesDisplayName(kind, inAurora) ?? '', inAurora))
            .toBe(`${s.name} ${states[state]}`);
        }
      }
    }
    expect(signatures.size).toBe(COUNT);
  });

  it('esfera ocupada, captura/Mestra por raridade e resolução de slug/nome/número', () => {
    for (const raw of RAW) {
      const s = speciesByNo(raw.no)!;
      const rarity = SPECIAL_LEGENDARY.has(raw.no) ? 'legendary' : SPECIAL_MYTHICAL.has(raw.no) ? 'mythical' : 'common';
      expect(s.rarity, s.name).toBe(rarity);
      expect(isLegendary(s.kind), s.name).toBe(rarity === 'legendary');
      expect(isMythical(s.kind), s.name).toBe(rarity === 'mythical');
      const rare = rarity !== 'common';
      expect(s.ball, s.name).toBe(ITEM.POKEBOLA + s.kind);
      expect(s.ball, s.name).toBe(ballItemId(s.kind));
      expect(capturable(s.kind), s.name).toBe(true);
      expect(capturedKind(s.ball), s.name).toBe(s.kind);
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.name, s.name).toBe(`esfera_ocupada_${s.kind}`);
      expect(item.desc, s.name).toBe(`Esfera com ${s.name}`);
      expect(item.stack, s.name).toBe(1);
      expect(item.tile, s.name).toBe(rare ? 219 : 217);
      expect(ballFor(s.kind), s.name).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);

      expect(resolveSpeciesKind(s.slug), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(s.name), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(s.name.toLowerCase()), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(`#${String(s.no).padStart(3, '0')}`), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(String(s.no)), s.name).toBe(s.kind);
      expect(speciesBySlug(s.slug), s.name).toBe(s);
      expect(speciesByKind(s.kind), s.name).toBe(s);
      expect(speciesDisplayName(s.kind, true), s.name).toBe(s.name);
      expect(speciesDisplayName(s.kind, false), s.name).toBe(s.name);
      expect(nextForm(s.kind), s.name).toBeUndefined();
    }

    for (const s of batchSpecies()) {
      const rare = s.rarity !== 'common';
      if (rare) {
        const ball = ballItemId(s.kind);
        const wrong = captureTrial(s, ITEM.POKEBOLA);
        expect(wrong.entities.has(wrong.mob.id), `${s.name} recusa Pokébola`).toBe(true);
        expect(wrong.p.inventory[27], `${s.name}`).toEqual(mkStack(ITEM.POKEBOLA, 1));
        expect(wrong.notifications.at(-1), `${s.name}`).toContain('Esfera Mestra');
        const right = captureTrial(s, ITEM.ESFERA_MESTRA);
        expect(right.entities.has(right.mob.id), `${s.name} capturada com Mestra`).toBe(false);
        expect(right.p.inventory[27], `${s.name}`).toEqual(mkStack(ball, 1));
      } else {
        const after = captureTrial(s, ITEM.POKEBOLA);
        expect(after.entities.has(after.mob.id), `${s.name} capturada com Pokébola`).toBe(false);
        expect(after.p.inventory[27], `${s.name}`).toEqual(mkStack(ballItemId(s.kind), 1));
      }
    }
  });

  it('elegibilidade Pokémon/Clássico e spawn coerente (bioma, hora, luz, altura, grupo e índice)', () => {
    for (const s of batchSpecies()) {
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(false);
      expect(s.spawn.enabled, s.name).toBe(true);
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);

      const rare = s.rarity !== 'common';
      const placement = placementOf(s);
      expect(s.spawn.group, s.name).toBe(rare ? 'rare' : placement);
      expect(s.spawn.weight, s.name).toBe(s.rarity === 'legendary' ? 4 : s.rarity === 'mythical' ? 2 : 100);
      expect(s.spawn.biomes.length, s.name).toBeGreaterThan(0);
      for (const biome of s.spawn.biomes) expect(Number.isInteger(biome) && biome >= 0 && biome < 8, s.name).toBe(true);
      expect(s.spawn.minY, s.name).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxY, s.name).toBeLessThanOrEqual(256);
      expect(s.spawn.minY, s.name).toBeLessThanOrEqual(s.spawn.maxY);
      expect(s.spawn.minLight, s.name).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxLight, s.name).toBeLessThanOrEqual(15);
      expect(s.spawn.minLight, s.name).toBeLessThanOrEqual(s.spawn.maxLight);
      if (s.flags.nightSpawn) {
        expect(s.spawn.time, s.name).toBe('night');
        expect(s.spawn.maxLight, s.name).toBeLessThanOrEqual(7);
      }
      if (s.spawn.time === 'night') expect(s.flags.nightSpawn, s.name).toBe(true);
      if (s.archetype === 'neutral') expect(s.flags.provokedOnly, s.name).toBe(true);
      if (s.archetype === 'hostile') expect(s.flags.provokedOnly, s.name).not.toBe(true);
      if (s.spawn.water || placement === 'water') expect(MOBS[s.kind].aquatic, s.name).toBe(true);
      if (s.spawn.air || placement === 'air') expect(MOBS[s.kind].flying, s.name).toBe(true);

      const biome = s.spawn.biomes[0]!;
      const night = s.spawn.time === 'night';
      const env = { biome, placement, night, y: s.spawn.minY, light: s.spawn.minLight };
      expect(profileAllows(s, env), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.minY - 1 }), s.name).toBe(false);
      expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), s.name).toBe(false);
      expect(profileAllows(s, { ...env, light: s.spawn.minLight - 1 }), s.name).toBe(false);
      const wrongBiome = [...Array(8).keys()].find(b => !s.spawn.biomes.includes(b))!;
      expect(profileAllows(s, { ...env, biome: wrongBiome }), s.name).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), s.name).toBe(false);
      if (s.spawn.time === 'day') expect(profileAllows(s, { ...env, night: true }), s.name).toBe(false);
      else if (s.spawn.time === 'night') expect(profileAllows(s, { ...env, night: false }), s.name).toBe(false);
      else {
        expect(profileAllows(s, { ...env, night: false }), s.name).toBe(true);
        expect(profileAllows(s, { ...env, night: true }), s.name).toBe(true);
      }

      const entries = POKEMON_SPAWN_TABLE.entries({ biome, placement, night });
      const hit = entries.find(e => e.kind === s.kind);
      expect(hit, `${s.name} no índice Pokémon`).toBeDefined();
      expect(hit!.group, s.name).toBe(s.spawn.group);
      expect(hit!.weight, s.name).toBe(s.spawn.weight);
    }
  });

  it('ajustes curados das espécies marcantes', () => {
    const stonjourner = speciesByNo(874)!;
    expect(stonjourner.archetype).toBe('neutral');
    expect(stonjourner.plan).toBe('mech');
    expect(stonjourner.spawn.time).toBe('day');
    expect(stonjourner.flags.provokedOnly).toBe(true);
    expect(stonjourner.flags.nightSpawn).not.toBe(true);
    expect(speciesByNo(875)!.plan).toBe('bird');
    expect(speciesByNo(876)!.plan).toBe('biped');
    expect(speciesByNo(876)!.palette[0]).toBe('#8c7bb8');
    const morpeko = speciesByNo(877)!;
    expect(morpeko.archetype).toBe('neutral');
    expect(morpeko.flags.provokedOnly).toBe(true);
    expect(morpeko.spawn.time).toBe('night');
    const copperajah = speciesByNo(879)!;
    expect(copperajah.archetype).toBe('neutral');
    expect(copperajah.flags.provokedOnly).toBe(true);
    expect(copperajah.spawn.time).toBe('any');

    const duraludon = speciesByNo(884)!;
    expect(duraludon.plan).toBe('biped');
    expect(duraludon.size[1]).toBeGreaterThan(1.8);
    expect(speciesByNo(886)!.spawn.time).toBe('night');
    expect(speciesByNo(887)!.flags.burnsInSun).not.toBe(true);
    expect(speciesByNo(887)!.flags.nightSpawn).toBe(true);

    const zacian = speciesByNo(888)!;
    expect(zacian.plan).toBe('quad');
    expect(zacian.palette[0]).toBe('#e58fc7');
    expect(MOBS[zacian.kind].legendary).toBe(true);
    const zamazenta = speciesByNo(889)!;
    expect(zamazenta.plan).toBe('quad');
    expect(zamazenta.palette[0]).toBe('#b8443f');
    expect(MOBS[zamazenta.kind].legendary).toBe(true);
    const eternatus = speciesByNo(890)!;
    expect(eternatus.size[1]).toBeGreaterThan(2.8);
    expect(eternatus.voice.hz).toBe(135);
    expect(speciesByNo(891)!.size[1]).toBeLessThan(1.4);

    for (const no of [892, 893]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('biped');
      expect(s.spawn.time, s.name).toBe('any');
      expect(s.flags.nightSpawn, s.name).not.toBe(true);
      expect(s.flags.provokedOnly, s.name).toBe(true);
    }
    expect(speciesByNo(893)!.rarity).toBe('mythical');
    expect(speciesByNo(894)!.plan).toBe('mech');
    expect(speciesByNo(895)!.plan).toBe('blob');

    expect(MOBS[speciesByNo(896)!.kind].mount).toEqual({ seat: 1.35 });
    const spectrier = speciesByNo(897)!;
    expect(spectrier.plan).toBe('quad');
    expect(spectrier.spawn.time).toBe('night');
    expect(spectrier.flags.nightSpawn).toBe(true);
    expect(MOBS[spectrier.kind].mount).toEqual({ seat: 1.32 });
    expect(speciesByNo(898)!.palette[0]).toBe('#e7e4da');
    expect(MOBS[speciesByNo(899)!.kind].mount).toEqual({ seat: 1.28 });
    expect(MOBS[speciesByNo(901)!.kind].mount).toEqual({ seat: 1.35 });

    const sneasler = speciesByNo(903)!;
    expect(sneasler.flags.climbs).toBe(true);
    expect(sneasler.flags.nightSpawn).toBe(true);
    expect(MOBS[sneasler.kind].climbs).toBe(true);
    const overqwil = speciesByNo(904)!;
    expect(overqwil.plan).toBe('fish');
    expect(overqwil.spawn.water).toBe(true);
    expect(overqwil.spawn.group).toBe('water');
    expect(overqwil.spawn.biomes).toEqual([6, 7, 5]);
    expect(overqwil.flags.aquatic).toBe(true);
    expect(MOBS[overqwil.kind].aquatic).toBe(true);
  });

  it(`folha de contato do lote B${BATCH} aprovada, sem inválidos nem exceções`, () => {
    const tmp = mkdtempSync(join(tmpdir(), `lotes-${FILE}-`));
    try {
      const out = join(tmp, 'folha.svg');
      const stdout = execFileSync(process.execPath, [
        'scripts/contact-sheet.mjs', '--batch', String(BATCH), '--aprovador', APPROVER, '--out', out,
      ], { encoding: 'utf8' });
      const meta = JSON.parse(stdout) as {
        species: number; views: string[]; approver: string; legacy: number; floatingExceptions: number; invalid: number;
        pxPerBlock: number;
      };
      expect(meta.species).toBe(COUNT);
      expect(meta.views).toEqual(['front', 'side', 'back']);
      expect(meta.approver).toBe(APPROVER);
      expect(meta.legacy).toBe(0);
      expect(meta.floatingExceptions).toBe(0);
      expect(meta.invalid).toBe(0);
      expect(meta.pxPerBlock).toBeGreaterThan(0);
      const svg = readFileSync(out, 'utf8');
      expect(svg).toContain(`Aprovação responsável: ${APPROVER}`);
      for (const raw of RAW) {
        expect(svg, raw.name).toContain(`#${String(raw.no).padStart(4, '0')} ${raw.name}`);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
