import { describe, expect, it } from 'vitest';
import {
  B, C2S, ITEM, REGION, Reader, S2C, SMELT_TICKS, Writer, addToSlots, emptyStack, isEmpty, maxStack, mkStack,
  msgWindowAction, pickItem, stepFurnace, type FurnaceState, type Stack, type WindowAction,
} from '@marcocraft/shared';
import type { Containers } from '../packages/server/src/containers';
import { EntityManager } from '../packages/server/src/entities';
import { GM, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

/** Servidor sem rede nem SQLite. `meta` e `blocks` sobrevivem a um reinício. */
function fixture(meta = new Map<string, string>(), blocks = new Map<string, number>()) {
  const server = new GameServer();
  const get = (x: number, y: number, z: number) => blocks.get(`${x},${y},${z}`) ?? (y < 64 ? B.STONE : B.AIR);
  const set = (x: number, y: number, z: number, id: number) => { blocks.set(`${x},${y},${z}`, id); return true; };
  server.world = { get: () => ({}), getBlock: get, setBlock: set, breakAttached: () => [], saveAll: () => () => {}, tick() {}, drainQueues() {}, request() {} } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  server.cfg = { viewDistance: 2 } as typeof server.cfg;
  Object.assign(server.db, {
    transaction: (write: () => unknown) => write(), hasChunk: () => true, getMeta: (key: string) => meta.get(key) ?? null, listMeta: (prefix: string) => [...meta].filter(([key]) => key.startsWith(prefix)).map(([key, value]) => ({ key, value })), setMeta: (key: string, value: string) => { meta.set(key, value); },
    deleteMeta: (key: string) => { meta.delete(key); }, savePlayer() {}, saveEntities() {},
  });
  const internals = server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void; tickFurnaces(): void; closeStaleWindows(): void };
  const enter = (id: number) => {
    const packets: Uint8Array[] = [];
    const p = newPlayer(id, { readyState: 1, OPEN: 1, send: (data: Uint8Array) => packets.push(data) } as unknown as ServerPlayer['ws'], 'J' + id);
    p.y = p.body.y = 64;
    server.playerMap.set(id, p);
    const raw = (op: number, body = new Writer()) => internals.onPacket(p, op, new Reader(body.out()));
    const act = (action: Partial<WindowAction>) => {
      const w = new Writer();
      msgWindowAction(w, 7, { mode: 'pickup', region: REGION.OUTSIDE, index: 0, button: 0, ...action });
      raw(C2S.WINDOW_ACTION, w);
    };
    const received = (op: number) => packets.filter(data => data[0] === op);
    return { p, packets, raw, act, received, open: (x: number) => server.useBlock(p, x, 64, 0) };
  };
  const drops = () => [...server.ents.entities.values()].filter(e => e.itemId).map(e => mkStack(e.itemId!, e.itemCount!, e.itemDurability));
  const place = (p: ServerPlayer, x: number, id: number = B.CHEST) => {
    p.inventory[27 + p.hotbarSlot] = mkStack(id);
    (server as unknown as { placeBlock(p: ServerPlayer, x: number, y: number, z: number, face: number): void }).placeBlock(p, x, 63, 0, 1);
  };
  return { server, meta, blocks, set, get, enter, drops, place, internals };
}
const saved = (list: Record<number, Stack>, size = 27) => JSON.stringify(Array.from({ length: size }, (_, i) => list[i] ?? emptyStack()));
const key = (x: number, y = 64, z = 0) => ((x + 30000) * 60000 + (z + 30000)) * 512 + y;

