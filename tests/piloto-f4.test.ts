import { afterEach, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  B, BATTLE, CHUNK_X, CHUNK_Z, ITEM, MOBS, SEA_LEVEL, SPECIES,
  ballFor, ballItemId, battleStats, capturable, capturedKind, findNearDuplicateSilhouettes,
  floatingExceptions, generateSpeciesModel, isItemEligible, isMobEligible, isLegendary, isMythical,
  itemDef, kindOfNo, mkStack, nextForm, resolveSpeciesKind, speciesByKind, speciesByNo,
  speciesBySlug, speciesDisplayName, speciesModelMeta, validateSpeciesModel,
  type Species, type WorldTheme,
} from '@marcocraft/shared';
import { EntityManager, entityRecord, makeEntity, restoreEntity } from '../packages/server/src/entities';
import {
  POKEMON_SPAWN_TABLE, SpawnTable, collectWildCounts, isSpawnEligible, placementOf,
  planPokemonSpawn, profileAllows, seededRng, spawnCaps, speciesCanSpawnAt,
} from '../packages/server/src/spawn';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';
import { runCommand } from '../packages/server/src/commands';
import { sound } from '../packages/client/src/audio/events';
import { auroraEvents } from '../packages/client/src/audio/aurora-events';
import { voicePreset } from '../packages/client/src/audio/voice';
import { captionOf } from '../packages/client/src/audio/captions';
import {
  clearPortraitCache, portraitCacheStats, speciesPortrait,
} from '../packages/client/src/species/portrait';
import {
  clearSpeciesRegistry, registerSpeciesModel, registryStats,
} from '../packages/client/src/species/registry';
import { FakeElement, fakeDom } from './fake-dom.js';

const APPROVER = 'Orquestrador F4 (DeepSeek V4.1 Flash)';

interface Pilot {
  no: number;
  kind: number;
  batch: string;
  slug: string;
  name: string;
  plan: string;
  archetype: string;
  rarity: 'common' | 'legendary' | 'mythical';
  placement: 'land' | 'water';
  group: 'land' | 'water' | 'rare';
  weight: number;
  time: 'day' | 'night' | 'any';
  biome: number;
  battleType: 'fire' | 'water' | 'normal';
  mount?: number;
}

const PILOTS: readonly Pilot[] = [
  { no: 59, kind: 1059, batch: 'b02', slug: 'arcanine', name: 'Arcanine', plan: 'quad', archetype: 'neutral', rarity: 'common', placement: 'land', group: 'land', weight: 100, time: 'day', biome: 0, battleType: 'fire', mount: 1.12 },
  { no: 130, kind: 1130, batch: 'b05', slug: 'gyarados', name: 'Gyarados', plan: 'serpent', archetype: 'aquatic', rarity: 'common', placement: 'water', group: 'water', weight: 100, time: 'any', biome: 6, battleType: 'water' },
  { no: 131, kind: 1131, batch: 'b05', slug: 'lapras', name: 'Lapras', plan: 'fish', archetype: 'aquatic', rarity: 'common', placement: 'water', group: 'water', weight: 100, time: 'any', biome: 6, battleType: 'water' },
  { no: 143, kind: 1143, batch: 'b05', slug: 'snorlax', name: 'Snorlax', plan: 'blob', archetype: 'neutral', rarity: 'common', placement: 'land', group: 'land', weight: 100, time: 'any', biome: 0, battleType: 'normal' },
  { no: 151, kind: 1151, batch: 'b05', slug: 'mew', name: 'Mew', plan: 'float', archetype: 'neutral', rarity: 'mythical', placement: 'land', group: 'rare', weight: 2, time: 'any', biome: 0, battleType: 'normal' },
  { no: 448, kind: 1448, batch: 'b14', slug: 'lucario', name: 'Lucario', plan: 'biped', archetype: 'neutral', rarity: 'common', placement: 'land', group: 'land', weight: 100, time: 'any', biome: 0, battleType: 'normal' },
  { no: 658, kind: 1658, batch: 'b21', slug: 'greninja', name: 'Greninja', plan: 'biped', archetype: 'aquatic', rarity: 'common', placement: 'water', group: 'water', weight: 100, time: 'night', biome: 6, battleType: 'water' },
  { no: 772, kind: 1772, batch: 'b24', slug: 'type-null', name: 'Type: Null', plan: 'quad', archetype: 'neutral', rarity: 'legendary', placement: 'land', group: 'rare', weight: 4, time: 'any', biome: 0, battleType: 'normal' },
  { no: 984, kind: 1984, batch: 'b31', slug: 'great-tusk', name: 'Great Tusk', plan: 'quad', archetype: 'hostile', rarity: 'common', placement: 'land', group: 'land', weight: 100, time: 'night', biome: 2, battleType: 'normal' },
];

const PILOT_KINDS = PILOTS.map(p => p.kind);
const pilotSpecies = (p: Pilot): Species => speciesByKind(p.kind)!;

// ---------------------------------------------------------------------------
// Utilidades de servidor em mundo sintético (mesmo padrão de tests/f3b.test.ts)
// ---------------------------------------------------------------------------

