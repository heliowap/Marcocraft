import { expect, it } from 'vitest';
import { B, C2S, ITEM, MOB, Reader, S2C, RECIPES, Writer, REGION, countItem, isCollidable, isEmpty, mkStack, msgWindowAction } from '@marcocraft/shared';
import { EntityManager, makeEntity, makeItemDrop } from '../packages/server/src/entities';
import { KEY, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

function fixture() {
  const server = new GameServer();
  const edited = new Map<string, number>();
  const get = (x: number, y: number, z: number) => edited.get(`${x},${y},${z}`) ?? (y < 64 ? B.STONE : B.AIR);
  const set = (x: number, y: number, z: number, id: number) => {
    if (get(x, y, z) === id) return false;
    edited.set(`${x},${y},${z}`, id);
    return true;
  };
  server.world = { get: () => ({}), has: () => true, getBlock: get, setBlock: set, breakAttached: () => [] } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Jogador');
  p.y = p.body.y = 64;
  server.playerMap.set(p.id, p);
  const handler = server as unknown as {
    onPacket(p: ServerPlayer, op: number, r: Reader): void;
    tickPlayer(p: ServerPlayer): void;
  };
  const advance = (n: number) => {
    for (let i = 0; i < n; i++) { server.tick++; handler.tickPlayer(p); }
  };
  const send = (op: number, body: Writer) => handler.onPacket(p, op, new Reader(body.out()));
  const click = (region: number, index: number, button = 0) => {
    const w = new Writer();
    msgWindowAction(w, 0, { mode: 'pickup', region, index, button });
    send(C2S.WINDOW_ACTION, w);
  };
  const at = (op: number, x: number, y: number, z: number, face: number) =>
    send(op, new Writer().i32(x).i16(y).i32(z).u8(face));
  const use = (x: number, y: number, z: number, face: number) => at(C2S.USE_ITEM, x, y, z, face);
  const place = (x: number, y: number, z: number) => at(C2S.PLACE_BLOCK, x, y, z, 1);
  return { server, p, get, set, send, click, use, place, advance };
}

it('S-38: mede o Alcance de mineração dos olhos até a face mais próxima', () => {
  const { p, send, set } = fixture();
  const dig = (x: number) => send(C2S.DIG_START, new Writer().i32(x).i16(65).i32(0));
  set(5, 65, 0, B.STONE);
  p.x = p.body.x = .45; // face a 4,55
  dig(5);
  expect(p.digPos).toBeUndefined();
  p.x = p.body.x = .5; // face a 4,5
  dig(5);
  expect(p.digPos).toEqual([5, 65, 0, B.STONE]);
});

// Alcance no toque do Bedrock: 6, e 12 no Criativo (minecraft.wiki/w/Breaking#Reach).
const settings = (...bytes: number[]) => bytes.reduce((w, byte) => w.u8(byte), new Writer());

it('M-27: quem joga por toque minera a 6 blocos; sem o aviso, continua a 4,5', () => {
  const { p, send, set } = fixture();
  set(7, 65, 0, B.STONE);
  const digFrom = (x: number) => {
    p.x = p.body.x = x;
    p.digPos = undefined;
    send(C2S.DIG_START, new Writer().i32(7).i16(65).i32(0));
    return p.digPos !== undefined;
  };
  expect(digFrom(1)).toBe(false);
  send(C2S.SET_SETTINGS, settings(8)); // cliente antigo: só a distância de visão
  expect(digFrom(1)).toBe(false);
  send(C2S.SET_SETTINGS, settings(8, 1));
  expect(p.viewDist).toBe(8);
  expect(digFrom(1)).toBe(true);
  expect(digFrom(.95)).toBe(false);
  send(C2S.SET_SETTINGS, settings(8, 0)); // voltou ao mouse
  expect(digFrom(1)).toBe(false);
});

it('M-27: no Criativo por toque, quebra, coloca e abre a 12 blocos, e a Janela continua aberta', () => {
  const { server, p, get, set, send, place } = fixture();
  p.gamemode = 1;
  p.x = p.body.x = 1;
  p.inventory[27] = mkStack(B.STONE, 4);
  const wall = (z: number) => { set(13, 65, z, B.STONE); return new Writer().i32(13).i16(65).i32(z); };
  send(C2S.BREAK_BLOCK, wall(0));
  expect(get(13, 65, 0)).toBe(B.STONE);
  send(C2S.SET_SETTINGS, settings(8, 1));
  place(13, 65, 0);
  expect(get(13, 66, 0)).toBe(B.STONE);
  send(C2S.BREAK_BLOCK, wall(0));
  expect(get(13, 65, 0)).toBe(B.AIR);

  set(12, 65, 0, B.WORKBENCH);
  server.useBlock(p, 12, 65, 0);
  (server as unknown as { closeStaleWindows(): void }).closeStaleWindows();
  expect(p.container).toMatchObject({ kind: 'workbench', x: 12 });
});

it('avisa quem minerava quando o servidor desiste, e não quando o bloco quebra', () => {
  const { p, send, set, advance } = fixture();
  const aborted: number[][] = [];
  p.ws.send = ((data: Uint8Array) => {
    const r = new Reader(data.subarray(1));
    if (data[0] === S2C.DIG_ABORT) aborted.push([r.i32(), r.i16(), r.i32()]);
  }) as typeof p.ws.send;
  const dig = () => { set(2, 65, 0, B.DIRT); send(C2S.DIG_START, new Writer().i32(2).i16(65).i32(0)); };
  dig();
  advance(60);
  expect([p.digPos, aborted]).toEqual([undefined, []]);
  dig();
  advance(2);
  p.x = p.body.x = -20;
  advance(2);
  expect([p.digPos, aborted]).toEqual([undefined, [[2, 65, 0]]]);
});

it('S-73: fabrica pão, equipa na Barra rápida e come após 32 ticks sem interrupção', () => {
  const { p, send, click, use, advance } = fixture();
  const bread = RECIPES.find(recipe => recipe.name === 'Pão')!;
  p.inventory[0] = mkStack(ITEM.TRIGO, 3);
  click(REGION.RECIPE, bread.id);
  click(REGION.RESULT, 0); // o pão fica no Cursor
  expect(countItem(p.inventory, ITEM.TRIGO)).toBe(0);
  click(REGION.HOTBAR, 5);
  p.hotbarSlot = 5; // o slot ativo é do cliente e chega em INPUT
  use(0, 64, 0, 255);
  expect(p.inventory[32].id).toBe(bread.result);
  p.hunger = 12;
  use(0, 64, 0, 255);
  advance(31);
  expect(p.hunger).toBe(12);
  send(C2S.USE_STOP, new Writer());
  advance(1);
  expect(p.hunger).toBe(12);
  use(0, 64, 0, 255);
  advance(16);
  use(0, 64, 0, 255);
  advance(15);
  expect(p.hunger).toBe(12);
  advance(1);
  expect(p.hunger).toBe(17);
  expect(isEmpty(p.inventory[32])).toBe(true);
});

it.each([[B.WATER_0, ITEM.BALDE_AGUA], [B.LAVA_0, ITEM.BALDE_LAVA]])('enche e esvazia um balde da pilha para fluido %i', (fluid, filled) => {
  const { p, set, get, use } = fixture();
  p.inventory[27] = mkStack(ITEM.BALDE, 3);
  set(2, 64, 0, fluid);
  set(1, 65, 0, B.STONE);
  use(2, 64, 0, 1);
  expect(get(2, 64, 0)).toBe(fluid);
  expect(p.inventory[27].count).toBe(3);

  set(1, 65, 0, B.AIR);
  use(2, 64, 0, 1);
  expect(get(2, 64, 0)).toBe(B.AIR);
  expect(p.inventory[27].id).toBe(filled);
  expect(countItem(p.inventory, ITEM.BALDE)).toBe(2);

  use(3, 63, 0, 255);
  use(3, 64, 0, 1);
  expect(get(3, 64, 0)).toBe(B.AIR);
  expect(p.inventory[27].id).toBe(filled);
  use(3, 63, 0, 1);
  expect(get(3, 64, 0)).toBe(fluid);
  expect(countItem(p.inventory, ITEM.BALDE)).toBe(3);
});

it('usa a enxada e planta uma semente no topo do bloco arado', () => {
  const { p, set, get, use } = fixture();
  p.inventory[27] = mkStack(ITEM.ENX_PED, 1, 2);
  set(2, 63, 0, B.GRASS);
  set(3, 63, 0, B.WATER_0);
  use(2, 63, 0, 255);
  expect(get(2, 63, 0)).toBe(B.GRASS);
  use(2, 63, 0, 1);
  expect(get(2, 63, 0)).toBe(B.FARMLAND_WET);
  expect(p.inventory[27].durability).toBe(1);

  p.inventory[27] = mkStack(ITEM.SEMENTES, 2);
  use(2, 63, 0, 1);
  expect(get(2, 64, 0)).toBe(B.TRIGO_0);
  expect(p.inventory[27].count).toBe(1);
});

it('coloca uma porta fora do corpo e alterna as duas metades pelo topo', () => {
  const { server, p, get, place } = fixture();
  p.inventory[27] = mkStack(ITEM.PORTA, 1);
  place(0, 63, 0);
  expect(get(0, 64, 0)).toBe(B.AIR);
  expect(p.inventory[27].id).toBe(ITEM.PORTA);
  place(2, 63, 0);
  expect([get(2, 64, 0), get(2, 65, 0)]).toEqual([B.DOOR_C_B, B.DOOR_C_T]);
  expect([get(2, 64, 0), get(2, 65, 0)].every(isCollidable)).toBe(true);
  expect(isEmpty(p.inventory[27])).toBe(true);

  server.useBlock(p, 2, 65, 0);
  expect([get(2, 64, 0), get(2, 65, 0)]).toEqual([B.DOOR_O_B, B.DOOR_O_T]);
  expect([get(2, 64, 0), get(2, 65, 0)].some(isCollidable)).toBe(false);
  p.x = 2.5;
  server.useBlock(p, 2, 65, 0);
  expect(get(2, 64, 0)).toBe(B.DOOR_O_B);
  p.x = 0.5;
  server.useBlock(p, 2, 65, 0);
  expect([get(2, 64, 0), get(2, 65, 0)]).toEqual([B.DOOR_C_B, B.DOOR_C_T]);
});

it('recolhe ferramentas caídas com a mesma durabilidade', () => {
  const { server, p } = fixture();
  const tool = mkStack(ITEM.ENX_PED, 1, 7);
  const drop = makeItemDrop(p.x, p.y + 0.5, p.z, tool);
  drop.pickupDelay = 0;
  server.ents.add(drop);
  server.ents.tick(1);
  expect(drop.dead).toBe(true);
  expect(p.inventory[0]).toEqual(tool);
});

it('acende e apaga uma lâmpada pelo interruptor depois de montar o circuito na barra', () => {
  const { server, p, place, get } = fixture();
  for (const [i, id] of [B.SWITCH, B.CONDUCTOR, B.LAMP].entries()) {
    p.inventory[27] = mkStack(id);
    place(i + 1, 63, 0);
    expect(get(i + 1, 64, 0)).toBe(id);
    expect(isEmpty(p.inventory[27])).toBe(true);
  }
  server.useBlock(p, 1, 64, 0);
  expect(get(3, 64, 0)).toBe(B.LAMP_ON);
  server.useBlock(p, 1, 64, 0);
  expect(get(3, 64, 0)).toBe(B.LAMP);
});

it('S-38: usar bloco obedece ao mesmo Alcance, 4,5 em Sobrevivência e 5 no Criativo', () => {
  const { server, p, set, get } = fixture();
  set(5, 65, 0, B.SWITCH);
  p.x = p.body.x = .2; // face a 4,8
  server.useBlock(p, 5, 65, 0);
  expect(get(5, 65, 0)).toBe(B.SWITCH);
  p.gamemode = 1;
  server.useBlock(p, 5, 65, 0);
  expect(get(5, 65, 0)).toBe(B.SWITCH_ON);
});

it('S-73/S-74: comer desacelera; no Criativo come de barriga cheia e não gasta', () => {
  const { p, use, advance } = fixture();
  p.inventory[27] = mkStack(1402, 2);
  p.hunger = 10;
  p.keys = KEY.FWD | KEY.SPRINT;
  advance(20);
  expect(p.sprinting).toBe(true);
  use(0, 64, 0, 255);
  advance(20);
  expect(p.sprinting).toBe(false);
  expect(p.moved * 20).toBeLessThan(1);
  advance(12);
  expect(p.inventory[27].count).toBe(1);

  p.gamemode = 1;
  p.hunger = 20;
  use(0, 64, 0, 255);
  expect(p.eating).toBeDefined();
  advance(32);
  expect(p.eating).toBeUndefined();
  expect(p.inventory[27].count).toBe(1);
});

it('I-20: item que não foi jogado pode ser recolhido após 10 ticks e dura 5 minutos', () => {
  const { server, p } = fixture();
  server.tick = 50_000;
  const drop = makeItemDrop(p.x, p.y + 0.5, p.z, mkStack(ITEM.CARVAO));
  server.ents.add(drop);
  for (let i = 0; i < 9; i++) server.ents.tick(++server.tick);
  expect(drop.dead).toBe(false);
  server.ents.tick(++server.tick);
  expect(countItem(p.inventory, ITEM.CARVAO)).toBe(1);

  const far = makeItemDrop(p.x + 10, p.y, p.z, mkStack(ITEM.CARVAO));
  server.ents.add(far);
  server.ents.tick(server.tick + 5999);
  expect(server.ents.byId(far.id)).toBe(far);
  server.ents.tick(server.tick + 6000);
  expect(server.ents.byId(far.id)).toBeUndefined();
});

it('Espectador não recolhe itens nem XP, nem tira a vez de quem pode', () => {
  const { server, p } = fixture();
  p.gamemode = 2;
  const item = makeItemDrop(p.x, 64.5, p.z, mkStack(B.DIRT, 3));
  server.ents.add(item);
  server.ents.dropXp(p.x, 65, p.z, 1);
  const tick = (n: number) => { for (let i = 0; i < n; i++) server.ents.tick(++server.tick); };
  const loose = () => [...server.ents.entities.values()].filter(e => !e.dead).length;
  tick(40);
  expect([countItem(p.inventory, B.DIRT), p.xp, loose()]).toEqual([0, 0, 2]);
  const other = newPlayer(2, p.ws, 'Outro');
  other.x = other.body.x = p.x + 1;
  other.y = other.body.y = 64;
  server.playerMap.set(other.id, other);
  tick(40);
  expect([countItem(other.inventory, B.DIRT), other.xp, loose()]).toEqual([3, 1, 0]);
});

it('S-63: quebrar um bloco no Criativo zera a Carga; quebrar o ar não', () => {
  const { server, p, send, set } = fixture();
  p.gamemode = 1;
  p.inventory[27] = mkStack(ITEM.MACH_FER);
  const hit = (block: number) => {
    const mob = makeEntity(MOB.GELURSO, p.x, 64, p.z - 2);
    server.ents.add(mob);
    server.attackEntity(p, mob.id); // o primeiro golpe só marca o início da Carga
    server.tick += 100;
    set(2, 65, 0, block);
    send(C2S.BREAK_BLOCK, new Writer().i32(2).i16(65).i32(0));
    const before = mob.health;
    server.attackEntity(p, mob.id);
    server.ents.entities.delete(mob.id);
    return before - mob.health;
  };
  expect(hit(B.AIR)).toBe(9);
  expect(hit(B.STONE)).toBeLessThan(9 * 0.3); // 20% do dano com a Carga vazia
});
