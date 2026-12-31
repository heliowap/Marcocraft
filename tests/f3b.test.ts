import { afterEach, expect, it, vi } from 'vitest';
import {
  B, CHUNK_X, CHUNK_Z, ITEM, MOB, MOBS, SEA_LEVEL, SPECIES, SPECIES_BY_KIND,
  BATTLE_SPECIES, battleStats, buildSpeciesDef, BATTLE,
  ballFor, ballItemId, capturable, capturedKind, deriveSpeciesDrops, itemDef,
  isNewKind, mkStack, emptyStack, nextForm, isMobEligible, type WorldTheme,
} from '@marcocraft/shared';
import { EntityManager, entityRecord, isTerritorialDef, makeEntity, restoreEntity } from '../packages/server/src/entities';
import { HOME_DROP, HOME_RANGE, roomy, swimmable, swimmableVolume } from '../packages/server/src/habitat';
import { POKEMON_SPAWN_TABLE, placementOf } from '../packages/server/src/spawn';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

afterEach(() => { vi.restoreAllMocks(); });

const NEW_SPECIES = SPECIES.filter(s => !s.legacy);
const NEW_DEFS = NEW_SPECIES.map(s => ({ s, def: MOBS[s.kind] }));
const kindOf = (no: number): number => SPECIES.find(s => s.no === no)!.kind;

/** Mundo em coluna: `height(x,z)` é o último bloco sólido; abaixo do mar vira água. */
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
  (server as unknown as { useItem(p: ServerPlayer, x: number, y: number, z: number, face: number): void }).useItem(p, x, y, z, face);

function arena(ground = 70) {
  const w = place(() => ground);
  const p = addPlayer(w.server, 1, .5, ground + 1, .5);
  return { ...w, p };
}

it('1013 novas: flags/categoria/dimensões derivadas do catálogo, lendária e mítica separadas', () => {
  let legendary = 0, mythical = 0, aquaticFlying = 0;
  for (const s of NEW_SPECIES) {
    const d = MOBS[s.kind], name = s.name;
    expect(d, name).toBeDefined();
    expect(d.category, name).toBe(s.category);
    expect(d.width, name).toBe(s.size[0]);
    expect(d.height, name).toBe(s.size[1]);
    expect(d.speciesNo, name).toBe(s.no);
    expect(d.legendary, name).toBe(s.flags.legendary === true);
    expect(d.mythical, name).toBe(s.flags.mythical === true);
    if (s.rarity === 'legendary') { expect([d.legendary, d.mythical], name).toEqual([true, false]); legendary++; }
    else if (s.rarity === 'mythical') { expect([d.legendary, d.mythical], name).toEqual([false, true]); mythical++; }
    else expect([d.legendary, d.mythical], name).toEqual([false, false]);
    const aquatic = s.flags.aquatic === true || s.category === 'aquatic' || (s.types.includes('Water') && s.flags.flying === true);
    expect(d.aquatic, name).toBe(aquatic);
    expect(d.flying, name).toBe(s.flags.flying === true);
    expect(d.aquatic && d.flying, `${name} combo`).toBe(s.types.includes('Water') && s.flags.flying === true);
    if (d.aquatic && d.flying) aquaticFlying++;
    expect(d.provokedOnly, name).toBe(s.flags.provokedOnly === true || s.category === 'neutral');
    expect(d.climbs, name).toBe(s.flags.climbs === true);
    expect(d.explodes, name).toBe(s.flags.explodes === true);
    expect(d.explodesRadius, name).toBe(s.flags.explodesRadius);
    expect(d.nightSpawn, name).toBe(s.flags.nightSpawn);
    expect(d.burnsInSun, name).toBe(s.flags.burnsInSun === true);
    expect(d.shootsArrows, name).toBe(s.flags.shootsArrows === true);
    expect(d.burnsInSun && s.category === 'hostile', name).toBe(s.category === 'hostile' && s.flags.burnsInSun === true);
  }
  expect(legendary).toBe(69);
  expect(mythical).toBe(23);
  expect(aquaticFlying).toBe(8);
  expect(NEW_SPECIES.find(s => s.name === 'Gyarados')!.kind).toBe(kindOf(130));
  const gyarados = MOBS[kindOf(130)];
  expect([gyarados.aquatic, gyarados.flying, gyarados.legendary]).toEqual([true, true, false]);
  const mew = MOBS[kindOf(151)];
  expect([mew.legendary, mew.mythical]).toEqual([false, true]);
  expect(isTerritorialDef(mew)).toBe(true);
  expect(isTerritorialDef(gyarados)).toBe(false);
});

it('buildSpeciesDef honra overrides do lote: drops, stats e flags específicas', () => {
  const base = SPECIES.find(s => s.no === 16)!; // Pidgey
  const customDrops = [{ item: ITEM.OURO, min: 1, max: 2, chance: 1 }];
  const def = buildSpeciesDef({
    ...base,
    flags: {
      ...base.flags, shootsArrows: true, canShear: true, shearDrops: [ITEM.FIBRA], foodItem: ITEM.SEMENTES,
      tameItem: ITEM.OSSO, rally: { across: 9, up: 4, alarm: true }, climbs: true, explodes: true,
      explodesRadius: 4, aquatic: true, flying: true, legendary: false, mythical: true, nightSpawn: true,
      babyScale: 0.4,
    },
    drops: customDrops,
    statsOverride: { health: 99, speed: 1.5, damage: 7, xpDrop: 42 },
    mount: { seat: 1.2, back: 0.5 },
  });
  expect(def.drops).toEqual(customDrops);
  expect(def.drops).not.toBe(customDrops);
  expect([def.health, def.speed, def.damage, def.xpDrop]).toEqual([99, 1.5, 7, 42]);
  expect(def).toMatchObject({
    shootsArrows: true, canShear: true, shearDrops: [ITEM.FIBRA], foodItem: ITEM.SEMENTES, tameItem: ITEM.OSSO,
    rally: { across: 9, up: 4, alarm: true }, climbs: true, explodes: true, explodesRadius: 4,
    aquatic: true, flying: true, legendary: false, mythical: true, nightSpawn: true, babyScale: 0.4,
    mount: { seat: 1.2, back: 0.5 },
  });
  // `drops: []` explícito também substitui a derivação (sem cair no padrão).
  const empty = buildSpeciesDef({ ...base, drops: [] });
  expect(empty.drops).toEqual([]);
  // `mount` do lote tem prioridade sobre a regra automática.
  const old = buildSpeciesDef({ ...base, mount: { seat: 1.3 } });
  expect(old.mount).toEqual({ seat: 1.3 });
});

