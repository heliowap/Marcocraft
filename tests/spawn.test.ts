import { expect, it } from 'vitest';
import {
  B, CHUNK_X, CHUNK_Z, NETHER_X, SEA_LEVEL, MOB, MOBS, SPECIES, SPECIES_BY_KIND,
  isCollidable, isFluid, type WorldTheme,
} from '@marcocraft/shared';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';
import type { ChunkManager } from '../packages/server/src/chunks';
import {
  HOSTILE_WEIGHT_MULTIPLIER, POKEMON_SPAWN_TABLE, SPAWN_ATTEMPT_INTERVAL, SPAWN_CAPS,
  SPAWN_GROUPS, SPAWN_MAX_RADIUS, SPAWN_MIN_RADIUS,
  SpawnTable, collectWildCounts, effectiveLight, emptyGroupCounts, isSpawnEligible,
  isWildMob, placementOf, planPokemonSpawn, profileAllows, seededRng, spawnCaps,
  speciesCanSpawnAt, withinSpawnCaps, type SpawnWorld,
} from '../packages/server/src/spawn';

const mod = (a: number, m: number): number => ((a % m) + m) % m;

interface MockWorld { world: ChunkManager; getBlock: (x: number, y: number, z: number) => number }

function constantWorld(biome: number, ground: number, options: { water?: boolean; sky?: number } = {}): MockWorld {
  const chunk = { biomes: new Uint8Array(256).fill(biome), heights: new Uint8Array(256).fill(ground) };
  const water = options.water ?? ground < SEA_LEVEL;
  const getBlock = (x: number, y: number, z: number): number => {
    if (y <= ground) return B.STONE;
    if (water && y <= SEA_LEVEL) return B.WATER_0;
    return B.AIR;
  };
  const world = {
    get: () => chunk, getSync: () => chunk, has: () => true, request() {},
    lightAt: () => ({ sky: options.sky ?? 15, blk: 0 }), getBlock,
    gen: { height: () => ground }, tick() {}, drainQueues() {}, setBlock: () => true, loadedCount: () => 1,
  } as unknown as ChunkManager;
  return { world, getBlock };
}

function centeredWorld(): MockWorld {
  const biomeAt = (cx: number, cz: number): number => {
    if (cx >= 0 && cz >= 0) return 1;   // floresta
    if (cx < 0 && cz >= 0) return 6;    // oceano
    if (cx >= 0 && cz < 0) return 4;    // montanha
    return 2;                            // deserto
  };
  const groundAtBiome = (biome: number): number => biome === 6 ? 40 : biome === 4 ? 120 : 64;
  const chunks = new Map<string, { biomes: Uint8Array; heights: Uint8Array }>();
  const get = (cx: number, cz: number) => {
    const key = `${cx},${cz}`;
    let c = chunks.get(key);
    if (!c) {
      const biome = biomeAt(cx, cz);
      c = { biomes: new Uint8Array(256).fill(biome), heights: new Uint8Array(256).fill(groundAtBiome(biome)) };
      chunks.set(key, c);
    }
    return c;
  };
  const getBlock = (x: number, y: number, z: number): number => {
    const cx = Math.floor(x / CHUNK_X), cz = Math.floor(z / CHUNK_Z);
    const biome = biomeAt(cx, cz), ground = groundAtBiome(biome);
    if (y <= ground) return B.STONE;
    if (biome === 6 && y <= SEA_LEVEL) return B.WATER_0;
    return B.AIR;
  };
  const world = {
    get, getSync: get, has: () => true, request() {},
    lightAt: () => ({ sky: 15, blk: 0 }), getBlock,
    gen: { height: () => 64 }, tick() {}, drainQueues() {}, loadedCount: () => 1,
  } as unknown as ChunkManager;
  return { world, getBlock };
}

function makeServer(mock: MockWorld, theme: WorldTheme = 'pokemon', options: {
  difficulty?: 0 | 1 | 2 | 3; time?: number; rng?: () => number;
} = {}) {
  const server = new GameServer();
  server.world = mock.world;
  server.worldTheme = theme;
  server.difficulty = options.difficulty ?? 2;
  server.worldTime = options.time ?? 6000;
  server.rng = options.rng ?? seededRng(1);
  server.cfg = { pvp: false } as unknown as GameServer['cfg'];
  server.ents = new EntityManager(mock.world, server);
  return server;
}

