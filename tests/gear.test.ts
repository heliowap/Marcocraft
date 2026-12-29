import { expect, it } from 'vitest';
import { B, C2S, ITEM, MOB, Reader, RECIPES, REGION, Writer, findRecipe, msgWindowAction, itemDef, mkStack, attackStrength, rayAABB, entityAABB } from '@marcocraft/shared';
import { EntityManager, makeEntity, type Entity } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

const equipment = [ITEM.PIC_VEIO, ITEM.MACH_CUNHA, ITEM.PA_FENDA, ITEM.LAMINA_MARE,
  ITEM.MALHO_BRASA, ITEM.PROPULSOR_CENTELHAS, ITEM.CAPSULA_CENTELHA];

it.each(equipment)('registra a receita original e consome seus ingredientes (%i)', id => {
  const recipe = RECIPES.find(r => r.result === id)!;
  const size = recipe.needsTable ? 3 : 2;
  const pattern = Array.from({ length: size * size }, (_, i) => recipe.pattern[i] ?? 0);
  expect(findRecipe(pattern, size, size)?.result).toBe(id);
  const { server, p, send } = fixture();
  if (recipe.needsTable) {
    p.craftGrid = Array.from({ length: 9 }, () => mkStack(0, 0));
    p.container = { kind: 'workbench', x: 0, y: 63, z: 0, slots: p.craftGrid };
  }
  recipe.pattern.filter(Boolean).forEach((material, i) => { p.inventory[i] = mkStack(material); });
  const act = (mode: 'pickup' | 'quickMove', region: number, index: number) => {
    const w = new Writer();
    msgWindowAction(w, 0, { mode, region, index, button: 0 });
    send(C2S.WINDOW_ACTION, w);
  };
  act('pickup', REGION.RECIPE, recipe.id);
  expect(p.craftResult.id).toBe(id);
  if (recipe.needsTable) act('quickMove', REGION.STORAGE, 9); else act('quickMove', REGION.RESULT, 0);
  expect(p.inventory.filter(s => s.count)).toEqual([mkStack(id, recipe.resultCount)]);
  expect(p.craftGrid.every(s => s.count === 0)).toBe(true);
  expect(server.ents.entities.size).toBe(0);
});

function fixture() {
  const server = new GameServer();
  server.cfg = { pvp: true } as typeof server.cfg;
  let wall = false;
  server.world = { get: () => ({}), has: () => true, getBlock: (x: number, y: number) =>
    y < 64 || (wall && x === 2 && y < 68) ? B.STONE : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1000, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Atirador');
  p.y = p.body.y = 64;
  p.yaw = -Math.PI / 2;
  server.playerMap.set(p.id, p);
  const handler = server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void };
  const send = (op: number, packet: Writer) => handler.onPacket(p, op, new Reader(packet.out()));
  const shoot = () => send(C2S.USE_ITEM, new Writer().i32(0).i16(0).i32(0).u8(255));
  const projectile = () => [...server.ents.entities.values()].find(e => !e.dead && e.kind === MOB.ARROW);
  const untilImpact = (e: Entity) => {
    const arrows = server.ents as unknown as { tickArrow(e: Entity): void };
    for (let i = 0; i < 15 && !e.dead; i++) arrows.tickArrow(e);
  };
  return { server, p, send, shoot, projectile, untilImpact, raiseWall: () => { wall = true; } };
}

it('dispara em direção à mira, limita cadência, consome cápsulas e para na parede', () => {
  const { server, p, shoot, projectile, untilImpact, raiseWall } = fixture();
  const spec = itemDef(ITEM.PROPULSOR_CENTELHAS)!.ranged!;
  p.inventory[27] = mkStack(ITEM.PROPULSOR_CENTELHAS, 1, 2);
  shoot();
  expect(projectile()).toBeUndefined();

  server.tick += spec.cooldownTicks;
  p.inventory[0] = mkStack(spec.ammo, 2);
  const mob = makeEntity(MOB.BUVANA, 5.5, 64.4, 0.5);
  server.ents.add(mob);
  shoot();
  const first = projectile()!;
  expect(first.vx).toBeCloseTo(spec.speed);
  expect(first.vz).toBeCloseTo(0);
  shoot();
  expect(p.inventory[0].count).toBe(1);
  expect(p.inventory[27].durability).toBe(1);
  untilImpact(first);
  expect(mob.health).toBe(mob.def!.health - spec.damage);
  expect(first.dead).toBe(true);

  server.tick += spec.cooldownTicks;
  raiseWall();
  shoot();
  const second = projectile()!;
  untilImpact(second);
  expect(second.dead).toBe(true);
  expect(second.x).toBeCloseTo(2);
  expect(mob.health).toBe(mob.def!.health - spec.damage);
  expect(p.inventory[0].count).toBe(0);
  expect(p.inventory[27].count).toBe(0);
});