it('12 legados + 3 mobs originais preservam exatamente stats/drops/XP/flags/montarias', () => {
  const expected: Record<number, [string, number, number, number, number]> = {
    [MOB.VUVU]: ['Vuvu', 10, 0.9, 0, 3],
    [MOB.BUVANA]: ['Buvana', 12, 0.85, 0, 4],
    [MOB.PINPIM]: ['Pinpim', 4, 1.1, 0, 2],
    [MOB.FOFAO]: ['Fofão', 10, 0.95, 0, 3],
    [MOB.LAMBARI]: ['Lambari', 3, 1.2, 0, 1],
    [MOB.PIRRE]: ['Pirrê', 3, 2.0, 0, 1],
    [MOB.LUVAR]: ['Luvar', 16, 1.5, 4, 3],
    [MOB.GELURSO]: ['Gelurso', 30, 1.1, 6, 6],
    [MOB.ESQUALIDO]: ['Esquálido', 20, 1.05, 3, 5],
    [MOB.OSSARCO]: ['Ossarco', 16, 1.15, 3, 5],
    [MOB.SURRAO]: ['Surrão', 16, 1.2, 0, 5],
    [MOB.TECENHO]: ['Tecenho', 14, 1.4, 2, 4],
    [MOB.PORCAO]: ['Porção', 16, 1.2, 5, 5],
    [MOB.BRASILHA]: ['Brasilha', 14, 0.9, 4, 8],
    [MOB.CAPIVARA]: ['Capivara', 12, 0.8, 0, 3],
  };
  for (const [kind, [name, health, speed, damage, xp]] of Object.entries(expected)) {
    const def = MOBS[Number(kind)];
    expect(def, name).toBeDefined();
    expect([def.name, def.health, def.speed, def.damage, def.xpDrop], name).toEqual([name, health, speed, damage, xp]);
  }
  expect(MOBS[MOB.VUVU].drops).toEqual([{ item: 1400, min: 1, max: 2, chance: 1 }]);
  expect(MOBS[MOB.BUVANA].drops).toEqual([{ item: 1400, min: 1, max: 3, chance: 1 }, { item: ITEM.COURO, min: 0, max: 2, chance: 0.8 }]);
  expect(MOBS[MOB.PINPIM].drops).toEqual([{ item: ITEM.PLUMA, min: 0, max: 2, chance: 1 }, { item: 1405, min: 0, max: 1, chance: 0.4 }]);
  expect(MOBS[MOB.LAMBARI].drops).toEqual([{ item: 1407, min: 1, max: 1, chance: 1 }, { item: ITEM.ESCAMA, min: 0, max: 1, chance: 0.3 }]);
  expect(MOBS[MOB.PIRRE].drops).toEqual([{ item: ITEM.PENA, min: 0, max: 2, chance: 1 }]);
  expect(MOBS[MOB.PIRRE].mount).toEqual({ seat: 1.1, back: 0.29 });
  expect(MOBS[MOB.BRASILHA].mount).toEqual({ seat: 1.1 });
  expect([MOBS[MOB.LAMBARI].legendary, MOBS[MOB.BRASILHA].legendary]).toEqual([true, true]);
  expect(MOBS[MOB.BRASILHA].shootsArrows).toBe(true);
  expect(MOBS[MOB.TECENHO].climbs).toBe(true);
  expect(MOBS[MOB.SURRAO].explodes).toBe(true);
  for (const kind of [MOB.ESQUALIDO, MOB.OSSARCO, MOB.SURRAO, MOB.TECENHO]) expect(isNewKind(kind)).toBe(false);
  expect(MOBS[MOB.VUVU].health).not.toBe(Math.max(4, Math.round(SPECIES_BY_KIND.get(MOB.VUVU)!.stats.hp / 4)));
});

it('drops das 1013: materiais por tipo com chance baixa, comida só fruta rara, nunca carne/ovo/leite/peixe', () => {
  const legacyFood = new Set([1400, 1405, 1406, 1407, 1408]);
  let withDrops = 0, fruitSpecies = 0, crystalSpecies = 0;
  for (const { s, def } of NEW_DEFS) {
    expect(def.drops, s.name).toEqual(deriveSpeciesDrops(s));
    if (def.drops.length) withDrops++;
    const items = new Set<number>();
    let expectedItems = 0;
    for (const d of def.drops) {
      expect(itemDef(d.item), `${s.name} item ${d.item}`).toBeDefined();
      expect(legacyFood.has(d.item), `${s.name} não pode soltar comida legada`).toBe(false);
      expect(d.min, s.name).toBeGreaterThanOrEqual(0);
      expect(d.max, s.name).toBeLessThanOrEqual(1);
      expect(d.max, s.name).toBeGreaterThanOrEqual(d.min);
      expect(d.chance, s.name).toBeGreaterThan(0);
      expect(d.chance, s.name).toBeLessThanOrEqual(0.6);
      expect(items.has(d.item), `${s.name} item duplicado`).toBe(false);
      items.add(d.item);
      expectedItems += d.chance * ((d.min + d.max) / 2);
    }
    expect(expectedItems, `${s.name} economia`).toBeLessThan(0.6);
    const rare = s.rarity === 'legendary' || s.rarity === 'mythical';
    expect(items.has(ITEM.CRISTALITA), s.name).toBe(rare);
    if (rare) crystalSpecies++;
    const fruit = def.drops.find(d => d.item === 1404);
    if (s.types.includes('Grass') && (s.archetype === 'passive' || s.archetype === 'ambient')) {
      expect(fruit, s.name).toBeDefined();
      expect(fruit!.chance, s.name).toBeLessThanOrEqual(0.25);
      fruitSpecies++;
    } else expect(fruit, s.name).toBeUndefined();
  }
  expect(withDrops).toBe(NEW_SPECIES.length);
  expect(fruitSpecies).toBeGreaterThan(0);
  expect(crystalSpecies).toBe(92);
  // Exemplos fixos da tabela por tipo (documentados em docs/balanceamento.md).
  expect(MOBS[kindOf(130)].drops).toEqual([
    { item: ITEM.ESCAMA, min: 0, max: 1, chance: 0.12 },
    { item: ITEM.PLUMA, min: 0, max: 1, chance: 0.08 },
  ]);
  expect(MOBS[kindOf(100)].drops).toEqual([{ item: ITEM.PO_TROVAO, min: 0, max: 1, chance: 0.1 }]);
  expect(MOBS[kindOf(151)].drops).toEqual([
    { item: ITEM.TINTA_SOL, min: 0, max: 1, chance: 0.28 },
    { item: ITEM.CRISTALITA, min: 0, max: 1, chance: 0.3 },
  ]);
});