function addPlayer(server: GameServer, id: number, x: number, y: number, z: number): ServerPlayer {
  const p = newPlayer(id, { readyState: 1, OPEN: 1, send() {}, close() {} } as unknown as ServerPlayer['ws'], `P${id}`);
  Object.assign(p, { x, y, z, gamemode: 0 });
  Object.assign(p.body, { x, y, z });
  server.playerMap.set(id, p);
  return p;
}

function rngQueue(values: number[]): () => number {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)] ?? 0;
}

function wildCounts(server: GameServer) {
  const players = server.players().map(p => ({ id: p.id, x: p.x, z: p.z }));
  return collectWildCounts(server.ents.entities.values(), players);
}

function expectCaps(server: GameServer, caps: ReturnType<typeof spawnCaps>): void {
  const counts = wildCounts(server);
  expect(counts.global).toBeLessThanOrEqual(caps.global);
  for (const c of counts.perPlayer.values()) {
    for (const g of SPAWN_GROUPS) expect(c[g]).toBeLessThanOrEqual(caps[g]);
  }
}

it('tabela: 1025 espécies concluídas entram só no tema Pokémon; desligadas ou inacabadas ficam fora', () => {
  expect(SPECIES).toHaveLength(1025);
  expect(SPECIES.filter(s => s.legacy)).toHaveLength(12);
  for (const s of SPECIES) {
    expect(isSpawnEligible(s, 'pokemon'), s.name).toBe(true);
    expect(isSpawnEligible(s, 'classic'), s.name).toBe(false);
    expect(s.done).toBe(true);
    expect(s.spawn.enabled).toBe(true);
  }
  expect(POKEMON_SPAWN_TABLE.speciesCount).toBe(1025);
  expect(new SpawnTable(SPECIES, 'classic').speciesCount).toBe(0);

  const base = SPECIES[0];
  const disabled = { ...base, spawn: { ...base.spawn, enabled: false } };
  const unfinished = { ...base, done: false, spawn: { ...base.spawn, enabled: true } };
  const table = new SpawnTable([disabled, unfinished, base], 'pokemon');
  expect(table.speciesCount).toBe(1);
  expect(table.eligibleSpecies.map(s => s.no)).toEqual([base.no]);
  for (const biome of base.spawn.biomes) {
    for (const night of [false, true]) {
      const entries = table.entries({ biome, placement: placementOf(base), night });
      expect(entries.every(e => e.kind === base.kind)).toBe(true);
    }
  }
});

it('elegibilidade: cada uma das 1025 tem ambiente válido, nega o ambiente errado e é sorteada no peso', () => {
  for (const s of SPECIES) {
    const biome = s.spawn.biomes[0];
    const placement = placementOf(s);
    const night = s.spawn.time === 'night';
    const env = { biome, placement, night, y: s.spawn.minY, light: s.spawn.time === 'night' ? 0 : 15 };
    expect(speciesCanSpawnAt(s, env, 'pokemon'), s.name).toBe(true);
    expect(speciesCanSpawnAt(s, env, 'classic'), s.name).toBe(false);
    expect(profileAllows(s, { ...env, y: s.spawn.maxY + 1 }), `${s.name} y`).toBe(false);
    if (s.spawn.time === 'day') expect(profileAllows(s, { ...env, light: Math.max(0, s.spawn.minLight - 1) }), s.name).toBe(false);
    if (s.spawn.time === 'night') expect(profileAllows(s, { ...env, light: s.spawn.maxLight + 1 }), s.name).toBe(false);
    if (s.spawn.time === 'day') expect(profileAllows(s, { ...env, night: true }), s.name).toBe(false);
    if (s.spawn.time === 'night') expect(profileAllows(s, { ...env, night: false }), s.name).toBe(false);
    const wrongBiome = [...Array(8).keys()].find(b => !s.spawn.biomes.includes(b));
    if (wrongBiome !== undefined) expect(profileAllows(s, { ...env, biome: wrongBiome }), s.name).toBe(false);
    const wrongPlacement = (['land', 'water', 'air'] as const).find(p => p !== placement)!;
    expect(profileAllows(s, { ...env, placement: wrongPlacement }), s.name).toBe(false);

    const entries = POKEMON_SPAWN_TABLE.entries({ biome, placement, night });
    expect(entries.some(e => e.kind === s.kind), s.name).toBe(true);
    const query = { biome, placement, night, difficulty: 2 as const };
    let before = 0, total = 0, target = -1;
    for (const e of entries) {
      const w = e.weight * (e.species.category === 'hostile' ? HOSTILE_WEIGHT_MULTIPLIER[2] : 1);
      if (e.kind === s.kind) target = before + w / 2;
      before += w;
      total += w;
    }
    expect(target, s.name).toBeGreaterThanOrEqual(0);
    expect(POKEMON_SPAWN_TABLE.totalWeight(query), s.name).toBeCloseTo(total);
    const picked = POKEMON_SPAWN_TABLE.sample(query, () => target / total);
    expect(picked?.kind, s.name).toBe(s.kind);
  }
});

