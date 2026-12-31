import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  B, ITEM, LEGACY_MOBS, MOBS, SEA_LEVEL, SPECIES,
  FALLBACK_PALETTE, FALLBACK_VOICE, fallbackModelSpec, findNearDuplicateSilhouettes,
  floatingExceptions, generateSpeciesModel, isItemEligible, isMobEligible, isPlaceholder,
  itemDef, kindOfNo, mkStack, modelBounds, resolveSpeciesKind, speciesByKind, speciesByNo,
  speciesBySlug, speciesDisplayName, speciesModelMeta, validateSpeciesModel, validateSpeciesPalette,
  ballFor, ballItemId, capturable, capturedKind, type Species,
} from '@marcocraft/shared';
import { GameServer } from '../../packages/server/src/server';
import { EntityManager, makeEntity } from '../../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../../packages/server/src/player';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, isSpawnEligible, placementOf,
  planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt,
} from '../../packages/server/src/spawn';
import { voicePreset, typeAccents } from '../../packages/client/src/audio/voice';
import { sound } from '../../packages/client/src/audio/events';
import { auroraEvents } from '../../packages/client/src/audio/aurora-events';
import { captionOf } from '../../packages/client/src/audio/captions';
import { createRng } from '../../packages/client/src/audio/random';

const BATCH_NO = 4;
const BATCH_ID = 'b04';
const FIRST = 92;
const LAST = 121;
const EXPECTED_COUNT = LAST - FIRST + 1;

interface RawSpecies {
  no: number; name: string; slug: string; types: string[]; total: number;
  hp: number; atk: number; def: number; spa: number; spd: number; spe: number;
}
const JSON_SPECIES = (JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as { species: RawSpecies[] }).species;
const RAW = JSON_SPECIES.filter(s => s.no >= FIRST && s.no <= LAST).sort((a, b) => a.no - b.no);
const BATCH: Species[] = SPECIES.filter(s => s.no >= FIRST && s.no <= LAST);
const SOURCE = readFileSync(`packages/shared/src/species/${BATCH_ID}.ts`, 'utf8');