it('faixas observáveis de stats físicas/XP e de duelo das 1013 são estáveis', () => {
  const rangeOf = (select: (x: typeof NEW_DEFS[number]) => boolean, get: (d: typeof NEW_DEFS[number]['def']) => number) => {
    const vals = NEW_DEFS.filter(select).map(x => get(x.def));
    return [Math.min(...vals), Math.max(...vals)];
  };
  expect(rangeOf(() => true, d => d.health)).toEqual([4, 64]);
  expect(rangeOf(() => true, d => d.speed)).toEqual([0.58, 1.66]);
  expect(rangeOf(x => x.s.category === 'hostile', d => d.damage)).toEqual([4, 9]);
  expect(rangeOf(x => x.s.category === 'neutral', d => d.damage)).toEqual([1, 7]);
  expect(rangeOf(() => true, d => d.xpDrop)).toEqual([2, 11]);
  expect(MOBS[SPECIES.find(s => s.name === 'Diglett')!.kind].health).toBe(4);
  expect(MOBS[SPECIES.find(s => s.name === 'Blissey')!.kind].health).toBe(64);
  expect(MOBS[SPECIES.find(s => s.name === 'Shuckle')!.kind].speed).toBe(0.58);
  expect(MOBS[SPECIES.find(s => s.name === 'Regieleki')!.kind].speed).toBe(1.66);
  expect(MOBS[SPECIES.find(s => s.name === 'Kartana')!.kind].damage).toBe(9);
  expect(MOBS[SPECIES.find(s => s.name === 'Arceus')!.kind].xpDrop).toBe(11);
  expect(MOBS[SPECIES.find(s => s.name === 'Metapod')!.kind].xpDrop).toBe(2);

  for (const s of NEW_SPECIES) {
    const b = battleStats(s.kind)!;
    expect(b, s.name).toBeDefined();
    expect(b.hp).toBeGreaterThanOrEqual(22); expect(b.hp).toBeLessThanOrEqual(64);
    expect(b.attack).toBeGreaterThanOrEqual(4); expect(b.attack).toBeLessThanOrEqual(20);
    expect(b.defense).toBeGreaterThanOrEqual(2); expect(b.defense).toBeLessThanOrEqual(16);
    expect(['electric', 'grass', 'fire', 'water', 'bug', 'normal']).toContain(b.type);
    expect(nextForm(s.kind), s.name).toBeUndefined();
  }
  for (const [kind, stats] of Object.entries(BATTLE_SPECIES)) {
    expect(battleStats(Number(kind))).toBe(stats);
  }
  expect(battleStats(kindOf(144))!.type).toBe('water');   // Articuno (Ice/Flying) -> Água
  expect(battleStats(kindOf(145))!.type).toBe('electric'); // Zapdos (Electric/Flying)
  expect(battleStats(kindOf(143))!.type).toBe('normal');   // Snorlax (Normal)
  expect(battleStats(kindOf(130))!.type).toBe('water');    // Gyarados (Water/Flying)
  expect(nextForm(MOB.PINPIM)).toBe(MOB.PORCAO);
  expect(nextForm(MOB.PORCAO)).toBe(MOB.PIRRE);
  expect(nextForm(MOB.BUVANA)).toBe(MOB.CAPIVARA);
  expect(nextForm(MOB.FOFAO)).toBe(MOB.GELURSO);
  expect(nextForm(MOB.PIRRE)).toBeUndefined();
  expect(nextForm(MOB.BRASILHA)).toBeUndefined();
});

it('lendária e mítica novas: Esfera Mestra, captura, soltura com esfera devolvida, home e duelo', () => {
  for (const [no, landmark] of [[150, 'legendary'], [151, 'mythical']] as const) {
    const kind = kindOf(no);
    const def = MOBS[kind];
    const { server, p } = arena();
    const told = vi.spyOn(server, 'notify');
    const ball = ballItemId(kind);
    expect(ballFor(kind)).toBe(ITEM.ESFERA_MESTRA);
    expect(capturable(kind)).toBe(true);
    expect(capturedKind(ball)).toBe(kind);
    expect(def.legendary).toBe(landmark === 'legendary');
    expect(def.mythical).toBe(landmark === 'mythical');

    const wild = makeEntity(kind, .5, 71, 3.5);
    server.ents.add(wild);
    expect(wild.home).toEqual([.5, 71, 3.5]);
    p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
    server.interactEntity(p, wild.id);
    expect(told.mock.lastCall![1]).toContain('Esfera Mestra');
    expect(server.ents.byId(wild.id)).toBe(wild);
    p.inventory[27] = mkStack(ITEM.ESFERA_MESTRA, 1);
    server.interactEntity(p, wild.id);
    expect(server.ents.byId(wild.id)).toBeUndefined();
    expect(p.inventory[27]).toEqual(mkStack(ball, 1));

    // Solta no topo do bloco: volta a Esfera Mestra vazia e a criatura kept mantém home.
    useItem(server, p, 1, 70, 1);
    expect(p.inventory[27]).toEqual(mkStack(ITEM.ESFERA_MESTRA, 1));
    const free = [...server.ents.entities.values()].find(e => e.kind === kind)!;
    expect(free.kept).toBe(true);
    expect(free.home).toEqual([1.5, 71, 1.5]);
    const saved = restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, server.tick))), 0)!;
    expect(saved).toMatchObject({ kind, kept: true, home: free.home });

    // Duelo: a criatura selvagem pode ser desafiada com a esfera ocupada; não evolui.
    const enemy = makeEntity(kindOf(133), .5, 71, 3.5); // Eevee novo, selvagem comum
    server.ents.add(enemy);
    p.inventory[27] = mkStack(ball, 1);
    expect(server.startBattle(p, enemy, kind)).toBe(true);
    let guard = 0;
    while (p.duel && guard++ < 60) server.handleBattleAction(p, BATTLE.ATTACK);
    expect(p.duel).toBeUndefined();
    expect(p.inventory[27]).toEqual(mkStack(ball, 1));
    expect(enemy.kind).toBe(kindOf(133));
  }
});

