import { afterEach, expect, it, vi } from 'vitest';
import { B, MOB, type MobKind } from '@marcocraft/shared';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { GM, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

afterEach(() => { vi.restoreAllMocks(); });

function field() {
  const server = new GameServer();
  let wall = false;
  server.world = { get: () => ({}), has: () => true, lightAt: () => ({ sky: 15, blk: 0 }),
    getBlock: (x: number, y: number) => y < 60 || (wall && x === 3) ? B.STONE : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const enter = (name: string, x: number, z = 0) => {
    const p = newPlayer(1_000_000 + server.playerMap.size, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], name);
    Object.assign(p, { x, y: 60, z }); Object.assign(p.body, { x, y: 60, z });
    server.playerMap.set(p.id, p);
    return p;
  };
  const spawn = (kind: MobKind, x: number, z = 0, y = 60) => {
    const e = makeEntity(kind, x, y, z);
    e.health = 100; e.wanderAt = Infinity;
    server.ents.add(e);
    return e;
  };
  const run = (ticks: number) => { for (let i = 0; i < ticks; i++) server.ents.tick(++server.tick); };
  const hit = (e: { id: number }, p: ServerPlayer, amount = 1) => server.damageEntity(e.id, amount, p.id, 'golpe');
  return { server, ana: enter('Ana', 2), enter, spawn, run, hit, raiseWall: () => { wall = true; } };
}
const neutral = [MOB.LUVAR, MOB.GELURSO, MOB.PORCAO];

it.each(neutral)('S-94: a neutra %i só ataca o jogador depois de atingida', kind => {
  const { ana, spawn, run, hit } = field();
  const mob = spawn(kind, 0);
  run(40);
  expect([mob.aiState, ana.health]).toEqual(['idle', 20]);
  hit(mob, ana);
  run(100);
  expect(mob.aiState).toBe('chase');
  expect(ana.health).toBeLessThan(20);
});

it.each(neutral)('S-94: a neutra %i não reage no Pacífico, no Criativo nem a Espectador', kind => {
  for (const setup of [
    ({ server }: ReturnType<typeof field>) => { server.difficulty = 0; },
    ({ ana }: ReturnType<typeof field>) => { ana.gamemode = GM.CRIATIVO; },
    ({ ana }: ReturnType<typeof field>) => { ana.gamemode = GM.ESPECTADOR; },
  ]) {
    for (const before of [true, false]) {
      const f = field(), mob = f.spawn(kind, 0);
      if (before) setup(f);
      f.hit(mob, f.ana);
      if (!before) { f.run(5); expect(mob.targetId).toBe(f.ana.id); setup(f); }
      f.run(5);
      expect([mob.targetId, mob.aiState === 'chase']).toEqual([undefined, false]);
    }
  }
});

it('S-94: esquece quem morre ou sai, mesmo que volte', () => {
  for (const leave of [
    (f: ReturnType<typeof field>) => { f.ana.dead = true; f.run(2); f.ana.dead = false; f.ana.health = 20; },
    (f: ReturnType<typeof field>) => { f.server.playerMap.delete(f.ana.id); f.run(2); f.server.playerMap.set(f.ana.id, f.ana); },
  ]) {
    const f = field(), mob = f.spawn(MOB.LUVAR, 0);
    f.enter('Bia', 3); // com alguém por perto, o mundo continua
    f.hit(mob, f.ana); f.run(5);
    expect(mob.aiState).toBe('chase');
    leave(f);
    f.run(5);
    expect(mob.targetId).toBeUndefined();
    expect(mob.aiState).not.toBe('chase');
  }
});

it('S-94: longe do alvo, para na hora e perdoa entre 20 e 40 s; antes disso, volta a atacar', () => {
  const { ana, enter, spawn, run, hit } = field();
  const mob = spawn(MOB.PORCAO, 0);
  enter('Bia', 3); // com alguém por perto, o mundo continua
  hit(mob, ana); run(5);
  ana.x = 60;
  run(2);
  expect(mob.aiState).not.toBe('chase');
  run(380);
  ana.x = mob.x + 5; ana.z = mob.z;
  run(3);
  expect(mob.aiState).toBe('chase');
  ana.x = 300;
  run(812);
  expect(mob.targetId).toBeUndefined();
});

it('S-94: com o alvo à vista a raiva não acaba; atrás de uma parede, acaba', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  for (const hidden of [false, true]) {
    const f = field(), mob = f.spawn(MOB.GELURSO, 0);
    f.ana.x = 8; f.ana.health = 1e6;
    f.hit(mob, f.ana);
    if (hidden) f.raiseWall();
    f.run(500);
    expect(mob.targetId).toBe(hidden ? undefined : f.ana.id);
  }
});