it('posicionamento: as 1025 espécies nascem em terreno/hora/luz controlados com RNG próprio', () => {
  for (const s of SPECIES) {
    const biome = s.spawn.biomes[0];
    const placement = placementOf(s);
    const night = s.spawn.time === 'night';
    const ground = placement === 'water' ? 40 : placement === 'air' ? 100 : 64;
    const mock = constantWorld(biome, ground, { water: placement === 'water' });
    const table = new SpawnTable([s], 'pokemon');
    const player = { id: 1, x: 8.5, z: 8.5 };
    const counts = collectWildCounts([], [player]);
    const plan = planPokemonSpawn({
      world: mock.world as unknown as SpawnWorld, get: mock.getBlock, table,
      players: [player], player, counts, caps: spawnCaps(2), difficulty: 2,
      night, rng: seededRng(9000 + s.no),
    });
    if (!plan) throw new Error(`sem plano para ${s.name} (${placement}, bioma ${biome})`);
    expect(plan.kind, s.name).toBe(s.kind);
    expect(plan.y, s.name).toBeGreaterThanOrEqual(s.spawn.minY);
    expect(plan.y, s.name).toBeLessThanOrEqual(s.spawn.maxY);
    const light = effectiveLight(mock.world.lightAt(Math.floor(plan.x), Math.floor(plan.y), Math.floor(plan.z)), night);
    expect(speciesCanSpawnAt(s, { biome, placement, y: plan.y, light, night }), s.name).toBe(true);
    const below = mock.getBlock(Math.floor(plan.x), Math.floor(plan.y) - 1, Math.floor(plan.z));
    if (placement === 'land') expect(isCollidable(below), s.name).toBe(true);
    if (placement === 'water') expect(isFluid(mock.getBlock(Math.floor(plan.x), Math.floor(plan.y), Math.floor(plan.z))), s.name).toBe('water');
    if (placement === 'air') expect(isCollidable(mock.getBlock(Math.floor(plan.x), Math.floor(plan.y), Math.floor(plan.z))), s.name).toBe(false);
    const dist = Math.hypot(plan.x - player.x, plan.z - player.z);
    expect(dist, s.name).toBeGreaterThanOrEqual(SPAWN_MIN_RADIUS - 2);
    expect(dist, s.name).toBeLessThanOrEqual(SPAWN_MAX_RADIUS + 2);
  }
});