it('comum nova: captura, solta kept que persiste e devolve a esfera, drops ao morrer sem evoluir', () => {
  const kind = kindOf(16); // Pidgey
  const ball = ballItemId(kind);
  const { server, p } = arena();
  const wild = makeEntity(kind, .5, 71, 3.5);
  server.ents.add(wild);
  p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
  server.interactEntity(p, wild.id);
  expect(p.inventory[27]).toEqual(mkStack(ball, 1));
  useItem(server, p, 1, 70, 1);
  expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA, 1));
  const free = [...server.ents.entities.values()].find(e => e.kind === kind)!;
  expect(free.kept).toBe(true);
  expect(free.home).toBeUndefined();
  // Longe do jogador, kept não some e o despawn de selvagens continua valendo.
  const stray = makeEntity(kindOf(17), 5000, 71, 5000);
  server.ents.add(stray);
  Object.assign(p, { x: 9000, y: 71, z: 9000 }); Object.assign(p.body, { x: 9000, y: 71, z: 9000 });
  server.ents.tick(1);
  server.ents.trySpawn(1); // (1 + id 1) % 80 != 0: só roda o despawn
  expect(server.ents.byId(free.id)).toBe(free);
  expect(free.dead).toBe(false);
  expect(server.ents.byId(stray.id)).toBeUndefined();
  const restored = restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, server.tick))), 0)!;
  expect(restored).toMatchObject({ kind, kept: true });

  // Morrer derruba os drops derivados e orbes de XP; Math.random roteirizado: chance passa e quantidade = 1.
  let call = 0;
  vi.spyOn(Math, 'random').mockImplementation(() => ((call++ % 2 === 0) ? 0 : 0.99));
  server.ents.damage(free, 1000, -1);
  expect(free.dead).toBe(true);
  const drops = [...server.ents.entities.values()].filter(e => e.kind === MOB.ITEM_DROP);
  expect(drops.map(e => [e.itemId, e.itemCount]).sort()).toEqual(
    MOBS[kind].drops.map(d => [d.item, 1]).sort(),
  );
  const orbs = [...server.ents.entities.values()].filter(e => e.kind === MOB.XP_ORB);
  expect(orbs.reduce((n, e) => n + (e.xpValue ?? 0), 0)).toBe(MOBS[kind].xpDrop);
});

it('soltura de aquática nova valida o volume de água inteiro (largura/altura) e aceita tanque fundo', () => {
  const pool = (half: number) => (x: number, y: number, z: number): number => {
    if (y <= 50) return B.STONE;
    if (x >= 10 - half && x <= 10 + half && z >= 10 - half && z <= 10 + half && y <= 62) return B.WATER_0;
    return y <= 62 ? B.STONE : B.AIR;
  };
  const kind = kindOf(131); // Lapras 1.14 x 1.86 (não cabe em 1 bloco)
  for (const half of [0, 2]) {
    const w = place(() => 70, { getBlock: pool(half) });
    const p = addPlayer(w.server, 1, 10.5, 53, 10.5);
    const ball = mkStack(ballItemId(kind), 1);
    p.inventory[27] = ball;
    useItem(w.server, p, 10, 50, 10);
    if (half === 0) {
      expect(p.inventory[27]).toEqual(ball);
      expect(w.server.ents.entities.size).toBe(0);
    } else {
      expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA, 1));
      const free = [...w.server.ents.entities.values()].find(e => e.kind === kind)!;
      expect(free.kept).toBe(true);
      expect(free.def!.aquatic).toBe(true);
      expect(free.y).toBeGreaterThan(50);
      expect(free.y + free.height).toBeLessThanOrEqual(63.01);
    }
  }
});

it('volume/colisão: swimmableVolume e roomy conferem corpo inteiro (largura e altura), não só centro', () => {
  const pond = (x: number, y: number, z: number) =>
    x >= 0 && x <= 2 && z >= 0 && z <= 2 && y >= 55 && y <= 63 ? B.WATER_0 : B.AIR;
  // Coluna central molhada, canto seco: `swimmable` (centro) diz sim, `swimmableVolume` diz não.
  const cornerDry = (x: number, y: number, z: number) =>
    x === 2 && z === 2 ? B.AIR : pond(x, y, z);
  expect(swimmable(cornerDry, 1.5, 56, 1.5, 1)).toBe(true);
  expect(swimmableVolume(cornerDry, 1.5, 56, 1.5, 2, 1)).toBe(false);
  expect(swimmableVolume(pond, 1.5, 56, 1.5, 2, 1)).toBe(true);
  expect(swimmableVolume(pond, 1.5, 56, 1.5, 3.5, 1)).toBe(false);

  // roomy: bloco no centro da largura ou no topo do corpo impede, mesmo com cantos livres.
  const open = (x: number, y: number, z: number) =>
    (x === 0 && y === 61 && z === 0) || (x === 0 && y === 62 && z === 0) ? B.STONE : y <= 60 ? B.STONE : B.AIR;
  expect(roomy(open, .5, 61, .5, { width: 1.8, height: 1.2 })).toBe(false);
  const heightBlock = (x: number, y: number, z: number) =>
    (x === 0 && y === 62 && z === 0) ? B.STONE : y <= 60 ? B.STONE : B.AIR;
  expect(roomy(heightBlock, .5, 61, .5, { width: 0.9, height: 1.8 })).toBe(false);
  expect(roomy(() => B.AIR, .5, 61, .5, { width: 1.8, height: 1.8 })).toBe(true);
  expect(roomy(() => B.AIR, .5, 61, .5, { width: 0, height: 1 })).toBe(false);
});

it('aquáticas novas nadam em 3D dentro da água, corpo inteiro submerso, sem secar', () => {
  const lakeHeight = (x: number, z: number) => Math.abs(x - 40) < 12 && Math.abs(z - 40) < 12 ? 50 : 66;
  for (const no of [131, 321]) { // Lapras (1.14 x 1.86) e Wailord (1.08 x 1.74)
    const kind = kindOf(no);
    const { server } = place(lakeHeight);
    addPlayer(server, 1, 40.5, 71, 40.5, 1);
    const def = MOBS[kind];
    const e = makeEntity(kind, 40.5, 55, 40.5);
    server.ents.add(e);
    let low = e.y, high = e.y, path = 0;
    for (let t = 1; t <= 500; t++) {
      const { x, z } = e;
      server.ents.tick(t);
      path += Math.hypot(e.x - x, e.z - z);
      low = Math.min(low, e.y); high = Math.max(high, e.y);
      expect(Number.isFinite(e.x + e.y + e.z), `kind ${no}`).toBe(true);
      expect(e.y, `kind ${no} fundo`).toBeGreaterThanOrEqual(50);
      expect(e.y + def.height, `kind ${no} superfície`).toBeLessThanOrEqual(SEA_LEVEL + 1.02);
      expect(e.body.flying, `kind ${no} livre`).toBe(true);
      expect(Math.floor(e.x), `kind ${no} x na água`).toBeGreaterThanOrEqual(29);
      expect(Math.floor(e.x), `kind ${no} x na água`).toBeLessThanOrEqual(51);
    }
    expect(path, `kind ${no} path`).toBeGreaterThan(3);
    expect(high - low, `kind ${no} 3D`).toBeGreaterThan(0.3);
    expect(e.health).toBe(def.health);
    expect(e.dead).toBe(false);
  }
});