const CURATED: Record<number, {
  plan?: string; archetype?: string; palette?: readonly string[]; size?: readonly [number, number];
  time?: string; minLight?: number; maxLight?: number; flagsOn?: string[]; flagsOff?: string[];
  mountSeat?: number;
}> = {
  "93": {
    "time": "night",
    "minLight": 0,
    "maxLight": 7,
    "flagsOn": [
      "nightSpawn"
    ],
    "flagsOff": []
  },
  "94": {
    "time": "night",
    "minLight": 0,
    "maxLight": 7,
    "palette": [
      "#584890",
      "#3c3060",
      "#f0f0f0",
      "#e85038"
    ],
    "flagsOn": [
      "nightSpawn"
    ],
    "flagsOff": []
  },
  "95": {
    "size": [
      1.25,
      2.35
    ],
    "palette": [
      "#8f8b83",
      "#b1a48b",
      "#d8d1c2",
      "#1b1a24"
    ]
  },
  "96": {
    "plan": "biped",
    "palette": [
      "#c7a35e",
      "#8a6a3f",
      "#f0e0b8",
      "#1b1a24"
    ]
  },
  "97": {
    "plan": "biped",
    "palette": [
      "#d1b064",
      "#8a5d3c",
      "#f3e4bd",
      "#1b1a24"
    ]
  },
  "98": {
    "plan": "blob",
    "palette": [
      "#d4573f",
      "#e8b77a",
      "#f0d7b5",
      "#1b1a24"
    ]
  },
  "99": {
    "plan": "blob",
    "palette": [
      "#c94b3c",
      "#e3a968",
      "#f0d7b5",
      "#1b1a24"
    ]
  },
  "100": {
    "plan": "blob",
    "palette": [
      "#d94b3d",
      "#f0e8db",
      "#f7f2e8",
      "#1b1a24"
    ],
    "flagsOn": [
      "explodes"
    ]
  },
  "101": {
    "plan": "blob",
    "palette": [
      "#d6453b",
      "#f0e8db",
      "#f7f2e8",
      "#1b1a24"
    ],
    "flagsOn": [
      "explodes",
      "explodesRadius"
    ]
  },
  "102": {
    "plan": "blob",
    "palette": [
      "#e3a7a0",
      "#7fb350",
      "#f4dfc8",
      "#1b1a24"
    ]
  },
  "103": {
    "plan": "plant",
    "palette": [
      "#64a84c",
      "#d9a94b",
      "#e8d6a8",
      "#1b1a24"
    ]
  },
  "104": {
    "plan": "biped",
    "palette": [
      "#b58c63",
      "#7b5a40",
      "#e8d7b1",
      "#1b1a24"
    ]
  },
  "105": {
    "plan": "biped",
    "palette": [
      "#a67d58",
      "#6f4f38",
      "#e8d7b1",
      "#1b1a24"
    ]
  },
  "108": {
    "plan": "biped",
    "palette": [
      "#e59ab5",
      "#b86988",
      "#f5e0d0",
      "#1b1a24"
    ]
  },
  "109": {
    "plan": "float",
    "palette": [
      "#9b579b",
      "#6a3a6d",
      "#d9bfd8",
      "#1b1a24"
    ]
  },
  "110": {
    "plan": "float",
    "palette": [
      "#8f4c8f",
      "#5e315f",
      "#d2b4d0",
      "#1b1a24"
    ]
  },
  "111": {
    "palette": [
      "#b3a594",
      "#8a7b6d",
      "#ddd2bf",
      "#1b1a24"
    ]
  },
  "112": {
    "plan": "biped",
    "palette": [
      "#a89a89",
      "#807163",
      "#ddd2bf",
      "#1b1a24"
    ]
  },
  "113": {
    "plan": "biped",
    "palette": [
      "#ec93b0",
      "#c5688b",
      "#f5e0dc",
      "#1b1a24"
    ]
  },
  "114": {
    "palette": [
      "#4f86c6",
      "#b84f45",
      "#c8dbab",
      "#1b1a24"
    ]
  },
  "115": {
    "palette": [
      "#a88a63",
      "#7a5e41",
      "#e1d1b4",
      "#1b1a24"
    ],
    "mountSeat": 1.4
  },
  "118": {
    "palette": [
      "#e9905a",
      "#f2ece0",
      "#f8f1e6",
      "#1b1a24"
    ]
  },
  "119": {
    "palette": [
      "#d76c42",
      "#2e2a2d",
      "#f0e6d8",
      "#1b1a24"
    ]
  },
  "120": {
    "plan": "blob",
    "palette": [
      "#c9a55c",
      "#b5483f",
      "#f0e2b8",
      "#b33a34"
    ]
  },
  "121": {
    "plan": "blob",
    "palette": [
      "#8f63b5",
      "#d9b04f",
      "#c8b4e0",
      "#b33a34"
    ]
  }
};

// ---------------------------------------------------------------------------
// Utilitários de mundo sintético (mesmo padrão dos testes de spawn/F3b/F4)
// ---------------------------------------------------------------------------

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

function place(height: () => number = () => 70, opts: {
  getBlock?: (x: number, y: number, z: number) => number;
} = {}) {
  const server = new GameServer();
  server.cfg = {} as typeof server.cfg;
  const getBlock = opts.getBlock ?? ((x: number, y: number, z: number) =>
    y <= height() ? B.STONE : y <= SEA_LEVEL ? B.WATER_0 : B.AIR);
  const get = () => ({ biomes: new Uint8Array(256), heights: new Uint8Array(256).fill(height()) });
  server.world = {
    get, getSync: get, has: () => true, request() {},
    lightAt: () => ({ sky: 15, blk: 0 }),
    getBlock, setBlock: () => true, gen: { height },
  } as unknown as typeof server.world;
  server.worldTheme = 'pokemon';
  server.difficulty = 2;
  server.worldTime = 6000;
  server.ents = new EntityManager(server.world, server);
  return { server, getBlock };
}

function addPlayer(server: GameServer, id = 1, x = .5, y = 71, z = .5): ServerPlayer {
  const p = newPlayer(id, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], `P${id}`);
  Object.assign(p, { x, y, z, gamemode: 0 });
  Object.assign(p.body, { x, y, z });
  server.playerMap.set(id, p);
  server.nameIndex.set(p.name.toLowerCase(), id);
  return p;
}