it('Clássico: escolhas e probabilidades originais dos 15 mobs (dia, tundra, noite e Nether)', () => {
  const tryOne = (kind: number, setup: (mock: MockWorld, server: GameServer) => void, m: number) => {
    const mock = constantWorld(1, 64);
    const server = makeServer(mock, 'classic');
    setup(mock, server);
    addPlayer(server, 1, 8.5, 65, 8.5);
    // 24 sorteios de pickHabitat (12 colunas sem pico/mar) + ângulo, raio e escolha principal.
    server.rng = rngQueue([...Array(24).fill(0), 0, 0, m]);
    server.ents.trySpawn(79); // (79 + 1) % 80 === 0
    const mobs = [...server.ents.entities.values()];
    expect(mobs).toHaveLength(1);
    expect(mobs[0].kind).toBe(kind);
    return server;
  };

  const day = [[MOB.VUVU, 0.1], [MOB.BUVANA, 0.3], [MOB.PINPIM, 0.6], [MOB.FOFAO, 0.8], [MOB.CAPIVARA, 0.95], [MOB.PIRRE, 0.99]];
  for (const [kind, m] of day) tryOne(kind, () => {}, m);

  const tundra = constantWorld(3, 64);
  {
    const server = makeServer(tundra, 'classic');
    addPlayer(server, 1, 8.5, 65, 8.5);
    server.rng = rngQueue([...Array(24).fill(0), 0, 0, 0.1]);
    server.ents.trySpawn(79);
    expect([...server.ents.entities.values()].map(e => e.kind)).toEqual([MOB.GELURSO]);
  }
  {
    const server = makeServer(tundra, 'classic');
    addPlayer(server, 1, 8.5, 65, 8.5);
    server.rng = rngQueue([...Array(24).fill(0), 0, 0, 0.5]);
    server.ents.trySpawn(79);
    expect([...server.ents.entities.values()].map(e => e.kind)).toEqual([MOB.LUVAR]);
  }

  const night = [[MOB.ESQUALIDO, 0.1], [MOB.OSSARCO, 0.5], [MOB.TECENHO, 0.75], [MOB.SURRAO, 0.9]];
  for (const [kind, m] of night) {
    tryOne(kind, (mock, server) => {
      server.worldTime = 18000;
      (mock.world as unknown as { lightAt: () => { sky: number; blk: number } }).lightAt = () => ({ sky: 0, blk: 0 });
    }, m);
  }

  {
    const mock = constantWorld(1, 64);
    const server = makeServer(mock, 'classic');
    addPlayer(server, 1, NETHER_X + 8.5, 65, 8.5);
    server.rng = rngQueue([...Array(24).fill(0), 0, 0, 0.5]);
    server.ents.trySpawn(79);
    expect([...server.ents.entities.values()].map(e => e.kind)).toEqual([MOB.PORCAO]);
  }
});

it('Clássico: teto 24 corrigido; drops, orbes, mortos, kept e domesticados não ocupam vaga', () => {
  const mock = constantWorld(1, 64);
  const server = makeServer(mock, 'classic', { rng: seededRng(3) });
  addPlayer(server, 1, 8.5, 65, 8.5);
  for (let i = 0; i < 23; i++) server.ents.add(makeEntity(MOB.VUVU, 10 + (i % 6), 65, 10 + Math.floor(i / 6)));
  for (let i = 0; i < 10; i++) {
    const kept = makeEntity(MOB.VUVU, 12 + i * 0.2, 65, 12);
    kept.kept = true;
    server.ents.add(kept);
    const tamed = makeEntity(MOB.VUVU, 13 + i * 0.2, 65, 12);
    tamed.tameOwner = 'Ana';
    server.ents.add(tamed);
    server.ents.add(makeEntity(MOB.ITEM_DROP, 11 + i * 0.1, 65, 14));
    server.ents.add(makeEntity(MOB.XP_ORB, 11 + i * 0.1, 65, 15));
  }
  const dead = makeEntity(MOB.VUVU, 12, 65, 12);
  dead.dead = true;
  server.ents.add(dead);
  const wild = () => [...server.ents.entities.values()].filter(e => isWildMob(e) && e.kind === MOB.VUVU).length;

  server.rng = rngQueue([...Array(24).fill(0), 0, 0, 0.1]);
  server.ents.trySpawn(79);
  expect(wild()).toBe(24); // 23 selvagens + 1 (drops/kept/domesticados/mortos não contaram)

  server.rng = rngQueue([...Array(24).fill(0), 0, 0, 0.1]);
  server.ents.trySpawn(159);
  expect(wild()).toBe(24); // com 24 não nasce o 25º
});

it('Clássico: simulação longa só produz kinds 1..15 e nunca espécies novas', () => {
  const mock = constantWorld(1, 64);
  const server = makeServer(mock, 'classic', { rng: seededRng(11), time: 6000 });
  addPlayer(server, 1, 8.5, 65, 8.5);
  for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 80; t++) server.ents.trySpawn(t);
  const kinds = new Set([...server.ents.entities.values()].map(e => e.kind));
  expect(kinds.size).toBeGreaterThan(0);
  for (const k of kinds) {
    expect(k).toBeGreaterThanOrEqual(MOB.VUVU);
    expect(k).toBeLessThanOrEqual(MOB.CAPIVARA);
    expect(SPECIES_BY_KIND.get(k)?.legacy ?? [1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15].includes(k)).toBeTruthy();
  }
  expect([...kinds].some(k => k >= 1001)).toBe(false);
});