function place(height: (x: number, z: number) => number = () => 70, opts: {
  theme?: WorldTheme; difficulty?: 0 | 1 | 2 | 3; time?: number; light?: { sky: number; blk: number };
  getBlock?: (x: number, y: number, z: number) => number;
} = {}) {
  const server = new GameServer();
  server.cfg = {} as typeof server.cfg;
  const getBlock = opts.getBlock ?? ((x: number, y: number, z: number) =>
    y <= height(x, z) ? B.STONE : y <= SEA_LEVEL ? B.WATER_0 : B.AIR);
  const get = (cx: number, cz: number) => ({
    biomes: new Uint8Array(256),
    heights: Uint8Array.from({ length: 256 }, (_, i) =>
      height(cx * CHUNK_X + i % CHUNK_X, cz * CHUNK_Z + Math.floor(i / CHUNK_X))),
  });
  server.world = {
    get, getSync: get, has: () => true, request() {},
    lightAt: () => opts.light ?? { sky: 15, blk: 0 },
    getBlock, setBlock: () => true, gen: { height },
  } as unknown as typeof server.world;
  server.worldTheme = opts.theme ?? 'pokemon';
  server.difficulty = opts.difficulty ?? 2;
  server.worldTime = opts.time ?? 6000;
  server.ents = new EntityManager(server.world, server);
  return { server, getBlock };
}

function addPlayer(server: GameServer, id = 1, x = .5, y = 71, z = .5, gamemode = 0): ServerPlayer {
  const p = newPlayer(id, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], `P${id}`);
  Object.assign(p, { x, y, z, gamemode });
  Object.assign(p.body, { x, y, z });
  server.playerMap.set(id, p);
  server.nameIndex.set(p.name.toLowerCase(), id);
  return p;
}

const useItem = (server: GameServer, p: ServerPlayer, x: number, y: number, z: number, face = 1): void =>
  (server as unknown as { useItem(p: ServerPlayer, x: number, y: number, z: number, face: number): void })
    .useItem(p, x, y, z, face);

function arena(ground = 70) {
  const w = place(() => ground);
  const p = addPlayer(w.server, 1, .5, ground + 1, .5);
  return { ...w, p };
}

function poolWorld(half: number) {
  const getBlock = (x: number, y: number, z: number): number => {
    if (y <= 50) return B.STONE;
    if (x >= 10 - half && x <= 10 + half && z >= 10 - half && z <= 10 + half && y <= 62) return B.WATER_0;
    return y <= 62 ? B.STONE : B.AIR;
  };
  const w = place(() => 70, { getBlock });
  const p = addPlayer(w.server, 1, 10.5, 53, 10.5);
  return { ...w, p };
}

async function openRealServer(theme: WorldTheme, worldDir: string): Promise<GameServer> {
  const server = new GameServer();
  server.cfg = {
    port: 0, seed: 1337, maxPlayers: 8, viewDistance: 2, difficulty: 'normal', motd: 'teste',
    worldDir, pvp: true, allowSelfModeChange: true, allowSelfTeleport: true, worldTheme: theme,
  };
  await server.openWorld(null);
  return server;
}

function closeRealServer(server: GameServer): void {
  server.db.close();
  server.world.dispose();
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.doUnmock('../packages/client/src/entities.js');
  vi.resetModules();
  clearPortraitCache();
  clearSpeciesRegistry();
});

// ---------------------------------------------------------------------------
// 1. Catálogo, IDs, esferas, nomes/slugs e lote de origem
// ---------------------------------------------------------------------------