it('respeita PVP ao mirar em outro jogador', () => {
  const { server, p, shoot, projectile, untilImpact } = fixture();
  const target = newPlayer(1001, p.ws, 'Segundo');
  target.x = target.body.x = 4.5;
  target.y = target.body.y = 64;
  server.playerMap.set(target.id, target);
  p.inventory[27] = mkStack(ITEM.PROPULSOR_CENTELHAS);
  p.inventory[0] = mkStack(ITEM.CAPSULA_CENTELHA, 2);
  server.cfg.pvp = false;
  shoot();
  const protectedShot = projectile()!;
  untilImpact(protectedShot);
  expect(target.health).toBe(20);
  protectedShot.dead = true;

  server.tick += itemDef(ITEM.PROPULSOR_CENTELHAS)!.ranged!.cooldownTicks;
  server.cfg.pvp = true;
  shoot();
  untilImpact(projectile()!);
  expect(target.health).toBe(15);
});

it('S-40: usa a caixa da Criatura e limita o raio ao primeiro obstáculo', () => {
  const mob = makeEntity(MOB.GELURSO, 2, 64, 0.5);
  const box = entityAABB(mob);
  const d = 2 - mob.width / 2;
  expect(rayAABB(0, 64, .5, 1, 0, 0, box, d)).toBeCloseTo(d);
  expect(rayAABB(0, 64, .5, 1, 0, 0, box, d - .01)).toBe(Infinity);
  expect(rayAABB(0, 64 + mob.height + .01, .5, 1, 0, 0, box, 5)).toBe(Infinity);
  expect(rayAABB(2, 64, .5, -1, 0, 0, box, 5)).toBe(0);
});

it.each([[ITEM.LAMINA_MARE, 8], [ITEM.MALHO_BRASA, 19]])('S-63: Carga de ataque do item %i', (id, ticks) => {
  expect(attackStrength(0, id)).toBe(0);
  expect(attackStrength(ticks - 1, id)).toBeLessThan(1);
  expect(attackStrength(ticks, id)).toBe(1);
  expect(attackStrength(ticks + 1, id)).toBe(1);
});

it('S-64/S-72: o golpe adiantado do malho é mais fraco e gasta durabilidade', () => {
  const { server, p, send } = fixture();
  const malho = itemDef(ITEM.MALHO_BRASA)!;
  p.inventory[27] = mkStack(malho.id, 1, 3);
  const first = makeEntity(MOB.GELURSO, 2, 64, 0.5);
  const second = makeEntity(MOB.GELURSO, 3, 64, 0.5);
  server.ents.add(first);
  server.ents.add(second);
  const hit = (e: Entity) => send(C2S.ATTACK, new Writer().u32(e.id));
  hit(first);
  hit(second);
  expect(first.health).toBe(first.def!.health - malho.damage!);
  expect(second.health).toBeCloseTo(second.def!.health - 2, 1);
  expect(p.inventory[27].durability).toBe(1);
  server.tick += malho.meleeCooldownTicks!;
  hit(second);
  expect(second.health).toBeCloseTo(second.def!.health - 2 - malho.damage!, 1);
  expect(p.inventory[27].count).toBe(0);
});

it('S-70: PvP só aplica a diferença do golpe maior e trocar de arma reinicia a carga', () => {
  const { server, p } = fixture();
  const target = newPlayer(1001, p.ws, 'Segundo');
  target.x = target.body.x = 2;
  target.y = target.body.y = 64;
  server.playerMap.set(target.id, target);
  server.attackEntity(p, target.id);
  server.attackEntity(p, target.id);
  expect(target.health).toBe(19);
  server.tick += 2;
  p.inventory[27] = mkStack(ITEM.MALHO_BRASA);
  server.attackEntity(p, target.id);
  expect(target.health).toBe(18);
  expect(target.body.vx).toBeGreaterThan(0);
});

it('S-68: a IA não descarta o recuo antes da física', () => {
  const { server, p } = fixture();
  const mob = makeEntity(MOB.GELURSO, 2, 64, .5);
  mob.wanderAt = 100;
  mob.body.onGround = true;
  server.ents.add(mob);
  server.attackEntity(p, mob.id);
  server.ents.tick(++server.tick);
  expect(mob.x).toBeCloseTo(2.4); // 0,4 bloco/tick
  expect(mob.y).toBeGreaterThan(64);
});

it.each([
  { mode: 0, held: 0, limit: 3 }, { mode: 0, held: ITEM.ESP_PED, limit: 3 },
  { mode: 1, held: 0, limit: 3 }, { mode: 1, held: ITEM.ESP_PED, limit: 5 },
] as const)('S-39: Alcance $limit até a superfície da caixa no modo $mode com item $held', ({ mode, held, limit }) => {
  const { server, p } = fixture();
  p.gamemode = mode;
  p.inventory[27] = mkStack(held, held ? 1 : 0);
  const mob = makeEntity(MOB.GELURSO, 2, 64.5, .5);
  server.ents.add(mob);
  mob.x = mob.body.x = p.x + limit + mob.width / 2 + .05;
  server.attackEntity(p, mob.id);
  expect(mob.health).toBe(mob.def!.health);
  mob.x = mob.body.x = p.x + limit + mob.width / 2;
  server.attackEntity(p, mob.id);
  expect(mob.health).toBeLessThan(mob.def!.health);
});
