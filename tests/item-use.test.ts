import { expect, it } from 'vitest';
import { B, C2S, ITEM, Reader, RECIPES, Writer, REGION, countItem, isCollidable, isEmpty, mkStack, msgWindowAction } from '@blocaria/shared';
import { EntityManager, makeItemDrop } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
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
  server.world = { get: () => ({}), getBlock: get, setBlock: set } as unknown as typeof server.world;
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
  p.x = p.body.x = .8;
  const dig = (x: number) => send(C2S.DIG_START, new Writer().i32(x).i16(65).i32(0));
  set(6, 65, 0, B.STONE);
  set(5, 65, 0, B.STONE);
  dig(6);
  expect(p.digPos).toBeUndefined();
  dig(5);
  expect(p.digPos).toEqual([5, 65, 0, B.STONE]);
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