it('Pokémon: spawn natural usa tabela, só espécies concluídas/habilitadas e respeita tetos por grupo', () => {
  for (const [difficulty, expected] of [[1, SPAWN_CAPS[1]], [2, SPAWN_CAPS[2]]] as const) {
    const mock = constantWorld(1, 64);
    const server = makeServer(mock, 'pokemon', { difficulty, rng: seededRng(7 + difficulty) });
    addPlayer(server, 1, 8.5, 65, 8.5);
    for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 80; t++) {
      server.ents.trySpawn(t);
      if ((t + 1) % SPAWN_ATTEMPT_INTERVAL === 0) expectCaps(server, expected);
    }
    const mobs = [...server.ents.entities.values()];
    expect(mobs.length).toBeGreaterThan(0);
    for (const e of mobs) {
      const s = SPECIES_BY_KIND.get(e.kind);
      expect(s, `kind ${e.kind}`).toBeDefined();
      expect(s!.done).toBe(true);
      expect(s!.spawn.enabled).toBe(true);
      expect(e.kind).not.toBe(MOB.ESQUALIDO);
      expect(e.kind).not.toBe(MOB.OSSARCO);
      expect(e.kind).not.toBe(MOB.SURRAO);
    }
    if (difficulty === 2) {
      expect(mobs.some(e => e.kind >= 1001)).toBe(true);
      expect(mobs.some(e => SPECIES_BY_KIND.get(e.kind)?.legacy)).toBe(true);
    }
    if (difficulty === 1) {
      expect(wildCounts(server).perPlayer.get(1)!.rare).toBe(0);
    }
    expectCaps(server, expected);
  }
});

it('Pokémon: jogadores sobrepostos compartilham o mesmo teto local (não dobram a densidade)', () => {
  const mock = constantWorld(1, 64);
  const server = makeServer(mock, 'pokemon', { rng: seededRng(21) });
  addPlayer(server, 1, 8.5, 65, 8.5);
  addPlayer(server, 2, 9.5, 65, 9.5);
  for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 80; t++) {
    server.ents.trySpawn(t);
    if (server.ents.entities.size > 0 && t % 7 === 0) expectCaps(server, SPAWN_CAPS[2]);
  }
  const counts = wildCounts(server);
  const caps = SPAWN_CAPS[2];
  for (const c of counts.perPlayer.values()) {
    for (const g of SPAWN_GROUPS) expect(c[g]).toBeLessThanOrEqual(caps[g]);
  }
  const total = [...server.ents.entities.values()].filter(e => isWildMob(e)).length;
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThanOrEqual(caps.land + caps.water + caps.air + caps.rare);
});

it('Pokémon: teto global de 96 é respeitado por vários jogadores distantes', () => {
  const mock = constantWorld(1, 64);
  const server = makeServer(mock, 'pokemon', { rng: seededRng(99) });
  for (let i = 0; i < 6; i++) addPlayer(server, i + 1, i * 1000 + 8.5, 65, 8.5);
  for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 80; t++) {
    server.ents.trySpawn(t);
    if (t % SPAWN_ATTEMPT_INTERVAL === 0) expectCaps(server, SPAWN_CAPS[2]);
  }
  const counts = wildCounts(server);
  expect(counts.global).toBe(SPAWN_CAPS[2].global);
  for (const c of counts.perPlayer.values()) {
    for (const g of SPAWN_GROUPS) expect(c[g]).toBeLessThanOrEqual(SPAWN_CAPS[2][g]);
  }
});