it('voador+aquático (Gyarados) nada na água e paira fora dela; novos voadores pairam', () => {
  const lakeHeight = (x: number, z: number) => Math.abs(x - 40) < 12 && Math.abs(z - 40) < 12 ? 50 : 66;
  const gyarados = kindOf(130);
  // Na água: mesmo comportamento de natação, sem dano de "seco".
  {
    const { server } = place(lakeHeight);
    addPlayer(server, 1, 40.5, 71, 40.5, 1);
    const e = makeEntity(gyarados, 40.5, 55, 40.5);
    server.ents.add(e);
    let path = 0;
    for (let t = 1; t <= 300; t++) {
      const { x, z } = e;
      server.ents.tick(t);
      path += Math.hypot(e.x - x, e.z - z);
      expect(e.y + MOBS[gyarados].height).toBeLessThanOrEqual(SEA_LEVEL + 1.02);
    }
    expect(path).toBeGreaterThan(3);
    expect(e.health).toBe(MOBS[gyarados].health);
    expect(e.body.flying).toBe(true);
  }
  // Fora da água: paira e não seca, mesmo sem ser kept.
  {
    const { server } = place(() => 70);
    addPlayer(server, 1, 40.5, 71, 40.5, 1);
    const e = makeEntity(gyarados, 40.5, 72, 40.5);
    e.wanderAt = Infinity;
    server.ents.add(e);
    let path = 0;
    for (let t = 1; t <= 300; t++) {
      const { x, z } = e;
      server.ents.tick(t);
      path += Math.hypot(e.x - x, e.z - z);
      expect(e.y).toBeGreaterThan(70.5);
      expect(e.y).toBeLessThan(76);
    }
    expect(path).toBeGreaterThan(0.5);
    expect(e.health).toBe(MOBS[gyarados].health);
    expect(e.dead).toBe(false);
    expect(e.body.flying).toBe(true);
  }
  // Pidgey e Dragonite novos: pairam sobre o campo e nunca caem no chão.
  for (const no of [16, 149]) {
    const kind = kindOf(no);
    const { server } = place(() => 70);
    addPlayer(server, 1, 40.5, 71, 40.5, 1);
    const e = makeEntity(kind, 40.5, 78, 40.5);
    server.ents.add(e);
    let path = 0, minY = e.y;
    for (let t = 1; t <= 400; t++) {
      const { x, z } = e;
      server.ents.tick(t);
      path += Math.hypot(e.x - x, e.z - z);
      minY = Math.min(minY, e.y);
      expect(Number.isFinite(e.x + e.y + e.z)).toBe(true);
    }
    expect(path, `kind ${no}`).toBeGreaterThan(2);
    expect(minY, `kind ${no} sem cair`).toBeGreaterThan(70.5);
    expect(e.y, `kind ${no} teto`).toBeLessThan(77);
    expect(e.body.flying, `kind ${no}`).toBe(true);
    expect(e.home, `kind ${no} não é territorial`).toBeUndefined();
  }
});

it('territoriais novas (lendária/mítica voadora): home no chão, pairam perto de casa e não perseguem fora', () => {
  const peakHeight = (x: number, z: number) => Math.hypot(x - 40, z - 40) < 9 ? 120 : 80;
  const kind = kindOf(384); // Rayquaza, lendária voadora
  const { server } = place(peakHeight, { time: 6000 });
  addPlayer(server, 1, 40.5, 121, 44.5, 1);
  const e = makeEntity(kind, 40.5, 121, 40.5);
  server.ents.add(e);
  expect(e.home).toEqual([40.5, 121, 40.5]);
  let path = 0;
  for (let t = 1; t <= 500; t++) {
    const { x, z } = e;
    server.ents.tick(t);
    path += Math.hypot(e.x - x, e.z - z);
    expect(e.y, 'pico').toBeGreaterThan(120 - HOME_DROP);
    expect(e.y, 'não sobe demais').toBeLessThan(126);
    expect(Math.hypot(e.x - 40.5, e.z - 40.5), 'perto de casa').toBeLessThan(HOME_RANGE + 2);
  }
  expect(path).toBeGreaterThan(2);
  expect(e.body.flying).toBe(true);

  // Mew místico (neutro territorial): só persegue dentro do território.
  const field = arena();
  const mew = makeEntity(kindOf(151), 1.5, 71, 1.5);
  field.server.ents.add(mew);
  expect(isTerritorialDef(mew.def)).toBe(true);
  field.server.ents.damage(mew, 1, field.p.id);
  for (let i = 0; i < 5; i++) field.server.ents.tick(i + 1);
  expect(mew.aiState).toBe('chase');
  field.p.x = field.p.body.x = 30; field.p.z = field.p.body.z = 1.5;
  field.server.ents.tick(10);
  expect(mew.aiState).not.toBe('chase');
  expect(mew.targetId).toBeUndefined();
});

it('passivas fogem, neutras provocadas perseguem, hostis noturnas só caçam à noite/escuro e escalam', () => {
  // Passiva nova (Ivysaur) foge ao apanhar.
  {
    const { server, p } = arena();
    const ivy = makeEntity(kindOf(2), .5, 71, 2.0);
    ivy.health = 100; ivy.wanderAt = Infinity;
    server.ents.add(ivy);
    server.ents.damage(ivy, 1, p.id);
    server.ents.tick(1);
    expect(ivy.aiState).toBe('flee');
  }
  // Neutra nova (Raichu) só ataca depois de provocada.
  {
    const { server, p } = arena();
    const mob = makeEntity(kindOf(26), .5, 71, 2.0);
    mob.health = 100; mob.wanderAt = Infinity;
    server.ents.add(mob);
    for (let t = 1; t <= 20; t++) server.ents.tick(t);
    expect([mob.aiState, p.health]).toEqual(['idle', 20]);
    server.ents.damage(mob, 1, p.id);
    for (let t = 21; t <= 60; t++) server.ents.tick(t);
    expect(mob.aiState).toBe('chase');
  }
  // Noturna nova (Beedrill): de dia ignora o jogador; à noite persegue.
  {
    const day = arena();
    day.server.worldTime = 6000;
    const dayMob = makeEntity(kindOf(15), .5, 71, 2.5);
    dayMob.wanderAt = Infinity; dayMob.health = 100;
    day.server.ents.add(dayMob);
    for (let t = 1; t <= 20; t++) day.server.ents.tick(t);
    expect(dayMob.aiState).not.toBe('chase');
    expect(day.p.health).toBe(20);

    const night = arena();
    night.server.worldTime = 18000;
    const nightMob = makeEntity(kindOf(15), .5, 71, 2.5);
    nightMob.wanderAt = Infinity; nightMob.health = 100;
    night.server.ents.add(nightMob);
    for (let t = 1; t <= 20; t++) night.server.ents.tick(t);
    expect(nightMob.aiState).toBe('chase');
  }
  // Escalador novo (Beedrill): sobe parede contínua à noite.
  {
    const ground = 70;
    const w = place(() => ground, {
      time: 18000,
      getBlock: (x, y, z) => y <= ground || (x === 1 && z >= -5 && z <= 5 && y <= ground + 2) ? B.STONE : B.AIR,
    });
    const p = addPlayer(w.server, 1, 3.5, ground + 1, .5);
    const mob = makeEntity(kindOf(15), .5, ground + 1, .5);
    mob.health = 100; mob.wanderAt = Infinity;
    w.server.ents.add(mob);
    let maxY = mob.y;
    for (let t = 1; t <= 50; t++) {
      w.server.ents.tick(t);
      maxY = Math.max(maxY, mob.y);
      if (mob.aiState === 'chase') {
        expect(mob.x).toBeLessThan(1.05);
        if (maxY > ground + 1.4) break;
      }
    }
    expect(maxY).toBeGreaterThan(ground + 1.4);
    expect(p.health).toBe(20);
  }
});