it('S-94: o Luvar chama os outros num raio de 16 blocos, menos os sentados e os do agressor', () => {
  const { ana, spawn, run, hit } = field();
  const hurt = spawn(MOB.LUVAR, 0), near = spawn(MOB.LUVAR, -15, 15), far = spawn(MOB.LUVAR, -18), high = spawn(MOB.LUVAR, 0, 5, 72);
  const hers = spawn(MOB.LUVAR, 1, 3), sitting = spawn(MOB.LUVAR, 1, -3), tamed = spawn(MOB.LUVAR, 3, 3), other = spawn(MOB.GELURSO, 3, -3);
  hers.tameOwner = 'Ana'; sitting.tameOwner = tamed.tameOwner = 'Bia'; sitting.aiState = 'sit';
  hit(hurt, ana);
  expect([hurt, near, tamed].map(e => e.targetId)).toEqual([ana.id, ana.id, ana.id]);
  expect([far, high, hers, sitting, other].map(e => e.targetId)).toEqual(Array(5).fill(undefined));
  run(5);
  expect(near.aiState).toBe('chase');
});

it('S-94: morta no primeiro golpe, não avisa o grupo; o Gelurso nunca avisa', () => {
  const { ana, spawn, hit } = field();
  const [victim, mate, bear, otherBear] = [spawn(MOB.LUVAR, 0), spawn(MOB.LUVAR, 1), spawn(MOB.GELURSO, 0), spawn(MOB.GELURSO, 1)];
  hit(victim, ana, 1000);
  hit(bear, ana);
  expect([mate.targetId, bear.targetId, otherBear.targetId]).toEqual([undefined, ana.id, undefined]);
});

it('S-94: o Porção chama a até 33 blocos e repete o chamado enquanto vê o alvo', () => {
  const { ana, spawn, run, hit } = field();
  const hurt = spawn(MOB.PORCAO, 0), near = spawn(MOB.PORCAO, -32);
  ana.health = 1e6;
  hit(hurt, ana);
  expect(near.targetId).toBe(ana.id);
  const late = spawn(MOB.PORCAO, -20);
  run(70);
  expect(late.targetId).toBeUndefined();
  run(80);
  expect(late.targetId).toBe(ana.id);
});

it('S-94: o Luvar domesticado nunca se volta contra o dono', () => {
  const { ana, enter, spawn, run, hit } = field();
  const pet = spawn(MOB.LUVAR, 0), pack = spawn(MOB.LUVAR, -3);
  pet.tameOwner = 'Ana';
  hit(pet, ana); run(5);
  expect([pet.targetId, pack.targetId]).toEqual([undefined, undefined]);
  // Domesticado no meio da briga.
  hit(pack, ana); run(5);
  expect(pack.targetId).toBe(ana.id);
  expect(pet.targetId).toBeUndefined();
  pack.tameOwner = 'Ana';
  run(5);
  expect(pack.targetId).toBeUndefined();
  // De um estranho ele se defende.
  const bia = enter('Bia', -2);
  pet.hitWindow = undefined;
  hit(pet, bia); run(5);
  expect(pet.targetId).toBe(bia.id);
});

it('S-94: quem sobe numa torre continua sendo perseguido', () => {
  const { ana, spawn, run, hit } = field();
  const mob = spawn(MOB.GELURSO, 0);
  ana.y = ana.body.y = 72;
  hit(mob, ana);
  run(100);
  expect([mob.aiState, mob.targetId]).toEqual(['chase', ana.id]);
});