it('Pokémon: drops, orbes, mortos, kept e domesticados não contam nem bloqueiam o spawn', () => {
  const landSpecies = SPECIES.find(s => s.spawn.enabled && s.spawn.group === 'land')!;
  const wildEntity = { kind: landSpecies.kind, x: 5, z: 5, def: MOBS[landSpecies.kind] };
  const entities = [
    wildEntity,
    { kind: MOB.ITEM_DROP, x: 1, z: 1 },
    { kind: MOB.XP_ORB, x: 1, z: 1 },
    { kind: MOB.ARROW, x: 1, z: 1 },
    { ...wildEntity, kept: true },
    { ...wildEntity, tameOwner: 'Ana' },
    { ...wildEntity, dead: true },
  ];
  const counts = collectWildCounts(entities, [{ id: 1, x: 0, z: 0 }]);
  expect(counts.global).toBe(1);
  expect(counts.perPlayer.get(1)).toEqual({ ...emptyGroupCounts(), land: 1 });
  expect(isWildMob({ def: MOBS[landSpecies.kind], dead: false })).toBe(true);
  expect(isWildMob({ def: MOBS[landSpecies.kind], kept: true })).toBe(false);
  expect(isWildMob({ def: MOBS[landSpecies.kind], tameOwner: 'Ana' })).toBe(false);
  expect(isWildMob({})).toBe(false);

  expect(withinSpawnCaps(counts, [{ id: 1, x: 0, z: 0 }], 2, 2, 'land', spawnCaps(2))).toBe(true);
  const almostFull = collectWildCounts(Array.from({ length: 16 }, (_, i) => ({
    kind: landSpecies.kind, x: i % 4, z: Math.floor(i / 4), def: MOBS[landSpecies.kind],
  })), [{ id: 1, x: 0, z: 0 }]);
  expect(withinSpawnCaps(almostFull, [{ id: 1, x: 0, z: 0 }], 2, 2, 'land', spawnCaps(2))).toBe(false);
  expect(withinSpawnCaps(almostFull, [{ id: 1, x: 0, z: 0 }], 2, 2, 'air', spawnCaps(2))).toBe(true);

  const mock = constantWorld(1, 64);
  const server = makeServer(mock, 'pokemon', { rng: seededRng(31) });
  addPlayer(server, 1, 8.5, 65, 8.5);
  for (let i = 0; i < 16; i++) server.ents.add(makeEntity(landSpecies.kind, 9 + (i % 4), 65, 9 + Math.floor(i / 4)));
  for (let i = 0; i < 20; i++) {
    const e = makeEntity(MOB.VUVU, 10 + i * 0.1, 65, 10);
    if (i % 2) e.kept = true; else e.tameOwner = 'Ana';
    server.ents.add(e);
    server.ents.add(makeEntity(MOB.ITEM_DROP, 10 + i * 0.1, 65, 11));
    server.ents.add(makeEntity(MOB.XP_ORB, 10 + i * 0.1, 65, 12));
  }
  const before = server.ents.entities.size;
  for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 40; t++) server.ents.trySpawn(t);
  expectCaps(server, SPAWN_CAPS[2]);
  expect(wildCounts(server).perPlayer.get(1)!.land).toBeLessThanOrEqual(SPAWN_CAPS[2].land);
  // Sem contar drops/kept/domesticados, as vagas de ar/raras continuam disponíveis.
  expect(server.ents.entities.size).toBeGreaterThan(before);
});

it('dimensão e dificuldade: Nether Pokémon não spawna; Pacífico não spawna; pesos e tetos seguem a tabela', () => {
  const mock = constantWorld(1, 64);
  const nether = makeServer(mock, 'pokemon', { rng: seededRng(4) });
  addPlayer(nether, 1, NETHER_X + 8.5, 65, 8.5);
  for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 20; t++) nether.ents.trySpawn(t);
  expect(nether.ents.entities.size).toBe(0);

  const peaceful = makeServer(mock, 'pokemon', { difficulty: 0, rng: seededRng(5) });
  addPlayer(peaceful, 1, 8.5, 65, 8.5);
  for (let t = 1; t <= SPAWN_ATTEMPT_INTERVAL * 20; t++) peaceful.ents.trySpawn(t);
  expect(peaceful.ents.entities.size).toBe(0);

  expect(spawnCaps(0)).toEqual({ land: 0, water: 0, air: 0, rare: 0, global: 0 });
  expect(spawnCaps(1)).toEqual({ land: 8, water: 3, air: 2, rare: 0, global: 48 });
  expect(spawnCaps(2)).toEqual({ land: 16, water: 6, air: 4, rare: 1, global: 96 });
  expect(spawnCaps(3)).toEqual({ land: 20, water: 8, air: 5, rare: 2, global: 120 });

  const hostile = SPECIES.find(s => s.spawn.enabled && s.category === 'hostile')!;
  const table = new SpawnTable([hostile], 'pokemon');
  const query = { biome: hostile.spawn.biomes[0], placement: placementOf(hostile), night: hostile.spawn.time === 'night', difficulty: 2 as const };
  const total = table.totalWeight({ ...query, difficulty: 2 });
  expect(total).toBe(hostile.spawn.weight);
  expect(table.totalWeight({ ...query, difficulty: 1 })).toBeCloseTo(total * HOSTILE_WEIGHT_MULTIPLIER[1]);
  expect(table.totalWeight({ ...query, difficulty: 3 })).toBeCloseTo(total * HOSTILE_WEIGHT_MULTIPLIER[3]);
  expect(table.totalWeight({ ...query, difficulty: 0 })).toBe(0);
});