it('explosivos novos acendem o pavio ao serem atingidos; arqueiros legados continuam atirando', () => {
  {
    const { server, p } = arena();
    const bomb = makeEntity(kindOf(100), .5, 71, 2.0); // Voltorb (passivo, explodes)
    bomb.wanderAt = Infinity;
    server.ents.add(bomb);
    const boom = vi.spyOn(server, 'explode').mockImplementation(() => {});
    server.ents.damage(bomb, 1, p.id);
    expect(bomb.aiState).toBe('exploding');
    for (let t = 1; t <= 31; t++) server.ents.tick(t);
    expect(boom).toHaveBeenCalledWith(bomb.x, bomb.y, bomb.z, 3, bomb.id);
    expect(bomb.dead).toBe(true);
  }
  {
    const { server, p } = arena();
    const archer = makeEntity(MOB.BRASILHA, .5, 71, 9.5);
    archer.health = 100; archer.wanderAt = Infinity;
    server.ents.add(archer);
    server.ents.damage(archer, 1, p.id);
    let arrows = 0;
    for (let t = 1; t <= 5; t++) {
      server.ents.tick(t);
      arrows += [...server.ents.entities.values()].filter(e => e.kind === MOB.ARROW && e.ownerId === archer.id).length;
    }
    expect(arrows).toBeGreaterThan(0);
  }
});