describe('baú', () => {
  it('quebrado solta o conteúdo uma vez, fecha a Janela de todos e não ressuscita itens', () => {
    const { server, set, enter, drops, meta } = fixture(new Map([[`chest_${key(2)}`, saved({ 4: mkStack(B.DIRT, 30), 9: mkStack(ITEM.PIC_FER, 1, 7) })]]));
    set(2, 64, 0, B.CHEST);
    const a = enter(1), b = enter(2);
    a.open(2); b.open(2);
    a.p.cursorItem = mkStack(B.GLASS, 3);
    server.breakBlock(2, 64, 0, null, true);
    expect(drops()).toEqual([mkStack(B.DIRT, 30), mkStack(ITEM.PIC_FER, 1, 7), mkStack(B.CHEST)]);
    for (const j of [a, b]) {
      expect(j.p.container).toBeUndefined();
      expect(j.received(S2C.CONTAINER_CLOSE).map(data => [...data])).toEqual([[S2C.CONTAINER_CLOSE, 0]]);
    }
    expect(a.p.inventory[0]).toEqual(mkStack(B.GLASS, 3));
    set(2, 64, 0, B.CHEST);
    a.open(2);
    expect(a.p.container!.parts.flat().every(isEmpty)).toBe(true);
    server.breakBlock(2, 64, 0, null, false);
    server.saveAll();
    expect(meta.has(`chest_${key(2)}`)).toBe(false);
  });

  it('explosão também solta o conteúdo', () => {
    const { server, set, enter, drops } = fixture(new Map([[`chest_${key(2)}`, saved({ 0: mkStack(B.DIRT, 5) })]]));
    set(2, 64, 0, B.CHEST);
    const random = Math.random;
    Math.random = () => 0;
    try { server.explode(2.5, 64.5, 0.5, 1, -1); } finally { Math.random = random; }
    void enter;
    expect(drops()).toEqual([mkStack(B.DIRT, 5)]);
  });

  it('baús antigos encostados viram um de 54 slots sem mover itens, e o par sobrevive ao reinício', () => {
    const meta = new Map([[`chest_${key(2)}`, saved({ 0: mkStack(B.DIRT, 1) })], [`chest_${key(3)}`, saved({ 26: mkStack(B.GLASS, 2) })]]);
    const first = fixture(meta);
    first.set(2, 64, 0, B.CHEST); first.set(3, 64, 0, B.CHEST);
    const a = first.enter(1), b = first.enter(2);
    a.open(3); b.open(2);
    expect(a.p.container!.parts).toHaveLength(2);
    const slots = a.p.container!.parts.flat();
    expect([slots.length, slots[0], slots[53]]).toEqual([54, mkStack(B.DIRT, 1), mkStack(B.GLASS, 2)]);
    a.act({ mode: 'quickMove', region: REGION.STORAGE, index: 53 });
    expect(isEmpty(b.p.container!.parts[1][26])).toBe(true);
    expect(b.received(S2C.CONTAINER_UPDATE).at(-1)![1]).toBe(54);
    first.server.saveAll();
    expect(JSON.parse(meta.get('chest_2,64,0')!)).toHaveLength(27);
    expect(meta.has(`chest_${key(2)}`)).toBe(false);

    const again = fixture(meta, first.blocks), c = again.enter(1);
    c.open(2);
    expect(c.p.container!.parts.flat()).toHaveLength(54);
    // Quebrar uma metade solta só os 27 slots dela.
    again.server.breakBlock(2, 64, 0, null, false);
    expect(again.drops()).toEqual([mkStack(B.DIRT, 1)]);
    c.open(3);
    expect(c.p.container!.parts.flat()).toHaveLength(27);
  });

  it('o terceiro baú fica só, e agachado o segundo não se une', () => {
    const { enter, place } = fixture();
    const a = enter(1);
    a.p.x = 0.5;
    for (const x of [2, 3, 4]) place(a.p, x);
    a.open(3);
    expect(a.p.container!.parts.flat()).toHaveLength(54);
    a.open(4);
    expect(a.p.container!.parts.flat()).toHaveLength(27);

    const other = fixture(), b = other.enter(1);
    other.place(b.p, 2);
    b.p.sneaking = true;
    other.place(b.p, 3);
    for (const x of [2, 3]) { b.open(x); expect(b.p.container!.parts.flat()).toHaveLength(27); }
  });

  it('baú ou fornalha recém-colocados começam vazios, mesmo com conteúdo antigo gravado no lugar', () => {
    const { server, enter, place, meta } = fixture(new Map([[`chest_${key(2)}`, saved({ 0: mkStack(B.DIRT, 9) })], [`furn_${key(4)}`,
      JSON.stringify({ slots: [mkStack(B.SAND, 3), mkStack(ITEM.CARVAO, 2), null], burnTicks: 5, cookTicks: 0, burnTotal: 5 })]]));
    const a = enter(1);
    place(a.p, 2);
    place(a.p, 4, B.FURNACE);
    for (const x of [2, 4]) { a.open(x); expect(a.p.container!.parts.flat().every(isEmpty)).toBe(true); }
    server.saveAll();
    expect(JSON.parse(meta.get('chest_2,64,0')!).every(isEmpty)).toBe(true);
  });

  it('posições distantes com a mesma chave antiga não dividem conteúdo, e colocar numa não apaga a outra', () => {
    const at = { x: 0, y: 80, z: 30000 }, twin = { x: 1, y: 80, z: -30000 };
    expect(key(0, 80, 30000)).toBe(key(1, 80, -30000));
    const meta = new Map([[`chest_${key(0, 80, 30000)}`, saved({ 3: mkStack(ITEM.CRISTALITA, 7) })]]);
    const { server, set, internals } = fixture(meta);
    const { containers } = internals as unknown as { containers: Containers };
    set(at.x, at.y, at.z, B.CHEST); set(twin.x, twin.y, twin.z, B.CHEST);
    containers.placed(twin, false);
    server.saveAll();
    expect(containers.open(twin)!.parts[0].every(isEmpty)).toBe(true);
    expect(containers.open(at)!.parts[0][3]).toEqual(mkStack(ITEM.CRISTALITA, 7));
    server.saveAll();

    const again = (fixture(meta, new Map([['0,80,30000', B.CHEST], ['1,80,-30000', B.CHEST]])).internals as unknown as { containers: Containers }).containers;
    expect(again.open(twin)!.parts[0].every(isEmpty)).toBe(true);
    expect(again.remove(at, 'chest').slots[3]).toEqual(mkStack(ITEM.CRISTALITA, 7));
  });

  it('com dois donos possíveis, o conteúdo antigo é entregue uma vez só', () => {
    const { set, internals } = fixture(new Map([[`chest_${key(0, 80, 30000)}`, saved({ 3: mkStack(ITEM.CRISTALITA, 7) })]]));
    const { containers } = internals as unknown as { containers: Containers };
    set(0, 80, 30000, B.CHEST); set(1, 80, -30000, B.CHEST);
    const all = [{ x: 0, y: 80, z: 30000 }, { x: 1, y: 80, z: -30000 }].flatMap(at => containers.open(at)!.parts.flat());
    expect(all.reduce((n, s) => n + s.count, 0)).toBe(7);
  });

  it('fecha a Janela de quem se afasta', () => {
    const { set, enter, internals } = fixture();
    set(2, 64, 0, B.CHEST);
    const a = enter(1);
    a.open(2);
    internals.closeStaleWindows();
    expect(a.p.container).toBeDefined();
    a.p.x = 30;
    internals.closeStaleWindows();
    expect([a.p.container, a.received(S2C.CONTAINER_CLOSE).length]).toEqual([undefined, 1]);
  });
});

