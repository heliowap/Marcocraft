import { expect, it } from 'vitest';
import { B, C2S, ITEM, PROTOCOL_VERSION, REGION, Reader, RECIPES, S2C, Writer, countItem, isEmpty, mkStack, msgWindowAction } from '@marcocraft/shared';
import { GameServer } from '../packages/server/src/server';
import { EntityManager } from '../packages/server/src/entities';
import type { ServerPlayer } from '../packages/server/src/player';

function fixture() {
  const server = new GameServer();
  server.world = { saveAll: () => () => {}, get: () => ({}), getBlock: (_x: number, y: number) => y === 79 ? B.WORKBENCH : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  server.cfg = { seed: 0, viewDistance: 2, maxPlayers: 4, motd: '' } as typeof server.cfg;
  const saved = new Map<string, string>();
  server.db.loadPlayer = name => saved.get(name) ?? null;
  server.db.savePlayer = (name, json) => { saved.set(name, json); };
  server.db.setMeta = () => {};
  server.db.saveEntities = () => {};
  server.db.transaction = write => write();
  const handlers = server as unknown as {
    onHello(ws: ServerPlayer['ws'], reader: Reader): ServerPlayer;
    onLeave(player: ServerPlayer): void;
    onPacket(player: ServerPlayer, op: number, reader: Reader): void;
  };
  const enter = (name: string) => {
    const packets: Uint8Array[] = [];
    const ws = { readyState: 1, OPEN: 1, send: (data: Uint8Array) => packets.push(data) } as unknown as ServerPlayer['ws'];
    const p = handlers.onHello(ws, new Reader(new Writer().u8(PROTOCOL_VERSION).str(name).out()));
    return { p, packets };
  };
  const receive = (p: ServerPlayer, op: number, body = new Writer()) => handlers.onPacket(p, op, new Reader(body.out()));
  return { server, enter, leave: (p: ServerPlayer) => handlers.onLeave(p), receive };
}

it('recupera cursor e grade ao reconectar e solta o excedente uma vez', () => {
  const { server, enter, leave } = fixture();
  const { p } = enter('Jogador');
  p.inventory = Array.from({ length: 36 }, () => mkStack(B.STONE, 64));
  p.inventory[0] = mkStack(B.STONE, 63);
  p.cursorItem = mkStack(B.STONE, 2);
  p.craftGrid[0] = mkStack(B.DIRT, 3);
  p.craftResult = mkStack(B.WORKBENCH, 1);
  leave(p);

  const resumed = enter('Jogador').p;
  expect(countItem(resumed.inventory, B.STONE)).toBe(36 * 64);
  expect(resumed.craftGrid.every(isEmpty) && isEmpty(resumed.cursorItem)).toBe(true);
  expect([...server.ents.entities.values()].map(e => [e.itemId, e.itemCount])).toEqual([[B.STONE, 1], [B.DIRT, 3]]);
  leave(resumed);
  enter('Jogador');
  expect(server.ents.entities.size).toBe(2);
});

it('devolve materiais ao abrir bancada e ao fechar bancada ou grade pessoal', () => {
  const { server, enter, receive } = fixture();
  const { p } = enter('Jogador');
  const x = Math.floor(p.x), y = Math.floor(p.y) - 1, z = Math.floor(p.z);
  p.craftGrid[0] = mkStack(B.DIRT, 2);
  p.cursorItem = mkStack(B.STONE, 3);
  server.useBlock(p, x, y, z);
  expect(countItem(p.inventory, B.DIRT)).toBe(2);
  expect(countItem(p.inventory, B.STONE)).toBe(3);
  expect(p.container?.parts[0]).toBe(p.craftGrid);
  p.craftGrid[8] = mkStack(B.DIRT, 5);
  p.cursorItem = mkStack(B.STONE, 7);
  receive(p, C2S.INV_CLOSE);
  expect(countItem(p.inventory, B.DIRT)).toBe(7);
  expect(countItem(p.inventory, B.STONE)).toBe(10);
  expect(p.container).toBeUndefined();
  expect(p.craftGrid).toHaveLength(4);
  p.craftGrid[3] = mkStack(B.DIRT, 11);
  p.cursorItem = mkStack(B.STONE, 13);
  receive(p, C2S.INV_CLOSE);
  receive(p, C2S.INV_CLOSE);
  expect(countItem(p.inventory, B.DIRT)).toBe(18);
  expect(countItem(p.inventory, B.STONE)).toBe(23);
});

it('envia resultado pela bancada e mantém privadas as grades de dois jogadores', () => {
  const { server, enter, receive } = fixture();
  const a = enter('A'), b = enter('B');
  const x = Math.floor(a.p.x), y = Math.floor(a.p.y) - 1, z = Math.floor(a.p.z);
  server.useBlock(a.p, x, y, z);
  server.useBlock(b.p, x, y, z);
  a.p.inventory[0] = mkStack(B.COBBLE, 3);
  a.p.inventory[1] = mkStack(ITEM.GRAVETO, 2);
  a.p.hotbarSlot = 7;
  b.packets.length = 0;
  const recipe = RECIPES.find(r => r.result === ITEM.PIC_PED)!;
  const act = (mode: 'pickup' | 'quickMove', region: number, index: number) => {
    const w = new Writer();
    msgWindowAction(w, 0, { mode, region, index, button: 0 });
    receive(a.p, C2S.WINDOW_ACTION, w);
  };
  act('pickup', REGION.RECIPE, recipe.id);
  expect(a.p.container?.parts[0]).toBe(a.p.craftGrid);
  expect(b.p.craftGrid.every(isEmpty)).toBe(true);
  expect(b.packets).toHaveLength(0);

  const packet = (op: number) => new Reader(a.packets.filter(p => p[0] === op).at(-1)!.subarray(1));
  const inv = packet(S2C.INVENTORY);
  for (let i = 0; i < 47; i++) inv.stack(); // 36 + 4 + offhand + cursor + 4 + resultado
  expect(inv.u8()).toBe(7);
  expect(inv.remaining).toBe(0);

  const update = packet(S2C.CONTAINER_UPDATE);
  expect(update.u8()).toBe(10);
  expect(Array.from({ length: 9 }, () => update.stack().id)).toEqual(recipe.pattern);
  expect(update.stack().id).toBe(ITEM.PIC_PED);
  expect(update.remaining).toBe(0);

  act('quickMove', REGION.STORAGE, 9);
  act('quickMove', REGION.STORAGE, 9);
  expect(countItem(a.p.inventory, ITEM.PIC_PED)).toBe(1);
  expect(a.p.craftGrid.every(isEmpty)).toBe(true);
  expect(b.packets).toHaveLength(0);
});

it('derruba materiais temporários ao morrer e descarta a prévia da receita', () => {
  const { server, enter } = fixture();
  const { p } = enter('Jogador');
  p.craftGrid[0] = mkStack(B.DIRT, 2);
  p.cursorItem = mkStack(B.STONE, 3);
  p.craftResult = mkStack(B.WORKBENCH, 1);
  server.damagePlayer(p, 30, 'teste');
  expect(p.dead).toBe(true);
  expect(p.craftGrid.every(isEmpty) && isEmpty(p.cursorItem) && isEmpty(p.craftResult)).toBe(true);
  expect([...server.ents.entities.values()].map(e => [e.itemId, e.itemCount])).toEqual([[B.STONE, 3], [B.DIRT, 2]]);
});