it('montaria: novas aplicáveis ganham assento (lenda Pirrê/Brasilha preservada) e montam de verdade', () => {
  expect(MOBS[MOB.PIRRE].mount).toEqual({ seat: 1.1, back: 0.29 });
  expect(MOBS[MOB.BRASILHA].mount).toEqual({ seat: 1.1 });
  const mounts = NEW_DEFS.filter(x => x.def.mount);
  expect(mounts.length).toBeGreaterThan(100);
  for (const { s, def } of mounts) {
    expect(def.mount!.seat, s.name).toBeGreaterThanOrEqual(0.9);
    expect(def.mount!.seat, s.name).toBeLessThanOrEqual(1.5);
    expect(def.aquatic, `${s.name} aquática não monta`).toBe(false);
    expect(def.category, `${s.name} hostil não monta`).not.toBe('hostile');
    expect(def.explodes, `${s.name}`).toBe(false);
  }
  expect(MOBS[kindOf(130)].mount).toBeUndefined(); // Gyarados aquático+voador
  expect(MOBS[kindOf(131)].mount).toBeUndefined(); // Lapras aquática
  expect(MOBS[kindOf(50)].mount).toBeUndefined();  // Diglett pequena
  expect(MOBS[kindOf(15)].mount).toBeUndefined();  // Beedrill hostil
  // Rato/raposa grande nova: monta em caverna alta e desmonta.
  const kind = kindOf(26); // Raichu
  const { server, p } = (() => {
    const ground = 70, ceiling = 73;
    const w = place(() => ground, { getBlock: (_x, y) => y < ground || y >= ceiling ? B.STONE : B.AIR });
    const pl = addPlayer(w.server, 1, .5, ground, 2.5);
    return { server: w.server, p: pl };
  })();
  const mob = makeEntity(kind, .5, 70, .5);
  server.ents.add(mob);
  const seat = MOBS[kind].mount!.seat;
  expect(server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
  expect(p.y - mob.y).toBeCloseTo(seat);
  for (let i = 0; i < 20; i++) {
    server.tick++;
    (server as unknown as { tickPlayer(p: ServerPlayer): void }).tickPlayer(p);
  }
  expect(p.y + p.body.height).toBeLessThanOrEqual(73);
  expect(server.dismountPlayer(p)).toBe(true);
  expect(mob.y).toBeGreaterThanOrEqual(70);
});

it('mundo Pokémon mantém os recursos dos 12 legados disponíveis e novos drops não competem com comida legada', () => {
  const legacyKinds = Object.values(MOBS).filter(d => SPECIES_BY_KIND.get(d.kind)?.legacy).map(d => d.kind);
  expect(legacyKinds).toHaveLength(12);
  for (const kind of legacyKinds) {
    const s = SPECIES_BY_KIND.get(kind)!;
    const expectedWeight = kind === MOB.BRASILHA ? 4 : kind === MOB.LAMBARI ? 700 : 500;
    expect(s.spawn.enabled, s.name).toBe(true);
    expect(s.spawn.weight, s.name).toBe(expectedWeight);
    expect(isMobEligible(kind, 'pokemon'), s.name).toBe(true);
    const night = s.spawn.time === 'night';
    const entries = POKEMON_SPAWN_TABLE.entries({ biome: s.spawn.biomes[0], placement: placementOf(s), night });
    expect(entries.some(e => e.kind === kind), `${s.name} no índice Pokémon`).toBe(true);
  }
  // Os 3 mobs originais não são espécies canônicas e continuam só no Clássico.
  for (const kind of [MOB.ESQUALIDO, MOB.OSSARCO, MOB.SURRAO]) {
    expect(isMobEligible(kind, 'pokemon')).toBe(true); // legado permitido, mas fora da tabela
    expect(POKEMON_SPAWN_TABLE.eligibleSpecies.some(s => s.kind === kind)).toBe(false);
  }
  // Fonte de comida legada (carne/ovo/peixe) só sai dos legados.
  for (const { s, def } of NEW_DEFS) {
    for (const d of def.drops) expect([1400, 1405, 1406, 1407].includes(d.item), s.name).toBe(false);
  }
  // Legados mantêm os drops de sobrevivência.
  expect(MOBS[MOB.VUVU].canShear).toBe(true);
  expect(MOBS[MOB.VUVU].shearDrops).toEqual([ITEM.FIBRA]);
  expect(MOBS[MOB.BUVANA].drops.some(d => d.item === 1400)).toBe(true);
  expect(MOBS[MOB.PINPIM].drops.some(d => d.item === 1405)).toBe(true);
  expect(MOBS[MOB.LAMBARI].drops.some(d => d.item === 1407)).toBe(true);
  expect(MOBS[MOB.PIRRE].drops.some(d => d.item === ITEM.PENA)).toBe(true);
});

it('playtest/simulação: mistura de novas e legadas roda sem NaN, morte acidental ou estouro de tick', () => {
  const height = (x: number, z: number) => Math.abs(x - 40) < 12 && Math.abs(z - 40) < 12 ? 50 : 70;
  const { server } = place(height, { time: 6000 });
  addPlayer(server, 1, 40.5, 71, 40.5, 1);
  addPlayer(server, 2, 31.5, 71, 40.5, 1);
  const spawn = (kind: number, x: number, y: number, z: number, patch: Partial<ReturnType<typeof makeEntity>> = {}) => {
    const e = makeEntity(kind, x, y, z);
    Object.assign(e, patch);
    server.ents.add(e);
    return e;
  };
  const entities = [
    spawn(kindOf(131), 36, 54, 40), spawn(kindOf(321), 44, 54, 40), spawn(kindOf(130), 40, 55, 36),
    spawn(kindOf(16), 33, 74, 33), spawn(kindOf(149), 47, 74, 47), spawn(kindOf(384), 40, 74, 40),
    spawn(kindOf(150), 45, 71, 45), spawn(kindOf(26), 36, 71, 44), spawn(kindOf(15), 44, 71, 36),
    spawn(kindOf(100), 34, 71, 38), spawn(kindOf(16), 35, 71, 41, { kept: true }),
    spawn(MOB.VUVU, 37, 71, 36), spawn(MOB.LAMBARI, 42, 54, 42, { kept: true }), spawn(MOB.PIRRE, 39, 74, 39),
  ];
  const times: number[] = [];
  for (let t = 1; t <= 300; t++) {
    const start = performance.now();
    server.ents.tick(t);
    times.push(performance.now() - start);
    for (const e of server.ents.entities.values()) {
      if (e.kind === MOB.ARROW || e.kind === MOB.ITEM_DROP || e.kind === MOB.XP_ORB) continue;
      expect(Number.isFinite(e.x + e.y + e.z), `kind ${e.kind} tick ${t}`).toBe(true);
      if (e.def) {
        expect(e.y, `kind ${e.kind} y`).toBeGreaterThan(-20);
        expect(e.y, `kind ${e.kind} topo`).toBeLessThan(256);
      }
    }
  }
  for (const e of entities) {
    expect(server.ents.byId(e.id), `kind ${e.kind} sobrevive`).toBeDefined();
    expect(e.dead, `kind ${e.kind}`).toBe(false);
  }
  expect(entities.filter(e => e.kept).every(e => server.ents.byId(e.id)?.kept)).toBe(true);
  const sorted = [...times].sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  expect(p95).toBeLessThan(50);
});

// ---------------------------------------------------------------------------
// Solta da esfera: a criatura segue o dono por padrão (pedido do dono do repo)
// ---------------------------------------------------------------------------

/** Soltura de esfera ocupada via useItem, com a criatura presa dentro. */
function captureAndRelease(kind: number): { server: GameServer; p: ServerPlayer; free: ReturnType<typeof makeEntity> } {
  const { server } = place(() => 70);
  const p = addPlayer(server, 1, .5, 71, .5);
  const ball = ballItemId(kind);
  p.inventory[27] = mkStack(ball, 1);
  useItem(server, p, 1, 70, 1);
  const free = [...server.ents.entities.values()].find(e => e.kind === kind)!;
  return { server, p, free };
}

it('solta da esfera, a criatura segue o dono e para perto dele; o vínculo persiste no save', () => {
  const kind = kindOf(59); // Arcanine: terrestre, neutra
  const { server, p, free } = captureAndRelease(kind);
  expect(free.kept).toBe(true);
  expect(free.owner).toBe(p.name);
  expect(free.followOff).toBeUndefined();

  // O dono se afasta: a criatura fecha a distância e para junto dele.
  Object.assign(p, { x: 20.5, z: 20.5 }); Object.assign(p.body, { x: 20.5, z: 20.5 });
  const before = Math.hypot(p.x - free.x, p.z - free.z);
  expect(before).toBeGreaterThan(3.5);
  for (let t = 1; t <= 600; t++) server.ents.tick(t);
  const near = Math.hypot(p.x - free.x, p.z - free.z);
  expect(near).toBeLessThan(before - 6);
  // Parada junto ao dono, não em cima dele: depois de chegar não continua andando.
  const idleX = free.x, idleZ = free.z;
  for (let t = 601; t <= 640; t++) server.ents.tick(t);
  expect(Math.hypot(free.x - idleX, free.z - idleZ)).toBeLessThan(1.5);

  // Save/restart preserva o vínculo; criatura sem dono nunca segue.
  const saved = restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, server.tick))), 0)!;
  expect(saved).toMatchObject({ kind, kept: true, owner: p.name });
  const wild = makeEntity(kind, 8.5, 71, 20.5);
  server.ents.add(wild);
  const wildAt = { x: wild.x, z: wild.z };
  wild.wanderAt = Infinity; // sem passeio: se se mover, é pelo vínculo — e não há vínculo
  for (let t = 641; t <= 700; t++) server.ents.tick(t);
  expect(Math.hypot(wild.x - wildAt.x, wild.z - wildAt.z)).toBeLessThan(0.5);
});