describe('fornalha', () => {
  const furnace = (input: Stack, fuel: Stack, output = emptyStack()): FurnaceState =>
    ({ slots: [input, fuel, output], burnTicks: 0, burnTotal: 0, cookTicks: 0 });
  const run = (f: FurnaceState, ticks: number) => { for (let i = 0; i < ticks; i++) stepFurnace(f); };

  it('funde em 200 ticks e um carvão rende 8 itens', () => {
    const f = furnace(mkStack(B.COBBLE, 10), mkStack(ITEM.CARVAO, 1));
    run(f, SMELT_TICKS - 1);
    expect([SMELT_TICKS, f.cookTicks, isEmpty(f.slots[2])]).toEqual([200, 199, true]);
    run(f, 1);
    expect([f.slots[2], f.burnTicks, f.burnTotal]).toEqual([mkStack(B.STONE, 1), 1401, 1600]);
    run(f, 5000);
    expect([f.slots[0].count, f.slots[2].count, f.burnTicks, f.cookTicks]).toEqual([2, 8, 0, 0]);
  });

  it('sem fogo o progresso volta 2 por tick, e trocar a entrada recomeça', () => {
    const f = furnace(mkStack(B.COBBLE, 2), mkStack(ITEM.GRAVETO, 1));
    run(f, 100);
    expect(f.cookTicks).toBe(100);
    run(f, 10);
    expect(f.cookTicks).toBe(80);
    f.slots[0] = mkStack(B.SAND, 1);
    run(f, 1);
    expect(f.cookTicks).toBe(0);
  });

  it('não gasta combustível com a saída cheia ou de outro item', () => {
    for (const output of [mkStack(B.STONE, 64), mkStack(B.GLASS, 1)]) {
      const f = furnace(mkStack(B.COBBLE, 2), mkStack(ITEM.CARVAO, 1), output);
      run(f, 300);
      expect([f.slots[0].count, f.slots[1].count, f.slots[2]]).toEqual([2, 1, output]);
    }
  });

  it('lê a fornalha de um mundo antigo, mostra o progresso e dá o XP uma vez, a quem retira', () => {
    const old = JSON.stringify({ slots: [mkStack(B.ORE_GOLD, 3), mkStack(ITEM.CARVAO, 1), null], burnTicks: 0, cookTicks: 0, burnTotal: 0 });
    const { set, get, enter, internals } = fixture(new Map([[`furn_${key(2)}`, old]]));
    set(2, 64, 0, B.FURNACE);
    const a = enter(1);
    a.open(2);
    for (let i = 0; i < 3 * SMELT_TICKS; i++) internals.tickFurnaces();
    expect(get(2, 64, 0)).toBe(B.FURNACE_LIT);
    expect(a.p.container).toBeDefined();
    a.act({ region: REGION.STORAGE, index: 2, button: 1 });
    expect([a.p.cursorItem.count, a.p.xp]).toEqual([2, 2]); // o XP da unidade que ficou espera por ela
    a.act({ region: REGION.STORAGE, index: 2 });
    expect([a.p.cursorItem, a.p.xp, a.p.level]).toEqual([mkStack(ITEM.OURO, 3), 3, 0]);
    expect(a.received(S2C.XP)).toHaveLength(2);
    a.act({ region: REGION.STORAGE, index: 2 });
    expect(a.p.xp).toBe(3);
  });

  it('volta a queimar após o reinício sem ninguém abrir, e ignora fornalha que não existe mais', () => {
    const old = JSON.stringify({ slots: [mkStack(B.SAND, 1), mkStack(ITEM.CARVAO, 1), null], burnTicks: 0, cookTicks: 0, burnTotal: 0 });
    const { set, enter, internals } = fixture(new Map([[`furn_${key(-7, 64, -9)}`, old], [`furn_${key(5)}`, old]]));
    set(-7, 64, -9, B.FURNACE);
    const { containers } = internals as unknown as { containers: { resume(): void; furnaces: Map<number, unknown> } };
    containers.resume();
    expect(containers.furnaces.size).toBe(1);
    for (let i = 0; i < SMELT_TICKS; i++) internals.tickFurnaces();
    const a = enter(1);
    a.p.x = -6;
    a.p.z = -9;
    (internals as unknown as { useBlock(p: ServerPlayer, x: number, y: number, z: number): void }).useBlock(a.p, -7, 64, -9);
    expect(a.p.container!.parts[0][2]).toEqual(mkStack(B.GLASS, 1));
  });

  it('retoma a fornalha antiga na posição que tem o bloco; com duas possíveis, espera alguém abrir', () => {
    const old = JSON.stringify({ slots: [mkStack(B.SAND, 1), mkStack(ITEM.CARVAO, 1), null], burnTicks: 0, cookTicks: 0, burnTotal: 0 });
    const resume = (...blocks: string[]) => {
      const { internals } = fixture(new Map([[`furn_${key(1, 80, -30000)}`, old]]), new Map(blocks.map(at => [at, B.FURNACE as number])));
      const { containers } = internals as unknown as { containers: Containers };
      containers.resume();
      for (let i = 0; i < SMELT_TICKS; i++) internals.tickFurnaces();
      return containers;
    };
    expect(resume('0,80,30000').open({ x: 0, y: 80, z: 30000 })!.parts[0][2]).toEqual(mkStack(B.GLASS, 1));
    const waiting = resume('0,80,30000', '1,80,-30000');
    expect(waiting.open({ x: 1, y: 80, z: -30000 })!.parts[0][0]).toEqual(mkStack(B.SAND, 1));
    expect(waiting.open({ x: 0, y: 80, z: 30000 })!.parts[0].every(isEmpty)).toBe(true);
  });

  it('parada, não toca no terreno; apaga na hora e volta ao mexer nela', () => {
    const { server, set, get, enter, internals } = fixture();
    set(2, 64, 0, B.FURNACE);
    const a = enter(1);
    a.p.inventory[27] = mkStack(B.SAND, 2);
    a.p.inventory[28] = mkStack(ITEM.GRAVETO, 1);
    a.open(2);
    const reads = () => {
      let n = 0;
      const { getBlock } = server.world;
      server.world.getBlock = (...at) => { n++; return getBlock(...at); };
      for (let i = 0; i < 20; i++) internals.tickFurnaces();
      server.world.getBlock = getBlock;
      return n;
    };
    internals.tickFurnaces();
    expect(reads()).toBe(0);
    for (const index of [0, 1]) a.act({ mode: 'quickMove', region: REGION.HOTBAR, index });
    server.tick = 1; // fora do múltiplo de 4 em que o bloco costuma ser conferido
    expect(reads()).toBeGreaterThan(0);
    expect(a.p.container!.furnace!.burnTicks).toBeGreaterThan(0);
    server.tick = 4;
    internals.tickFurnaces();
    expect(get(2, 64, 0)).toBe(B.FURNACE_LIT);
    server.tick = 5;
    for (let i = 0; i < 200; i++) internals.tickFurnaces();
    expect([a.p.container!.furnace!.burnTicks, get(2, 64, 0), reads()]).toEqual([0, B.FURNACE, 0]);
  });

  it('quebrada solta os três slots', () => {
    const { server, set, drops } = fixture(new Map([[`furn_${key(2)}`,
      JSON.stringify({ slots: [mkStack(B.SAND, 3), mkStack(ITEM.CARVAO, 2), mkStack(B.GLASS, 4)], burnTicks: 0, cookTicks: 0, burnTotal: 0 })]]));
    set(2, 64, 0, B.FURNACE_LIT);
    server.breakBlock(2, 64, 0, null, false);
    expect(drops()).toEqual([mkStack(B.SAND, 3), mkStack(ITEM.CARVAO, 2), mkStack(B.GLASS, 4)]);
  });
});

