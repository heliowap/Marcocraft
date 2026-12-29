import { expect, it, vi } from 'vitest';
import { GameServer } from '../packages/server/src/server';
import { makeEntity } from '../packages/server/src/entities';
import { newPlayer } from '../packages/server/src/player';
import { B, ITEM, MOB, RECIPES, REGION, applyWindowAction, mkStack, emptyStack, type WindowState } from '../packages/shared/src/index';

it('protege capturas e conserva a pilha de bolas, inclusive em tentativas repetidas', () => {
  const p = newPlayer(123, null!, 'Treinador');
  Object.assign(p, { x: 0.5, y: 60, z: 0.5, hotbarSlot: 0 });
  const mob = makeEntity(MOB.PIRRE, 3.5, 60, 0.5);
  const entities = new Map([[mob.id, mob]]);
  let blocked = true;
  const server = Object.assign(Object.create(GameServer.prototype), {
    ents: { entities, byId: (id: number) => entities.get(id) },
    world: { getBlock: (x: number) => blocked && x === 2 ? B.STONE : B.AIR },
    playerMap: new Map(), sendInventory: vi.fn(), sendChatTo: vi.fn(),
  }) as GameServer;
  p.inventory.fill(mkStack(B.STONE, 1));
  p.inventory[27] = mkStack(ITEM.POKEBOLA, 2);
  const attempt = () => server.interactEntity(p, mob.id);
  attempt();
  expect(entities.size).toBe(1);
  blocked = false;
  attempt();
  expect(entities.size).toBe(1);
  p.inventory[0] = emptyStack();
  mob.riderId = 42;
  attempt();
  expect(entities.size).toBe(1);
  mob.riderId = undefined;
  mob.tameOwner = 'Outro';
  attempt();
  expect(entities.size).toBe(1);
  mob.tameOwner = undefined;
  attempt();
  attempt();
  expect(entities.size).toBe(0);
  expect(p.inventory[0]).toEqual(mkStack(ITEM.POKEBOLA, 1));
  expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA + MOB.PIRRE, 1));
  expect(server.sendInventory).toHaveBeenCalledTimes(1);
});

it('fabrica duas bolas em sobrevivência sem perder materiais ao trocar a receita', () => {
  const recipe = RECIPES.find(r => r.result === ITEM.POKEBOLA)!;
  const inventory = Array.from({ length: 36 }, emptyStack);
  inventory[0] = mkStack(B.SAND, 1);
  inventory[1] = mkStack(B.COBBLE, 1);
  let w: WindowState = { kind: 'inventory', inventory, armor: [], offhand: emptyStack(), storage: [], cursor: emptyStack(),
    grid: [mkStack(B.DIRT, 2), emptyStack(), emptyStack(), emptyStack()] };
  const click = (region: number, index: number) =>
    applyWindowAction(w, { mode: 'pickup', region, index, button: 0 }, false).state;
  expect(click(REGION.RECIPE, recipe.id)).toBe(w);
  expect(click(REGION.RESULT, 0)).toBe(w);
  w = { ...w, inventory: w.inventory.with(2, mkStack(ITEM.GRAVETO, 1)) };
  w = click(REGION.RECIPE, recipe.id);
  w = click(REGION.RESULT, 0);
  expect(w.cursor).toEqual(mkStack(ITEM.POKEBOLA, 2));
  expect(click(REGION.RESULT, 0)).toBe(w);
  expect(w.inventory.filter(s => s.count)).toEqual([mkStack(B.DIRT, 2)]);
  expect(w.grid.every(s => !s.count)).toBe(true);
});

it('não monta através de parede', () => {
  const server = new GameServer();
  let wall: number = B.STONE;
  server.world = { get: () => ({}), getBlock: (x: number, y: number) => y < 60 || (x === 2 && y < 63) ? wall : B.AIR } as unknown as typeof server.world;
  const mob = makeEntity(MOB.PIRRE, 4.5, 60, 0.5);
  server.ents = { byId: () => mob } as unknown as typeof server.ents;
  const p = newPlayer(123, null!, 'Treinador');
  Object.assign(p, { x: 0.5, y: 60, z: 0.5 });
  server.playerMap.set(p.id, p);
  expect(server.mountPlayer(p, mob.id)).toContain('bloco entre você');
  expect([p.mountId, mob.riderId]).toEqual([undefined, undefined]);
  wall = B.AIR;
  expect(server.mountPlayer(p, mob.id)).toBe('Montaria pronta.');
});