describe('piloto F4 — catálogo e dados das 9 espécies', () => {
  it('mantém as 9 no lote de origem, com kind, esfera, nome, slug e resolução', () => {
    for (const pilot of PILOTS) {
      const s = speciesByNo(pilot.no)!;
      expect(s, pilot.name).toBeDefined();
      expect(s.name).toBe(pilot.name);
      expect(s.slug).toBe(pilot.slug);
      expect(s.kind).toBe(pilot.kind);
      expect(s.kind).toBe(kindOfNo(pilot.no));
      expect(s.kind).toBe(1000 + pilot.no);
      expect(s.done).toBe(true);
      expect(s.legacy).toBe(false);
      expect(s.classicName).toBeNull();
      expect(s.rarity).toBe(pilot.rarity);
      expect(s.plan).toBe(pilot.plan);
      expect(s.archetype).toBe(pilot.archetype);
      expect(s.spawn.group).toBe(pilot.group);
      expect(s.spawn.weight).toBe(pilot.weight);
      expect(s.spawn.time).toBe(pilot.time);
      expect(s.spawn.biomes).toContain(pilot.biome);
      expect(placementOf(s)).toBe(pilot.placement);
      expect(speciesBySlug(pilot.slug)).toBe(s);
      expect(speciesByKind(pilot.kind)).toBe(s);

      // Continua no arquivo de lote de origem e concluída.
      const src = readFileSync(`packages/shared/src/species/${pilot.batch}.ts`, 'utf8');
      const line = src.split('\n').find(l => new RegExp(`\\{ no: ${pilot.no},`).test(l));
      expect(line, `${pilot.name} em ${pilot.batch}.ts`).toBeDefined();
      expect(line).toContain('done: true');

      // Esfera ocupada u16, raridade e item.
      expect(s.ball).toBe(ITEM.POKEBOLA + pilot.kind);
      expect(s.ball).toBe(ballItemId(s.kind));
      expect(capturable(s.kind)).toBe(true);
      expect(capturedKind(s.ball)).toBe(s.kind);
      const rare = pilot.rarity !== 'common';
      expect(ballFor(s.kind)).toBe(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
      const item = itemDef(s.ball)!;
      expect(item).toBeDefined();
      expect(item.name).toBe(`esfera_ocupada_${pilot.kind}`);
      expect(item.desc).toBe(`Esfera com ${pilot.name}`);
      expect(item.tile).toBe(rare ? 219 : 217);
      expect(item.stack).toBe(1);

      // Resolve slug, nome oficial (inclusive pontuação), número e esfera.
      expect(resolveSpeciesKind(pilot.slug)).toBe(pilot.kind);
      expect(resolveSpeciesKind(pilot.name)).toBe(pilot.kind);
      expect(resolveSpeciesKind(pilot.name.toLowerCase())).toBe(pilot.kind);
      expect(resolveSpeciesKind(`#${String(pilot.no).padStart(3, '0')}`)).toBe(pilot.kind);
      expect(resolveSpeciesKind(String(pilot.no))).toBe(pilot.kind);
      expect(speciesDisplayName(pilot.kind, true)).toBe(pilot.name);
      expect(speciesDisplayName(pilot.kind, false)).toBe(pilot.name);
      expect(nextForm(pilot.kind)).toBeUndefined();
    }

    // Casos de raridade e comportamento que o piloto cobre de propósito.
    const mew = speciesByKind(1151);
    expect(isMythical(mew.kind)).toBe(true);
    expect(isLegendary(mew.kind)).toBe(false);
    expect(mew.flags.mythical).toBe(true);
    expect(mew.flags.flying).toBe(true);
    expect(mew.plan).toBe('float');
    expect(mew.size[1]).toBeLessThan(1.6);
    expect(MOBS[mew.kind].mount).toBeUndefined();

    const typeNull = speciesByKind(1772);
    expect(isLegendary(typeNull.kind)).toBe(true);
    expect(isMythical(typeNull.kind)).toBe(false);
    expect(typeNull.slug).toBe('type-null');
    expect(typeNull.name).toBe('Type: Null');
    expect(typeNull.size[1]).toBeGreaterThanOrEqual(1.8);

    const gyarados = speciesByKind(1130);
    expect(gyarados.flags.aquatic).toBe(true);
    expect(gyarados.flags.flying).toBe(true);
    expect(MOBS[gyarados.kind].aquatic).toBe(true);
    expect(MOBS[gyarados.kind].flying).toBe(true);
    expect(MOBS[gyarados.kind].mount).toBeUndefined();

    const lapras = speciesByKind(1131);
    expect(lapras.flags.aquatic).toBe(true);
    expect(lapras.flags.flying).not.toBe(true);
    expect(lapras.size).toEqual([1.14, 1.86]);
    expect(MOBS[lapras.kind].aquatic).toBe(true);
    expect(MOBS[lapras.kind].mount).toBeUndefined();

    const arcanine = speciesByKind(1059);
    expect(arcanine.category).toBe('neutral');
    expect(MOBS[arcanine.kind].category).toBe('neutral');
    expect(MOBS[arcanine.kind].mount).toEqual({ seat: 1.12 });
    expect(MOBS[arcanine.kind].aquatic).toBe(false);

    const snorlax = speciesByKind(1143);
    expect(snorlax.archetype).toBe('neutral');
    expect(MOBS[snorlax.kind].provokedOnly).toBe(true);
    expect(snorlax.size[1]).toBeGreaterThanOrEqual(2);
    expect(MOBS[snorlax.kind].mount).toBeDefined();

    for (const no of [448, 658]) {
      const s = speciesByNo(no)!;
      expect(s.plan, s.name).toBe('biped');
    }
    expect(speciesByNo(658)!.flags.aquatic).toBe(true);
    expect(speciesByNo(984)!.slug).toBe('great-tusk');
    expect(speciesByNo(984)!.size[1]).toBeGreaterThanOrEqual(2.2);
  });

  it('drops derivados preservam economia, raridade e nunca usam comida legada', () => {
    const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
    for (const pilot of PILOTS) {
      const s = pilotSpecies(pilot);
      const def = MOBS[s.kind];
      expect(def.drops.length, s.name).toBeGreaterThan(0);
      let expected = 0;
      const items = new Set<number>();
      for (const d of def.drops) {
        expect(itemDef(d.item), `${s.name} item ${d.item}`).toBeDefined();
        expect(legacyFood.has(d.item), s.name).toBe(false);
        expect(items.has(d.item), s.name).toBe(false);
        items.add(d.item);
        expect(d.min).toBeGreaterThanOrEqual(0);
        expect(d.max).toBeLessThanOrEqual(1);
        expect(d.chance).toBeGreaterThan(0);
        expect(d.chance).toBeLessThanOrEqual(0.6);
        expected += d.chance * ((d.min + d.max) / 2);
      }
      expect(expected, s.name).toBeLessThan(0.6);
      expect(items.has(ITEM.CRISTALITA), s.name).toBe(pilot.rarity !== 'common');
    }
    // Exemplos travados em docs/balanceamento.md.
    expect(MOBS[1130].drops).toEqual([
      { item: ITEM.ESCAMA, min: 0, max: 1, chance: 0.12 },
      { item: ITEM.PLUMA, min: 0, max: 1, chance: 0.08 },
    ]);
    expect(MOBS[1151].drops).toEqual([
      { item: ITEM.TINTA_SOL, min: 0, max: 1, chance: 0.28 },
      { item: ITEM.CRISTALITA, min: 0, max: 1, chance: 0.3 },
    ]);
  });
});

// ---------------------------------------------------------------------------
// 2. Modelos, retratos e folha de contato
// ---------------------------------------------------------------------------

interface FakeCanvas {
  width: number; height: number; ops: unknown[][];
  getContext(kind: string): unknown;
  classList: { add(...names: string[]): void; contains(name: string): boolean };
  setAttribute(name: string, value: string): void;
}

function fakeCanvas(): FakeCanvas {
  const ops: unknown[][] = [];
  const classes = new Set<string>();
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, key: string) {
      if (key === 'fillRect' || key === 'clearRect' || key === 'drawImage') {
        return (...args: unknown[]) => { ops.push([key, ...args]); };
      }
      return key in target ? target[key] : () => {};
    },
    set(target, key: string, value: unknown) { target[key] = value; return true; },
  });
  return {
    width: 0, height: 0, ops,
    getContext: () => ctx,
    classList: {
      add: (...names: string[]) => { for (const n of names) classes.add(n); },
      contains: (name: string) => classes.has(name),
    },
    setAttribute: () => {},
  };
}