function arena(ground = 70) {
  const w = place(() => ground);
  const p = addPlayer(w.server, 1, .5, ground + 1, .5);
  return { ...w, p };
}

function poolWorld(half = 2) {
  const getBlock = (x: number, y: number, z: number): number => {
    if (y <= 50) return B.STONE;
    if (x >= 10 - half && x <= 10 + half && z >= 10 - half && z <= 10 + half && y <= 62) return B.WATER_0;
    return y <= 62 ? B.STONE : B.AIR;
  };
  const w = place(() => 70, { getBlock });
  const p = addPlayer(w.server, 1, 10.5, 53, 10.5);
  return { ...w, p };
}

const useItem = (server: GameServer, p: ServerPlayer, x: number, y: number, z: number, face = 1): void =>
  (server as unknown as { useItem(p: ServerPlayer, x: number, y: number, z: number, face: number): void })
    .useItem(p, x, y, z, face);

// ---------------------------------------------------------------------------
// 1. Integridade dos dados, faixa, JSON e catálogo
// ---------------------------------------------------------------------------

describe('B04 — integridade do lote', () => {
  it('cobre exatamente a faixa com dados do JSON, catálogo e fonte do lote', () => {
    expect(BATCH_NO).toBe(4);
    expect(RAW).toHaveLength(EXPECTED_COUNT);
    expect(BATCH).toHaveLength(EXPECTED_COUNT);
    expect(SPECIES.length).toBe(1025);
    const sourceLines = [...SOURCE.matchAll(/^  \{ no: (\d+),/gm)].map(m => Number(m[1]));
    expect(sourceLines).toHaveLength(EXPECTED_COUNT);
    expect(new Set(sourceLines).size).toBe(EXPECTED_COUNT);
    for (let no = FIRST; no <= LAST; no++) expect(sourceLines).toContain(no);

    for (const raw of RAW) {
      const s = speciesByNo(raw.no)!;
      expect(s, `#${raw.no}`).toBeDefined();
      expect(s.no).toBe(raw.no);
      expect(s.name).toBe(raw.name);
      expect(s.slug).toBe(raw.slug);
      expect(s.types).toEqual(raw.types);
      expect(s.stats).toEqual({
        hp: raw.hp, atk: raw.atk, def: raw.def, spa: raw.spa, spd: raw.spd, spe: raw.spe,
        total: raw.total,
      });
      expect(speciesByKind(s.kind)).toBe(s);
      expect(speciesBySlug(s.slug)).toBe(s);
      expect(s.kind).toBe(kindOfNo(raw.no));
      expect(s.legacy).toBe(s.classicName !== null);
      if (!s.legacy) {
        expect(s.kind).toBe(1000 + raw.no);
        expect(s.classicName).toBeNull();
      }
      expect(s.done).toBe(true);
      expect(isPlaceholder(s)).toBe(false);
      expect(s.rarity).toBe('common');
      expect(s.spawn.enabled).toBe(true);
      expect(s.spawn.weight).toBeGreaterThan(0);
      expect(s.spawn.biomes.length).toBeGreaterThan(0);
      expect(s.spawn.biomes.every(b => Number.isInteger(b) && b >= 0 && b < 8)).toBe(true);
      expect(s.spawn.minY).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxY).toBeLessThanOrEqual(256);
      expect(s.spawn.minY).toBeLessThanOrEqual(s.spawn.maxY);
      expect(s.spawn.minLight).toBeGreaterThanOrEqual(0);
      expect(s.spawn.maxLight).toBeLessThanOrEqual(15);
      expect(s.spawn.minLight).toBeLessThanOrEqual(s.spawn.maxLight);
      expect(s.palette).not.toEqual(FALLBACK_PALETTE);
      expect(s.voice).not.toEqual(FALLBACK_VOICE);
      const line = SOURCE.split('\n').find(l => new RegExp(`^  \\{ no: ${raw.no},`).test(l));
      expect(line, `linha #${raw.no}`).toBeDefined();
      expect(line).toContain('done: true');
      expect(line).toContain('spawn: {"enabled":true');
      if (s.legacy) expect(line).toContain('legacy: true');
    }
  });

  it('curadoria do lote confere (planos, paletas, porte, spawn, flags e montaria)', () => {
    for (const [noText, want] of Object.entries(CURATED)) {
      const no = Number(noText);
      const s = speciesByNo(no)!;
      expect(s, `#${no}`).toBeDefined();
      if (want.plan !== undefined) expect(s.plan, `${s.name} plan`).toBe(want.plan);
      if (want.archetype !== undefined) expect(s.archetype, `${s.name} arquétipo`).toBe(want.archetype);
      if (want.palette !== undefined) expect(s.palette, `${s.name} paleta`).toEqual(want.palette);
      if (want.size !== undefined) expect(s.size, `${s.name} porte`).toEqual(want.size);
      if (want.time !== undefined) expect(s.spawn.time, `${s.name} horário`).toBe(want.time);
      if (want.minLight !== undefined) expect(s.spawn.minLight, `${s.name} luz mín`).toBe(want.minLight);
      if (want.maxLight !== undefined) expect(s.spawn.maxLight, `${s.name} luz máx`).toBe(want.maxLight);
      for (const flag of want.flagsOn ?? []) {
        expect((s.flags as Record<string, unknown>)[flag], `${s.name} flag ${flag}`).toBeTruthy();
      }
      for (const flag of want.flagsOff ?? []) {
        expect((s.flags as Record<string, unknown>)[flag], `${s.name} sem ${flag}`).toBeUndefined();
      }
      if (want.mountSeat !== undefined) {
        expect(s.mount, `${s.name} mount`).toEqual({ seat: want.mountSeat });
        expect(MOBS[s.kind].mount, `${s.name} MOBS mount`).toEqual({ seat: want.mountSeat });
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 2. Modelo voxel gerado, paleta, silhueta e porte
// ---------------------------------------------------------------------------

describe('B04 — modelos e retrato', () => {
  it('cada espécie nova tem modelo válido, 10–30 caixas, sem peças soltas e sem silhuetas duplicadas', () => {
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const s of BATCH) {
      expect(validateSpeciesPalette(s.palette), s.name).toEqual([]);
      expect(s.palette).toHaveLength(4);
      if (s.legacy) {
        expect(MOBS[s.kind], s.name).toBe(LEGACY_MOBS[s.kind]);
        expect(MOBS[s.kind].bodyParts.length, s.name).toBeGreaterThan(1);
        continue;
      }
      const meta = speciesModelMeta(s);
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
      expect(spec.boxes.filter(b => b.part === 'limb' || b.part === 'tail').length, s.name).toBeGreaterThan(0);
      const fallback = fallbackModelSpec(meta);
      expect(validateSpeciesModel(fallback, { complete: false }), s.name).toEqual([]);
      expect(validateSpeciesModel(fallback, { complete: true }).length, s.name).toBeGreaterThan(0);
      const bounds = modelBounds(spec.boxes);
      expect(bounds.height, s.name).toBeCloseTo(s.size[1], 2);
      entries.push({ kind: s.kind, spec });
    }
    expect(entries.length).toBe(BATCH.filter(s => !s.legacy).length);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 3. Voz própria, determinística, dois Temas e legendas
// ---------------------------------------------------------------------------

describe('B04 — vozes e legendas', () => {
  it('preset único e determinístico por espécie, sons válidos nos dois Temas e legendas com nome do Tema', () => {
    const signatures = new Set<string>();
    const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    for (const s of BATCH) {
      const preset = voicePreset(s);
      expect(preset).toEqual(voicePreset(s));
      expect(preset.kind).toBe(s.kind);
      expect(preset.no).toBe(s.no);
      expect(preset.hz).toBe(s.voice.hz);
      expect(preset.size).toBe(s.voice.size);
      expect(preset.rasp).toBe(s.voice.rasp);
      expect(s.voice.hz).toBeGreaterThan(20);
      expect(s.voice.size).toBeGreaterThan(0);
      expect(preset.syllables.idle.length).toBeGreaterThanOrEqual(2);
      expect(preset.syllables.idle.length).toBeLessThanOrEqual(3);
      for (const v of preset.syllables.idle) expect(v.length).toBeGreaterThan(0);
      expect(preset.syllables.hurt.length).toBeGreaterThan(0);
      expect(preset.syllables.die.length).toBeGreaterThan(0);
      const sig = JSON.stringify([preset.hz, preset.size, preset.rasp, preset.bend, preset.pulses, preset.breath, preset.syllables]);
      expect(signatures.has(sig), `${s.name} voz repetida`).toBe(false);
      signatures.add(sig);

      const accents = typeAccents(preset, 'idle');
      expect(accents.length, s.name).toBeGreaterThan(0);
      for (const layer of accents) {
        expect(Math.min(layer.hz, layer.end), s.name).toBeGreaterThan(20);
        expect(layer.duration, s.name).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + 0.003);
      }

      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${s.kind}`;
        for (const inAurora of [true, false]) {
          const result = sound(event, inAurora, () => 0);
          expect(result, `${event} ${inAurora}`).toBeDefined();
          expect(result!.bus, event).toBe('volumeMobs');
          expect(result!.layers.length, event).toBeGreaterThan(0);
          for (const layer of result!.layers) {
            expect(Math.min(layer.hz, layer.end), event).toBeGreaterThan(20);
            expect(layer.duration, event).toBeGreaterThan(Math.max(layer.attack, layer.sustain ?? 0) + 0.003);
          }
          expect(result!.layers.some(l => l.mouth), `${event} ${inAurora} boca`).toBe(inAurora);
        }
        const auroraText = captionOf(event, kind => speciesDisplayName(kind, true), true);
        const classicText = captionOf(event, kind => speciesDisplayName(kind, false), false);
        expect(auroraText, event).toBe(`${s.name} ${states[state]}`);
        expect(classicText, event).toBe(`${s.classicName ?? s.name} ${states[state]}`);
      }

      const idleName = `mob_idle_${s.kind}`;
      const versions = auroraEvents.get(idleName)!;
      expect(versions.length, idleName).toBeGreaterThan(1);
      expect(versions[0], idleName).not.toBe(versions[1]);
      expect(sound(idleName, true, () => 0), idleName).toBe(versions[0]);
      expect(sound(idleName, true, () => 0.999999), idleName).toBe(versions[versions.length - 1]);
      const picks = (seed: number) => {
        const rng = createRng(seed);
        return [sound(idleName, true, rng), sound(idleName, true, rng), sound(idleName, true, rng)]
          .map(item => versions.indexOf(item!));
      };
      expect(picks(2026), idleName).toEqual(picks(2026));
    }
    expect(signatures.size).toBe(BATCH.length);
  });
});

// ---------------------------------------------------------------------------
// 4. Esfera, captura, soltura, raridade e resolução de slug/nome
// ---------------------------------------------------------------------------

describe('B04 — esferas, captura, soltura e resolução', () => {
  it('esferas ocupadas e comuns conferem, slug/nome resolvem e Clássico bloqueia as novas', () => {
    for (const s of BATCH) {
      expect(s.rarity, s.name).toBe('common');
      expect(capturable(s.kind), s.name).toBe(true);
      expect(ballFor(s.kind), s.name).toBe(ITEM.POKEBOLA);
      expect(s.ball, s.name).toBe(ballItemId(s.kind));
      expect(s.ball, s.name).toBe(1600 + s.kind);
      expect(s.ball, s.name).toBeLessThanOrEqual(0xffff);
      expect(capturedKind(s.ball), s.name).toBe(s.kind);
      const item = itemDef(s.ball)!;
      expect(item, s.name).toBeDefined();
      expect(item.id).toBe(s.ball);
      expect(item.stack).toBe(1);
      expect(item.tile).toBe(217);
      expect(item.name).toBe(`esfera_ocupada_${s.kind}`);
      expect(item.desc).toBe(`Esfera com ${s.classicName ?? s.name}`);
      expect(isItemEligible(s.ball, 'pokemon'), s.name).toBe(true);
      expect(isItemEligible(s.ball, 'classic'), s.name).toBe(s.legacy);
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(s.legacy);
      expect(resolveSpeciesKind(s.slug), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(s.name), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(`#${String(s.no).padStart(4, '0')}`), s.name).toBe(s.kind);
      expect(resolveSpeciesKind(String(s.no)), s.name).toBe(s.kind);
      if (s.classicName) expect(resolveSpeciesKind(s.classicName), s.name).toBe(s.kind);
    }
  });

  it('captura e soltura funcionam em servidor real (terra/ar e água com volume inteiro)', () => {
    for (const s of BATCH) {
      const { server, p } = arena();
      const wild = makeEntity(s.kind, .5, 71, 3.5);
      server.ents.add(wild);
      p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
      server.interactEntity(p, wild.id);
      expect(server.ents.byId(wild.id), `${s.name} capturado`).toBeUndefined();
      expect(p.inventory[27], `${s.name} esfera ocupada`).toEqual(mkStack(ballItemId(s.kind), 1));
      if (s.legacy) continue;

      const def = MOBS[s.kind];
      if (def.aquatic && !def.flying) {
        useItem(server, p, 1, 70, 1);
        expect(p.inventory[27], `${s.name} recusa soltura em terra`).toEqual(mkStack(ballItemId(s.kind), 1));
        expect([...server.ents.entities.values()].some(e => e.kind === s.kind), s.name).toBe(false);
        const deep = poolWorld(2);
        deep.p.inventory[27] = mkStack(ballItemId(s.kind), 1);
        useItem(deep.server, deep.p, 10, 50, 10);
        expect(deep.p.inventory[27], `${s.name} solta na água`).toEqual(mkStack(ITEM.POKEBOLA, 1));
        const kept = [...deep.server.ents.entities.values()].find(e => e.kind === s.kind);
        expect(kept, s.name).toBeDefined();
        expect(kept!.kept).toBe(true);
        expect(kept!.def!.aquatic).toBe(true);
        expect(kept!.y + kept!.height).toBeLessThanOrEqual(63.01);
      } else {
        useItem(server, p, 1, 70, 1);
        expect(p.inventory[27], `${s.name} solta em terra/ar`).toEqual(mkStack(ITEM.POKEBOLA, 1));
        const kept = [...server.ents.entities.values()].find(e => e.kind === s.kind);
        expect(kept, s.name).toBeDefined();
        expect(kept!.kept).toBe(true);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 5. Spawn natural e elegibilidade por tema
// ---------------------------------------------------------------------------

describe('B04 — spawn natural', () => {
  it('cada espécie está habilitada no tema Pokémon, negada no Clássico e nasce em terreno/hora/RNG controlados', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    for (const s of BATCH) {
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      expect(placementOf(s), s.name).toBe(
        s.spawn.water ? 'water' : s.spawn.air ? 'air' : 'land');
      const biome = s.spawn.biomes[0]!;
      const placement = placementOf(s);
      const night = s.spawn.time === 'night';
      const env = { biome, placement, night, y: s.spawn.minY, light: night ? 0 : 15 };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), `${s.name} y acima`).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.minY - 1 }), `${s.name} y abaixo`).toBe(false);
      if (s.spawn.time === 'day') {
        expect(profileAllows(s, { ...env, night: true }), `${s.name} noite`).toBe(false);
        expect(profileAllows(s, { ...env, light: Math.max(0, s.spawn.minLight - 1) }), `${s.name} luz`).toBe(false);
      } else if (s.spawn.time === 'night') {
        expect(profileAllows(s, { ...env, night: false }), `${s.name} dia`).toBe(false);
        expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), `${s.name} luz`).toBe(false);
      } else {
        expect(profileAllows(s, { ...env, night: false }), `${s.name} dia`).toBe(true);
        expect(profileAllows(s, { ...env, night: true, light: Math.max(0, s.spawn.minLight) }), `${s.name} noite`).toBe(true);
      }
      const wrongBiome = [...Array(8).keys()].find(b => !s.spawn.biomes.includes(b))!;
      expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente`).toBe(false);

      const entries = POKEMON_SPAWN_TABLE.entries({ biome, placement, night });
      const hit = entries.find(e => e.kind === s.kind);
      expect(hit, `${s.name} no índice`).toBeDefined();
      expect(hit!.weight, s.name).toBe(s.spawn.weight);
      expect(hit!.group, s.name).toBe(s.spawn.group);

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
      expect(plan, `${s.name} plano de nascimento`).toBeDefined();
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

// ---------------------------------------------------------------------------
// 6. Flags de IA, categoria, drops e montaria coerentes com o lote
// ---------------------------------------------------------------------------

describe('B04 — flags e comportamento derivado', () => {
  it('MOBS deriva categoria, flags especiais, ambiente e montaria coerentes com o catálogo', () => {
    for (const s of BATCH) {
      const def = MOBS[s.kind];
      expect(def, s.name).toBeDefined();
      if (s.legacy) {
        expect(def, s.name).toBe(LEGACY_MOBS[s.kind]);
        continue;
      }
      expect(def.category, s.name).toBe(s.category);
      expect(def.width, s.name).toBe(s.size[0]);
      expect(def.height, s.name).toBe(s.size[1]);
      expect(def.legendary, s.name).toBe(s.rarity === 'legendary');
      expect(def.mythical, s.name).toBe(s.rarity === 'mythical');
      const aquatic = s.flags.aquatic === true || s.category === 'aquatic' ||
        (s.types.includes('Water') && s.flags.flying === true);
      expect(def.aquatic, `${s.name} aquatic`).toBe(aquatic);
      expect(def.flying, `${s.name} flying`).toBe(s.flags.flying === true);
      expect(def.provokedOnly, `${s.name} provokedOnly`).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
      for (const flag of ['climbs', 'explodes', 'burnsInSun', 'shootsArrows'] as const) {
        expect(def[flag], `${s.name} ${flag}`).toBe(s.flags[flag] === true);
      }
      expect(def.nightSpawn, `${s.name} nightSpawn`).toBe(s.flags.nightSpawn);
      expect(def.explodesRadius, `${s.name} explosão`).toBe(s.flags.explodesRadius);
      const expectedGroup = placementOf(s) === 'water' ? 'water' : placementOf(s) === 'air' ? 'air' : 'land';
      expect(s.spawn.group, `${s.name} grupo`).toBe(expectedGroup);
      if (def.mount) {
        expect(def.mount.seat, `${s.name} assento`).toBeGreaterThanOrEqual(0.9);
        expect(def.mount.seat, `${s.name} assento`).toBeLessThanOrEqual(1.5);
        expect(def.aquatic, `${s.name} montaria aquática`).toBe(false);
        expect(def.category, `${s.name} montaria hostil`).not.toBe('hostile');
        expect(def.explodes, `${s.name} montaria explosiva`).toBe(false);
      }
      if (s.mount) expect(def.mount, s.name).toEqual(s.mount);
    }
  });
});


// ---------------------------------------------------------------------------
// 7. B04 — explosivos (Voltorb/Electrode) e montaria Kangaskhan
// ---------------------------------------------------------------------------

describe('B04 — flags especiais em ação', () => {
  it('Voltorb e Electrode explodem com raio 3 ao serem atingidos', () => {
    for (const no of [100, 101]) {
      const s = speciesByNo(no)!;
      expect(s.plan).toBe('blob');
      expect(s.flags.explodes).toBe(true);
      expect(s.flags.explodesRadius).toBe(3);
      const { server, p } = arena();
      const bomb = makeEntity(s.kind, .5, 71, 2.0);
      bomb.wanderAt = Infinity;
      server.ents.add(bomb);
      const boom = vi.spyOn(server, 'explode').mockImplementation(() => {});
      server.ents.damage(bomb, 1, p.id);
      expect(bomb.aiState, s.name).toBe('exploding');
      for (let t = 1; t <= 31; t++) server.ents.tick(t);
      expect(boom, s.name).toHaveBeenCalledWith(bomb.x, bomb.y, bomb.z, 3, bomb.id);
      expect(bomb.dead, s.name).toBe(true);
    }
  });

  it('Kangaskhan mantém montaria curada { seat: 1.4 } e monta/desmonta', () => {
    const s = speciesByNo(115)!;
    expect(s.mount).toEqual({ seat: 1.4 });
    expect(MOBS[s.kind].mount).toEqual({ seat: 1.4 });
    expect(MOBS[s.kind].category).toBe('passive');
    const ground = 70, ceiling = 76;
    const w = place(() => ground, {
      getBlock: (_x, y) => y < ground || y >= ceiling ? B.STONE : B.AIR,
    });
    const p = addPlayer(w.server, 1, .5, ground, 2.5);
    const mob = makeEntity(s.kind, .5, ground, .5);
    w.server.ents.add(mob);
    expect(w.server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
    expect(p.y - mob.y).toBeCloseTo(1.4, 2);
    expect(w.server.dismountPlayer(p)).toBe(true);
  });
});