it('densidade mínima dos legados: peso deles é >= 5% em todo bioma/ambiente/hora com espécies', () => {
  let minShare = 1;
  for (const isNight of [false, true]) {
    for (const placement of ['land', 'water', 'air'] as const) {
      for (let biome = 0; biome < 8; biome++) {
        const entries = POKEMON_SPAWN_TABLE.entries({ biome, placement, night: isNight });
        if (!entries.length) continue;
        const total = entries.reduce((n, e) => n + e.weight, 0);
        const legacy = entries.filter(e => e.species.legacy).reduce((n, e) => n + e.weight, 0);
        const share = legacy / total;
        expect(share, `bioma ${biome} ${placement} ${isNight ? 'noite' : 'dia'}`).toBeGreaterThanOrEqual(0.05);
        minShare = Math.min(minShare, share);
      }
    }
  }
  expect(minShare).toBeGreaterThanOrEqual(0.05);
  expect(SPECIES.filter(s => s.legacy).every(s => s.spawn.enabled && s.spawn.weight > 0)).toBe(true);
});

it('simulação multiusuário: distribuição, tetos, entidades e tick p95/p99 dentro do orçamento', () => {
  const mock = centeredWorld();
  const server = makeServer(mock, 'pokemon', { rng: seededRng(2026), time: 6000, difficulty: 2 });
  addPlayer(server, 1, 1024.5, 66, 1024.5);    // floresta (bioma 1)
  addPlayer(server, 2, -1024.5, 64, 1024.5);   // oceano (bioma 6)
  addPlayer(server, 3, 1024.5, 122, -1024.5);  // montanha (bioma 4)
  addPlayer(server, 4, -1024.5, 66, -1024.5);  // deserto (bioma 2)
  const caps = spawnCaps(2);
  const times: number[] = [];
  for (let t = 1; t <= 1800; t++) {
    server.tick = t;
    const start = performance.now();
    server.ents.tick(t);
    server.ents.trySpawn(t);
    times.push(performance.now() - start);
    if (t % 80 === 0) expectCaps(server, caps);
  }
  expectCaps(server, caps);
  const mobs = [...server.ents.entities.values()].filter(e => isWildMob(e));
  expect(mobs.length).toBeGreaterThan(10);
  expect(mobs.length).toBeLessThanOrEqual(caps.global);
  const groups: Record<string, number> = {};
  const rarities: Record<string, number> = {};
  const kinds = new Set<number>();
  let legacy = 0;
  for (const e of mobs) {
    const s = SPECIES_BY_KIND.get(e.kind);
    expect(s, `kind ${e.kind}`).toBeDefined();
    expect(s!.done).toBe(true);
    expect(s!.spawn.enabled).toBe(true);
    expect(e.kind).not.toBe(9); expect(e.kind).not.toBe(10); expect(e.kind).not.toBe(11);
    const g = s!.spawn.group;
    groups[g] = (groups[g] ?? 0) + 1;
    rarities[s!.rarity] = (rarities[s!.rarity] ?? 0) + 1;
    kinds.add(e.kind);
    if (s!.legacy) legacy++;
  }
  expect(groups.land ?? 0).toBeGreaterThan(0);
  expect(groups.water ?? 0).toBeGreaterThan(0);
  expect(groups.air ?? 0).toBeGreaterThan(0);
  expect(legacy).toBeGreaterThan(0);
  expect(kinds.size).toBeGreaterThan(10);
  const sorted = [...times].sort((a, b) => a - b);
  const pct = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
  expect(pct(0.5)).toBeLessThan(10);
  expect(pct(0.95)).toBeLessThan(25);
  expect(pct(0.99)).toBeLessThan(50);
});