describe('piloto F4 — modelos, retratos e folha de contato', () => {
  it('gera e valida os 9 modelos, sem silhuetas quase idênticas, com retratos 96×96', () => {
    vi.stubGlobal('document', { createElement: () => fakeCanvas() });
    const entries: { kind: number; spec: ReturnType<typeof generateSpeciesModel> }[] = [];
    for (const pilot of PILOTS) {
      const s = pilotSpecies(pilot);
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
      expect(spec).toEqual(generateSpeciesModel(meta));

      registerSpeciesModel(s.kind, spec);
      const canvas = speciesPortrait(s.kind) as unknown as FakeCanvas;
      expect(canvas.width, s.name).toBe(96);
      expect(canvas.height, s.name).toBe(96);
      expect(canvas.ops.filter(op => op[0] === 'fillRect').length, s.name).toBeGreaterThanOrEqual(spec.boxes.length);
      entries.push({ kind: s.kind, spec });
    }
    expect(registryStats().models).toBe(9);
    expect(portraitCacheStats().size).toBe(9);
    expect(portraitCacheStats().size).toBeLessThanOrEqual(portraitCacheStats().limit);
    expect(findNearDuplicateSilhouettes(entries, 0.965)).toEqual([]);
  });

  it('folha de contato do piloto aprovada, sem inválidos nem exceções', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'piloto-f4-folha-'));
    try {
      const out = join(tmp, 'folha.svg');
      const stdout = execFileSync(process.execPath, [
        'scripts/contact-sheet.mjs',
        '--kinds', PILOT_KINDS.join(','),
        '--art-kinds', '1130',
        '--aprovador', APPROVER,
        '--out', out,
      ], { encoding: 'utf8' });
      const meta = JSON.parse(stdout) as {
        species: number; approver: string; legacy: number; floatingExceptions: number; invalid: number;
        views: string[]; pxPerBlock: number;
      };
      expect(meta.species).toBe(9);
      expect(meta.approver).toBe(APPROVER);
      expect(meta.legacy).toBe(0);
      expect(meta.floatingExceptions).toBe(0);
      expect(meta.invalid).toBe(0);
      expect(meta.views).toEqual(['front', 'side', 'back']);
      expect(meta.pxPerBlock).toBeGreaterThan(0);

      const generated = readFileSync(out, 'utf8');
      expect(generated).toContain(`Aprovação responsável: ${APPROVER}`);
      for (const pilot of PILOTS) {
        expect(generated, pilot.name).toContain(`#${String(pilot.no).padStart(4, '0')} ${pilot.name}`);
        expect(generated, pilot.name).toContain(`kind ${pilot.kind}`);
      }
      // Na folha versionada, só Gyarados tem arte autoral. As artes
      // posteriores têm pranchas de aceite próprias.
      const committed = readFileSync('docs/piloto-f4/folha.svg', 'utf8');
      expect(committed).toBe(generated);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------
// 3. Vozes procedurais e legendas nos dois Temas
// ---------------------------------------------------------------------------

describe('piloto F4 — voz e legenda nos dois Temas', () => {
  it('presets determinísticos e sons idle/hurt/die válidos no Tema Pokémon e no Clássico', () => {
    const signatures = new Set<string>();
    for (const pilot of PILOTS) {
      const s = pilotSpecies(pilot);
      const preset = voicePreset(s);
      expect(preset).toEqual(voicePreset(s));
      expect(preset.hz).toBe(s.voice.hz);
      expect(preset.size).toBe(s.voice.size);
      expect(preset.rasp).toBe(s.voice.rasp);
      expect(preset.syllables.idle.length).toBeGreaterThanOrEqual(2);
      signatures.add(JSON.stringify([preset.hz, preset.size, preset.rasp, preset.syllables]));
      for (const state of ['idle', 'hurt', 'die'] as const) {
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
      }
      expect(auroraEvents.get(`mob_idle_${s.kind}`)!.length).toBeGreaterThan(1);
    }
    expect(signatures.size).toBe(9);

    // Legendas nos dois Temas com o nome oficial das novas.
    const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' } as const;
    for (const pilot of PILOTS) {
      for (const state of ['idle', 'hurt', 'die'] as const) {
        const event = `mob_${state}_${pilot.kind}`;
        expect(captionOf(event, kind => speciesDisplayName(kind, true) ?? '', true))
          .toBe(`${pilot.name} ${states[state]}`);
        expect(captionOf(event, kind => speciesDisplayName(kind, false) ?? '', false))
          .toBe(`${pilot.name} ${states[state]}`);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 4. Spawn no tema Pokémon e zero no Clássico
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

describe('piloto F4 — spawn natural', () => {
  it('elegível só no tema Pokémon, com bioma/hora/altura/grupo e tabela corretos', () => {
    expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);
    for (const pilot of PILOTS) {
      const s = pilotSpecies(pilot);
      expect(s.done).toBe(true);
      expect(s.spawn.enabled).toBe(true);
      expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
      expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
      expect(s.spawn.weight, s.name).toBe(pilot.weight);
      expect(s.spawn.group, s.name).toBe(pilot.group);
      expect(s.spawn.time, s.name).toBe(pilot.time);
      expect(placementOf(s), s.name).toBe(pilot.placement);

      const placement = placementOf(s);
      const night = s.spawn.time === 'night';
      const env = {
        biome: pilot.biome, placement, night,
        y: s.spawn.minY, light: night ? 0 : 15,
      };
      expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
      expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), `${s.name} y`).toBe(false);
      expect(profileAllows(s, { ...env, y: s.spawn.minY - 1 }), `${s.name} y`).toBe(false);
      expect(profileAllows(s, { ...env, light: s.spawn.minLight - 1 }), `${s.name} luz`).toBe(false);
      expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), `${s.name} luz`).toBe(false);
      const wrongBiome = [...Array(8).keys()].find(b => !s.spawn.biomes.includes(b))!;
      expect(profileAllows(s, { ...env, biome: wrongBiome }), `${s.name} bioma`).toBe(false);
      const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
      expect(profileAllows(s, { ...env, placement: wrongPlacement }), `${s.name} ambiente`).toBe(false);
      if (s.spawn.time === 'day') {
        expect(profileAllows(s, { ...env, night: true }), s.name).toBe(false);
      } else if (s.spawn.time === 'night') {
        expect(profileAllows(s, { ...env, night: false }), s.name).toBe(false);
        expect(profileAllows(s, { ...env, light: s.spawn.maxLight }), s.name).toBe(true);
      } else {
        expect(profileAllows(s, { ...env, night: false }), s.name).toBe(true);
        expect(profileAllows(s, { ...env, night: true, light: 4 }), s.name).toBe(true);
      }

      // Presente no índice Pokémon no balde do primeiro bioma/ambiente/hora.
      const entries = POKEMON_SPAWN_TABLE.entries({ biome: pilot.biome, placement, night });
      const hit = entries.find(e => e.kind === s.kind);
      expect(hit, `${s.name} no índice`).toBeDefined();
      expect(hit!.group).toBe(pilot.group);
      expect(hit!.weight).toBe(pilot.weight);

      // Plano de nascimento real em terreno sintético controlado.
      const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
      const mock = constantWorld(pilot.biome, ground, placement === 'water');
      const table = new SpawnTable([s], 'pokemon');
      const player = { id: 1, x: 8.5, z: 8.5 };
      const counts = collectWildCounts([], [player]);
      const plan = planPokemonSpawn({
        world: mock.world as never, get: mock.getBlock, table,
        players: [player], player, counts, caps: spawnCaps(2), difficulty: 2,
        night, rng: seededRng(9000 + s.no),
      });
      expect(plan, s.name).toBeDefined();
      expect(plan!.kind).toBe(s.kind);
      expect(plan!.y).toBeGreaterThanOrEqual(s.spawn.minY);
      expect(plan!.y).toBeLessThanOrEqual(s.spawn.maxY);
      if (placement === 'land') {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y) - 1, Math.floor(plan!.z))).toBe(B.STONE);
      } else if (placement === 'water') {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z))).toBe(B.WATER_0);
      } else {
        expect(mock.getBlock(Math.floor(plan!.x), Math.floor(plan!.y), Math.floor(plan!.z))).toBe(B.AIR);
      }
    }
  });

  it('Mew e Type: Null são raros no índice, com peso mítico/lendário', () => {
    const mew = speciesByKind(1151);
    const typeNull = speciesByKind(1772);
    expect(mew.spawn.group).toBe('rare');
    expect(mew.spawn.weight).toBe(2);
    expect(typeNull.spawn.group).toBe('rare');
    expect(typeNull.spawn.weight).toBe(4);
    expect(isItemEligible(ballItemId(mew.kind), 'classic')).toBe(false);
    expect(isItemEligible(ballItemId(typeNull.kind), 'classic')).toBe(false);
    expect(isItemEligible(ballItemId(mew.kind), 'pokemon')).toBe(true);
    expect(isItemEligible(ballItemId(typeNull.kind), 'pokemon')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 5. Captura, soltura, kept, persistência, aquáticos grandes e montaria
// ---------------------------------------------------------------------------

describe('piloto F4 — captura, soltura, kept e persistência', () => {
  it('captura e solta os 9 com a esfera certa, kept persiste e Clássico descarta', () => {
    for (const pilot of PILOTS) {
      const { server, p } = arena();
      const kind = pilot.kind;
      const rare = pilot.rarity !== 'common';
      const wild = makeEntity(kind, .5, 71, 3.5);
      server.ents.add(wild);
      p.inventory[27] = mkStack(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA, 1);
      server.interactEntity(p, wild.id);
      expect(server.ents.byId(wild.id), `${pilot.name} capturado`).toBeUndefined();
      expect(p.inventory[27]).toEqual(mkStack(ballItemId(kind), 1));

      const def = MOBS[kind];
      const pureAquatic = def.aquatic && !def.flying;
      let free = [...server.ents.entities.values()].find(e => e.kind === kind);
      if (!pureAquatic) {
        // Solta no topo do bloco (1,70,1): devolve a esfera vazia e cria kept.
        useItem(server, p, 1, 70, 1);
        expect(p.inventory[27], `${pilot.name} esfera devolvida`).toEqual(mkStack(rare ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA, 1));
        free = [...server.ents.entities.values()].find(e => e.kind === kind)!;
        expect(free, pilot.name).toBeDefined();
        expect(free.kept).toBe(true);
        if (pilot.rarity !== 'common') expect(free.home).toEqual([1.5, 71, 1.5]);
      } else {
        // Aquática pura não pode ser solta em terra; num tanque fundo, sim.
        useItem(server, p, 1, 70, 1);
        expect(p.inventory[27], `${pilot.name} recusa soltura em terra`).toEqual(mkStack(ballItemId(kind), 1));
        expect(free).toBeUndefined();
        const deep = poolWorld(2);
        deep.p.inventory[27] = mkStack(ballItemId(kind), 1);
        useItem(deep.server, deep.p, 10, 50, 10);
        expect(deep.p.inventory[27], `${pilot.name} esfera devolvida`).toEqual(mkStack(ITEM.POKEBOLA, 1));
        free = [...deep.server.ents.entities.values()].find(e => e.kind === kind)!;
        expect(free, pilot.name).toBeDefined();
        expect(free.kept).toBe(true);
        expect(free.def!.aquatic).toBe(true);
        expect(free.y + free.height).toBeLessThanOrEqual(63.01);
      }

      // Persistência do registro (sobrevive a reinício) e descarte no tema Clássico.
      const record = JSON.parse(JSON.stringify(entityRecord(free!, 0)));
      const restored = restoreEntity(record, 0, 'pokemon')!;
      expect(restored, pilot.name).toMatchObject({ kind, kept: true });
      if (pilot.rarity !== 'common') expect(restored.home).toEqual(free!.home);
      expect(restoreEntity(record, 0, 'classic'), `${pilot.name} no Clássico`).toBeUndefined();
    }
  });

  it('Mew (mítica) recusa Pokébola e só aceita Esfera Mestra; solta kept devolve Mestra', () => {
    const { server, p } = arena();
    const mew = makeEntity(1151, .5, 71, 3.5);
    server.ents.add(mew);
    const told = vi.spyOn(server, 'notify');
    p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
    server.interactEntity(p, mew.id);
    expect(told.mock.lastCall![1]).toContain('Esfera Mestra');
    expect(server.ents.byId(mew.id)).toBe(mew);
    expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA, 1));

    p.inventory[27] = mkStack(ITEM.ESFERA_MESTRA, 1);
    server.interactEntity(p, mew.id);
    expect(server.ents.byId(mew.id)).toBeUndefined();
    expect(p.inventory[27]).toEqual(mkStack(ballItemId(1151), 1));
    useItem(server, p, 1, 70, 1);
    expect(p.inventory[27]).toEqual(mkStack(ITEM.ESFERA_MESTRA, 1));
    const free = [...server.ents.entities.values()].find(e => e.kind === 1151)!;
    expect(free.kept).toBe(true);
    expect(free.home).toEqual([1.5, 71, 1.5]);
    expect(restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, 0))), 0, 'pokemon'))
      .toMatchObject({ kind: 1151, kept: true, home: [1.5, 71, 1.5] });
  });

  it('Gyarados e Lapras: aquáticos grandes exigem volume de água inteiro; Gyarados paira fora', () => {
    for (const pilot of PILOTS.filter(p => p.slug === 'gyarados' || p.slug === 'lapras')) {
      const kind = pilot.kind;
      const ball = ballItemId(kind);
      // Tanque raso (1 bloco de água) recusa o corpo inteiro e não consome a esfera.
      const shallow = poolWorld(0);
      shallow.p.inventory[27] = mkStack(ball, 1);
      useItem(shallow.server, shallow.p, 10, 50, 10);
      expect(shallow.p.inventory[27], `${pilot.name} tanque raso`).toEqual(mkStack(ball, 1));
      expect(shallow.server.ents.entities.size, pilot.name).toBe(0);

      // Tanque fundo e largo aceita os dois; devolve Pokébola e cria kept.
      const deep = poolWorld(2);
      deep.p.inventory[27] = mkStack(ball, 1);
      useItem(deep.server, deep.p, 10, 50, 10);
      expect(deep.p.inventory[27], `${pilot.name} tanque fundo`).toEqual(mkStack(ITEM.POKEBOLA, 1));
      const free = [...deep.server.ents.entities.values()].find(e => e.kind === kind)!;
      expect(free, pilot.name).toBeDefined();
      expect(free.kept).toBe(true);
      expect(free.def!.aquatic).toBe(true);
      expect(free.y).toBeGreaterThan(50);
      expect(free.y + free.height).toBeLessThanOrEqual(63.01);
      expect(restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, 0))), 0, 'pokemon'))
        .toMatchObject({ kind, kept: true });
    }

    // Gyarados (aquático+voador) pode ser solto fora da água e paira.
    const gyarados = PILOTS.find(p => p.slug === 'gyarados')!;
    const { server, p } = arena();
    p.inventory[27] = mkStack(ballItemId(gyarados.kind), 1);
    useItem(server, p, 1, 70, 1);
    expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA, 1));
    const free = [...server.ents.entities.values()].find(e => e.kind === gyarados.kind)!;
    expect(free).toBeDefined();
    expect(free.kept).toBe(true);
    expect(free.def!.flying).toBe(true);
    expect(free.def!.aquatic).toBe(true);
  });

  it('Arcanine é montaria terrestre com seat do lote e monta/desmonta', () => {
    const ground = 70, ceiling = 73;
    const w = place(() => ground, {
      getBlock: (_x, y) => y < ground || y >= ceiling ? B.STONE : B.AIR,
    });
    const p = addPlayer(w.server, 1, .5, ground, 2.5);
    // Captura uma Arcanine selvagem no chão e solta kept no chão livre.
    const wild = makeEntity(1059, .5, ground, 1.5);
    w.server.ents.add(wild);
    p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
    w.server.interactEntity(p, wild.id);
    expect(p.inventory[27]).toEqual(mkStack(ballItemId(1059), 1));
    const mob = makeEntity(1059, .5, ground, .5);
    mob.kept = true;
    w.server.ents.add(mob);
    const seat = MOBS[1059].mount!.seat;
    expect(seat).toBe(1.12);
    p.mountId = undefined;
    expect(w.server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
    expect(w.server.mountPlayer(p, mob.id)).toContain('já está montado');
    expect(p.y - mob.y).toBeCloseTo(seat, 2);
    expect(p.mountId).toBe(mob.id);
    expect(mob.riderId).toBe(p.id);
    expect(w.server.dismountPlayer(p)).toBe(true);
    expect(p.mountId).toBeUndefined();
    expect(mob.riderId).toBeUndefined();
  });

  it('persistência real: kept das 9 sobrevive a saveAll/reabertura e some ao converter para Clássico', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'piloto-f4-mundo-'));
    try {
      let server = await openRealServer('pokemon', dir);
      const baseX = server.spawn.x, baseY = server.spawn.y, baseZ = server.spawn.z;
      PILOTS.forEach((pilot, i) => {
        const e = makeEntity(pilot.kind, baseX + i * 2, baseY, baseZ + 3);
        e.kept = true;
        if (pilot.rarity !== 'common') e.home = [baseX + i * 2, baseY, baseZ + 3];
        server.ents.add(e);
      });
      for (const pilot of PILOTS) {
        expect([...server.ents.entities.values()].some(e => e.kind === pilot.kind && e.kept), pilot.name).toBe(true);
      }
      server.saveAll();
      closeRealServer(server);

      server = await openRealServer('pokemon', dir);
      const restored = [...server.ents.entities.values()].filter(e => PILOT_KINDS.includes(e.kind));
      expect(restored.map(e => e.kind).sort((a, b) => a - b)).toEqual([...PILOT_KINDS].sort((a, b) => a - b));
      for (const e of restored) {
        expect(e.kept, `kept ${e.kind}`).toBe(true);
        if (e.kind === 1151 || e.kind === 1772) expect(e.home, `home ${e.kind}`).toBeDefined();
      }

      // Converter o mundo para Clássico remove as espécies novas, mantendo o resto.
      const { backup } = server.convertWorldTheme('classic');
      expect(existsSync(backup)).toBe(true);
      expect([...server.ents.entities.values()].filter(e => PILOT_KINDS.includes(e.kind))).toEqual([]);
      closeRealServer(server);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------
// 6. Duelos e batalha
// ---------------------------------------------------------------------------

describe('piloto F4 — duelos', () => {
  it('battleStats derivado confere e os 9 disputam duelo com esfera ocupada', () => {
    for (const pilot of PILOTS) {
      const b = battleStats(pilot.kind)!;
      expect(b, pilot.name).toBeDefined();
      expect(b.type, pilot.name).toBe(pilot.battleType);
      expect(b.hp).toBeGreaterThanOrEqual(22);
      expect(b.hp).toBeLessThanOrEqual(64);
      expect(b.attack).toBeGreaterThanOrEqual(4);
      expect(b.attack).toBeLessThanOrEqual(20);
      expect(b.defense).toBeGreaterThanOrEqual(2);
      expect(b.defense).toBeLessThanOrEqual(16);
    }

    const { server, p } = arena();
    for (const pilot of PILOTS) {
      p.inventory[27] = mkStack(ballItemId(pilot.kind), 1);
      const enemy = makeEntity(kindOfNo(16), 2.5, 71, .5); // Pidgey selvagem
      server.ents.add(enemy);
      expect(server.startBattle(p, enemy, pilot.kind), `${pilot.name} inicia duelo`).toBe(true);
      let guard = 0;
      while (p.duel && guard++ < 200) server.handleBattleAction(p, BATTLE.ATTACK);
      expect(p.duel, `${pilot.name} duelo termina`).toBeUndefined();
      expect(p.inventory[27], `${pilot.name} esfera preservada`).toEqual(mkStack(ballItemId(pilot.kind), 1));
      server.ents.entities.delete(enemy.id);
    }
  });
});

// ---------------------------------------------------------------------------
// 7. Pokédex virtualizada e journal
// ---------------------------------------------------------------------------

describe('piloto F4 — Pokédex virtualizada', () => {
  it('registra os 9 no diário, busca por slug/nome e mostra cartões virtuais', async () => {
    const dom = fakeDom();
    const store = new Map<string, string>();
    const seen = PILOT_KINDS.filter(k => k !== 1151); // deixa Mew para registrar via guide.record
    store.set('marcocraft.theme', 'aurora');
    store.set('marcocraft.guide', JSON.stringify(seen));
    vi.stubGlobal('location', { search: '', href: 'http://localhost/' });
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, value); },
      removeItem: (key: string) => { store.delete(key); },
    });
    vi.resetModules();
    vi.doMock('../packages/client/src/entities.js', () => ({
      portrait: () => dom.document.createElement('canvas'),
    }));

    const wt = await import('../packages/client/src/world-theme.js');
    expect(wt.setWorldTheme('pokemon')).toBe('pokemon');
    const model = await import('../packages/client/src/ui/pokedex-model.js');
    model.clearPortraitCache();
    const { guide } = await import('../packages/client/src/aurora.js');
    const { createJournal } = await import('../packages/client/src/ui/journal.js');
    expect(guide).not.toBeNull();
    expect(guide!.seenCount).toBe(8);
    expect(guide!.record(1151)).toBe('Descoberta! Mew · 9/1025');
    for (const pilot of PILOTS) {
      expect(guide!.has(pilot.kind), pilot.name).toBe(true);
      expect(model.filterDex({ query: pilot.slug, discovered: guide!.discovered }).ids, pilot.slug)
        .toEqual([pilot.kind]);
      expect(model.filterDex({ query: pilot.name, discovered: guide!.discovered }).ids, pilot.name)
        .toEqual([pilot.kind]);
    }
    expect(model.filterDex({ query: 'type-null', discovered: guide!.discovered }).ids).toEqual([1772]);
    expect(model.filterDex({ query: 'great-tusk', discovered: guide!.discovered }).ids).toEqual([1984]);
    expect(model.filterDex({ query: 'mew', discovered: guide!.discovered }).ids).toEqual([1151]);

    const journal = createJournal();
    expect(journal).not.toBeNull();
    expect(journal!.label).toBe('Pokédex · 9/1025');
    const nodes = journal!.render(action => ({ register: 'G', mount: 'R', use: 'Usar' })[action] ?? action);
    const root = nodes[0] as unknown as FakeElement;
    const host = dom.document.createElement('div');
    host.append(root);
    const grid = host.querySelector('[role="grid"]') as FakeElement;
    const search = host.querySelector('[aria-label="Buscar na Pokédex"]') as FakeElement;
    const status = host.querySelector('[role="status"]') as FakeElement;
    grid.clientWidth = 640;
    grid.clientHeight = 200;
    dom.resize(grid);
    expect(status.textContent).toBe('9/1025 espécies descobertas');
    const cards = () => root.querySelectorAll('.dex-card');
    expect(cards().length).toBeGreaterThan(0);
    expect(cards().length).toBeLessThanOrEqual(28);
    for (const [query, kind] of [['type-null', 1772], ['great-tusk', 1984], ['mew', 1151], ['arcanine', 1059]] as const) {
      search.value = query;
      dom.fire(search, 'input');
      expect(cards().map(card => Number(card.dataset.dexKind)), query).toEqual([kind]);
    }
    journal!.dispose();
  });
});