describe('pacotes', () => {
  it('F troca as mãos e a ação de Janela é confirmada depois do estado', () => {
    const { enter } = fixture();
    const a = enter(1);
    a.p.inventory[27] = mkStack(B.DIRT, 4);
    a.raw(C2S.SWAP_HANDS);
    expect([a.p.offhand, isEmpty(a.p.inventory[27])]).toEqual([mkStack(B.DIRT, 4), true]);
    a.packets.length = 0;
    a.act({ mode: 'swap', region: REGION.OFFHAND, button: 2 });
    expect([a.p.inventory[29], a.packets.map(data => data[0])]).toEqual([mkStack(B.DIRT, 4), [S2C.INVENTORY, S2C.WINDOW_ACK]]);
    expect(new Reader(a.packets[1].subarray(1)).u16()).toBe(7);
  });

  it('o catálogo só responde a quem está no Criativo', () => {
    const { enter } = fixture();
    const a = enter(1);
    a.act({ mode: 'quickMove', region: REGION.CATALOG, index: B.DIRT });
    expect(isEmpty(a.p.cursorItem)).toBe(true);
    a.p.gamemode = GM.CRIATIVO;
    a.act({ mode: 'quickMove', region: REGION.CATALOG, index: B.DIRT });
    expect(a.p.cursorItem).toEqual(mkStack(B.DIRT, 64));
  });

  it('bytes aleatórios, Janela fechada e jogador morto não mudam os itens nem lançam', () => {
    const { enter, drops } = fixture();
    const a = enter(1);
    a.p.inventory[0] = mkStack(B.DIRT, 10);
    a.act({ region: REGION.STORAGE, index: 0 });
    for (let n = 0; n < 3000; n++) {
      a.raw(C2S.WINDOW_ACTION, new Writer().bytes(Uint8Array.from({ length: n % 40 }, (_, i) => (n * 31 + i * i * 17 + (n >> 3)) & 255)));
    }
    const total = [...a.p.inventory, ...a.p.armor, a.p.offhand, ...a.p.craftGrid, a.p.cursorItem, ...drops()].reduce((n, s) => n + s.count, 0);
    expect(total).toBe(10);
    a.p.dead = true;
    const before = JSON.stringify(a.p.inventory);
    a.act({ mode: 'quickMove', region: REGION.BACKPACK, index: 0 });
    expect(JSON.stringify(a.p.inventory)).toBe(before);
  });

  it('dois jogadores no mesmo baú duplo nunca duplicam nem perdem itens', () => {
    const { server, set, enter, drops } = fixture();
    set(2, 64, 0, B.CHEST); set(3, 64, 0, B.CHEST);
    const players = [enter(1), enter(2)];
    let seed = 99;
    const rnd = (n: number) => { seed = Math.imul(seed, 1103515245) + 12345 | 0; return (seed >>> 8) % n; };
    const ids = [B.DIRT, B.GLASS, ITEM.POKEBOLA, ITEM.CAPSULA_CENTELHA, ITEM.PIC_FER];
    for (const { p } of players) p.inventory = Array.from({ length: 36 }, () => { const id = ids[rnd(5)]; return mkStack(id, 1 + rnd(maxStack(id))); });
    const chest = () => players[0].p.container?.parts.flat() ?? [];
    const all = () => [...players.flatMap(({ p }) => [...p.inventory, p.offhand, ...p.craftGrid, p.cursorItem]), ...chest(), ...drops()];
    const count = () => ids.map(id => all().reduce((n, s) => s.id === id ? n + s.count : n, 0));
    players[0].open(2); players[1].open(3);
    const start = count();
    const modes = ['pickup', 'quickMove', 'swap', 'clone', 'throw', 'drag', 'pickupAll'] as const;
    for (let i = 0; i < 6000; i++) {
      const j = players[rnd(2)];
      const at = () => { const region = [0, 1, 3, 3][rnd(4)]; return { region, index: rnd([27, 9, 0, 54][region]) }; };
      const mode = modes[rnd(7)];
      j.act({ mode, ...(mode === 'drag' ? {} : at()), button: mode === 'swap' ? rnd(9) : rnd(2), slots: Array.from({ length: rnd(8) }, at) });
      if (i % 500 === 499) { j.raw(C2S.INV_CLOSE); j.open(2); players[0].open(3); }
      const now = count();
      if (now.join() !== start.join()) expect(now, `ação ${i}`).toEqual(start);
      if (all().some(s => s.count > maxStack(s.id))) expect.fail(`pilha acima do limite na ação ${i}`);
      for (const e of [...server.ents.entities.values()]) {
        // Recolhe o que caiu, para o baú não esvaziar.
        const rest = addToSlots(players[rnd(2)].p.inventory, mkStack(e.itemId!, e.itemCount!, e.itemDurability));
        if (isEmpty(rest)) server.ents.entities.delete(e.id); else e.itemCount = rest.count;
      }
    }
    expect(players[0].p.container!.parts).toEqual(players[1].p.container!.parts);
  });
});

it('botão do meio seleciona, usa um slot vazio ou troca, sem destruir', () => {
  const inventory = Array.from({ length: 36 }, () => mkStack(B.DIRT, 64));
  inventory[30] = mkStack(B.GLASS, 5);
  expect(pickItem(inventory, 0, B.GLASS, true)).toEqual({ inventory, hotbarSlot: 3, displaced: emptyStack() });
  inventory[8] = mkStack(ITEM.PORTA);
  const door = pickItem(inventory, 0, B.DOOR_O_T, false)!;
  expect([door.inventory[27], door.inventory[8], door.hotbarSlot]).toEqual([mkStack(ITEM.PORTA), mkStack(B.DIRT, 64), 0]);
  expect(pickItem(inventory, 0, B.STONE, false)).toBeUndefined();
  const made = pickItem(inventory, 0, B.STONE, true)!;
  expect([made.inventory[27], made.displaced]).toEqual([mkStack(B.STONE), mkStack(B.DIRT, 64)]);
  inventory[33] = emptyStack();
  expect(pickItem(inventory, 0, B.STONE, true)!.hotbarSlot).toBe(6);
  expect(pickItem(inventory, 0, B.WATER_0, true)).toBeUndefined();
});
