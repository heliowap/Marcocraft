import { expect, it, vi } from 'vitest';
import { GameServer } from '../packages/server/src/server';
import { makeEntity } from '../packages/server/src/entities';
import { newPlayer, takeCraftResult } from '../packages/server/src/player';
import { B, ITEM, MOB, RECIPES, mkStack, emptyStack } from '../packages/shared/src/index';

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
  const p = newPlayer(123, null!, 'Treinador');
  const server = Object.assign(Object.create(GameServer.prototype), {
    sendInventory: vi.fn(), sendContainerUpdate: vi.fn(), sendChatTo: vi.fn(),
  });
  const recipe = RECIPES.find(r => r.result === ITEM.POKEBOLA)!;
  p.craftGrid[0] = mkStack(B.DIRT, 2);
  p.inventory[0] = mkStack(B.SAND, 1);
  p.inventory[1] = mkStack(B.COBBLE, 1);
  server.fillCraft(p, recipe);
  expect(p.craftGrid[0]).toEqual(mkStack(B.DIRT, 2));
  expect(p.inventory[0]).toEqual(mkStack(B.SAND, 1));
  expect(takeCraftResult(p)).toBeNull();
  p.inventory[2] = mkStack(ITEM.GRAVETO, 1);
  server.fillCraft(p, recipe);
  expect(takeCraftResult(p)).toEqual(mkStack(ITEM.POKEBOLA, 2));
  expect(takeCraftResult(p)).toBeNull();
  expect(p.inventory.filter(s => s.count)).toEqual([mkStack(B.DIRT, 2)]);
  expect(p.craftGrid.every(s => !s.count)).toBe(true);
});