// ---------------------------------------------------------------------------
// 8. Comandos /summon e /give no Clássico e no Pokémon
// ---------------------------------------------------------------------------

describe('piloto F4 — comandos por tema', () => {
  it('/summon e /give bloqueiam os pilotos no Clássico e liberam no Pokémon (slugs e esferas)', async () => {
    const dirClassic = mkdtempSync(join(tmpdir(), 'piloto-f4-classic-'));
    const dirPokemon = mkdtempSync(join(tmpdir(), 'piloto-f4-pokemon-'));
    let classic: GameServer | undefined;
    let pokemon: GameServer | undefined;
    try {
      classic = await openRealServer('classic', dirClassic);
      const p = newPlayer(1_000_001, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], 'Ana');
      p.op = true;
      classic.playerMap.set(p.id, p);
      classic.nameIndex.set('ana', p.id);
      const chat = vi.spyOn(classic, 'sendChatTo');
      const spawn = vi.spyOn(classic, 'spawnEntity').mockImplementation(() => {});
      const give = vi.spyOn(classic, 'givePlayerItem').mockImplementation((_id, s) => s);

      for (const cmd of ['/summon type-null', '/summon Type: Null', '/summon great-tusk', '/summon Great Tusk', '/summon arcanine', '/summon mew']) {
        runCommand(classic, p, cmd);
        expect(spawn, cmd).not.toHaveBeenCalled();
        expect(chat.mock.lastCall![1], cmd).toMatch(/tema Pokémon/);
      }
      for (const cmd of ['/give Ana esfera_ocupada_1772', '/give Ana 3372 1', '/give Ana esfera_ocupada_1984', '/give Ana 3584 1']) {
        runCommand(classic, p, cmd);
        expect(give, cmd).not.toHaveBeenCalled();
        expect(chat.mock.lastCall![1], cmd).toMatch(/tema Pokémon/);
      }
      // Legado continua liberado no Clássico.
      runCommand(classic, p, '/summon vuvu');
      expect(spawn.mock.lastCall![0].kind).toBe(1);
      runCommand(classic, p, '/give Ana 1600 1');
      expect(give).toHaveBeenCalledWith(p.id, mkStack(ITEM.POKEBOLA, 1));
      closeRealServer(classic);
      classic = undefined;

      pokemon = await openRealServer('pokemon', dirPokemon);
      const q = newPlayer(1_000_002, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], 'Bia');
      q.op = true;
      pokemon.playerMap.set(q.id, q);
      pokemon.nameIndex.set('bia', q.id);
      const spawn2 = vi.spyOn(pokemon, 'spawnEntity').mockImplementation(() => {});
      const give2 = vi.spyOn(pokemon, 'givePlayerItem').mockImplementation((_id, s) => s);

      runCommand(pokemon, q, '/summon type-null');
      expect(spawn2.mock.lastCall![0].kind).toBe(1772);
      runCommand(pokemon, q, '/summon great-tusk');
      expect(spawn2.mock.lastCall![0].kind).toBe(1984);
      runCommand(pokemon, q, '/summon Type: Null');
      expect(spawn2.mock.lastCall![0].kind).toBe(1772);
      runCommand(pokemon, q, '/summon Arcanine');
      expect(spawn2.mock.lastCall![0].kind).toBe(1059);
      runCommand(pokemon, q, '/summon Mew');
      expect(spawn2.mock.lastCall![0].kind).toBe(1151);

      runCommand(pokemon, q, '/give Bia esfera_ocupada_1772');
      expect(give2).toHaveBeenCalledWith(q.id, mkStack(3372, 1));
      runCommand(pokemon, q, '/give Bia 3372 1');
      expect(give2).toHaveBeenCalledWith(q.id, mkStack(3372, 1));
      runCommand(pokemon, q, '/give Bia esfera_ocupada_1984');
      expect(give2).toHaveBeenCalledWith(q.id, mkStack(3584, 1));
      runCommand(pokemon, q, '/give Bia esfera_mestra 1');
      expect(give2).toHaveBeenCalledWith(q.id, mkStack(ITEM.ESFERA_MESTRA, 1));
      closeRealServer(pokemon);
      pokemon = undefined;
    } finally {
      if (classic) closeRealServer(classic);
      if (pokemon) closeRealServer(pokemon);
      rmSync(dirClassic, { recursive: true, force: true });
      rmSync(dirPokemon, { recursive: true, force: true });
    }
  });
});