it('dono muito longe: a criatura terrestre aparece ao lado dele; agachar+interagir alterna seguir/esperar', () => {
  const kind = kindOf(59);
  const { server, p, free } = captureAndRelease(kind);
  Object.assign(p, { x: 60.5, z: 60.5 }); Object.assign(p.body, { x: 60.5, z: 60.5 });
  server.ents.tick(1);
  expect(Math.hypot(p.x - free.x, p.z - free.z)).toBeLessThan(4);

  // Agachado + interagir na própria criatura: ela passa a esperar, e o gesto inverte de novo.
  Object.assign(p, { sneaking: true });
  p.inventory[27] = emptyStack();
  const told = vi.spyOn(server, 'notify');
  server.interactEntity(p, free.id);
  expect(free.followOff).toBe(true);
  expect(told.mock.lastCall![1]).toContain('esperar');
  const atX = free.x, atZ = free.z;
  Object.assign(p, { x: 75.5, z: 60.5 }); Object.assign(p.body, { x: 75.5, z: 60.5 });
  for (let t = 2; t <= 120; t++) server.ents.tick(t);
  expect(Math.hypot(free.x - atX, free.z - atZ)).toBeLessThan(1.5);
  Object.assign(p, { x: free.x + 1, z: free.z + 1 }); Object.assign(p.body, { x: p.x, z: p.z });
  server.interactEntity(p, free.id);
  expect(free.followOff).toBe(false);
  expect(told.mock.lastCall![1]).toContain('acompanhar');
  // Round-trip do gesto no save.
  const saved = restoreEntity(JSON.parse(JSON.stringify(entityRecord(free, server.tick))), 0)!;
  expect(saved).toMatchObject({ owner: p.name, followOff: false });
});

it('montar suspende o seguir; criatura territorial solta guarda o território e não segue', () => {
  const kind = kindOf(59);
  const { server, p, free } = captureAndRelease(kind);
  Object.assign(p, { x: 20.5, z: 20.5 }); Object.assign(p.body, { x: 20.5, z: 20.5 });
  free.riderId = p.id; p.mountId = free.id; // montada de verdade: quem guia é o jogador, não o vínculo
  free.wanderAt = Infinity;
  const atX = free.x, atZ = free.z;
  for (let t = 1; t <= 60; t++) server.ents.tick(t);
  expect(Math.hypot(free.x - atX, free.z - atZ)).toBeLessThan(0.5);

  // Territorial (lendária): home preservado na soltura, vínculo não se forma.
  const mewtwo = kindOf(150);
  const arena2 = place(() => 70);
  const p2 = addPlayer(arena2.server, 1, .5, 71, .5);
  p2.inventory[27] = mkStack(ballItemId(mewtwo), 1);
  useItem(arena2.server, p2, 1, 70, 1);
  const legendary = [...arena2.server.ents.entities.values()].find(e => e.kind === mewtwo)!;
  expect(legendary.home).toBeDefined();
  Object.assign(p2, { x: 20.5, z: 20.5 }); Object.assign(p2.body, { x: 20.5, z: 20.5 });
  legendary.wanderAt = Infinity;
  const hx = legendary.x, hz = legendary.z;
  for (let t = 1; t <= 60; t++) arena2.server.ents.tick(t);
  expect(Math.hypot(legendary.x - hx, legendary.z - hz)).toBeLessThan(0.5);
});

it('dono ausente (deslogado) ou em outra dimensão: a criatura espera, sem teleporte', () => {
  const kind = kindOf(59);
  const { server, p, free } = captureAndRelease(kind);
  Object.assign(p, { x: 20.5, z: 20.5 }); Object.assign(p.body, { x: 20.5, z: 20.5 });
  server.playerMap.delete(p.id); // deslogou
  free.wanderAt = Infinity;
  const atX = free.x, atZ = free.z;
  for (let t = 1; t <= 60; t++) server.ents.tick(t);
  expect(Math.hypot(free.x - atX, free.z - atZ)).toBeLessThan(0.5);
});

it('aquática solta segue o dono pelo volume da água; voadora paira atrás dele', () => {
  // Lapras: aquática pura. O dono para na margem e ela fecha a distância nadando.
  const lakeHeight = (x: number, z: number) => Math.abs(x - 40) < 12 && Math.abs(z - 40) < 12 ? 50 : 70;
  const lapras = kindOf(131);
  {
    const { server } = place(lakeHeight);
    const p = addPlayer(server, 1, 28.5, 71, 40.5); // margem leste do lago
    const free = makeEntity(lapras, 48.5, 56, 40.5); // longe, no meio do lago
    free.kept = true; free.owner = p.name; free.wanderAt = Infinity;
    server.ents.add(free);
    const before = Math.hypot(p.x - free.x, p.z - free.z);
    expect(before).toBeGreaterThan(10);
    for (let t = 1; t <= 600; t++) server.ents.tick(t);
    const after = Math.hypot(p.x - free.x, p.z - free.z);
    expect(after).toBeLessThan(before - 6);
    // Nunca sai da água nem teleporta pelo seco: continua no volume do lago.
    expect(free.y).toBeLessThanOrEqual(SEA_LEVEL);
    expect(free.dead).toBe(false);
    expect(Math.hypot(free.x - 40, free.z - 40)).toBeLessThan(13);
  }
  // Pidgey: voadora. Paira atrás do dono e para perto dele.
  {
    const pidgey = kindOf(16);
    const { server } = place(() => 70);
    const p = addPlayer(server, 1, .5, 71, .5);
    const free = makeEntity(pidgey, 2.5, 72, 2.5);
    free.kept = true; free.owner = p.name; free.wanderAt = Infinity;
    server.ents.add(free);
    Object.assign(p, { x: 24.5, z: 24.5 }); Object.assign(p.body, { x: 24.5, z: 24.5 });
    for (let t = 1; t <= 600; t++) server.ents.tick(t);
    expect(Math.hypot(p.x - free.x, p.z - free.z)).toBeLessThan(14);
    expect(free.dead).toBe(false);
  }
});

it('teleporte do vínculo não materializa dentro de bloco nem no ar profundo', () => {
  const kind = kindOf(59);
  const { server } = place(() => 70);
  const p = addPlayer(server, 1, .5, 71, .5);
  const ball = ballItemId(kind);
  p.inventory[27] = mkStack(ball, 1);
  useItem(server, p, 1, 70, 1);
  const free = [...server.ents.entities.values()].find(e => e.kind === kind)!;
  // Dono "voando" a 20 blocos de altitude, longe na horizontal: sem vaga livre com chão,
  // a criatura terrestre NÃO teleporta para o ar — fica onde está e segue tentando.
  Object.assign(p, { x: 60.5, y: 91, z: 60.5 }); Object.assign(p.body, { x: 60.5, y: 91, z: 60.5 });
  const atX = free.x, atY = free.y, atZ = free.z;
  server.ents.tick(1);
  expect(free.y).toBeLessThan(75); // não subiu atrás do dono voador
  expect(Math.abs(free.x - atX) + Math.abs(free.z - atZ)).toBeLessThan(6);
  // Dono de pé no chão mais adiante: aí a vaga existe e o teleporte acontece.
  Object.assign(p, { x: 60.5, y: 71, z: 60.5 }); Object.assign(p.body, { x: 60.5, y: 71, z: 60.5 });
  server.ents.tick(2);
  expect(Math.hypot(p.x - free.x, p.z - free.z)).toBeLessThan(4);
});
