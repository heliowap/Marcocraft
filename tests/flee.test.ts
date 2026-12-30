import { expect, it } from 'vitest';
import { B, MOB, MOBS } from '@marcocraft/shared';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

function meadow(kind: number) {
  const server = new GameServer();
  server.world = { get: () => ({}), has: () => true, lightAt: () => ({ sky: 15, blk: 0 }), getBlock: (_x: number, y: number) => y < 60 ? B.STONE : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const p = newPlayer(1_000_000, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Ana');
  Object.assign(p, { x: 0, y: 60, z: 2 });
  server.playerMap.set(p.id, p);
  const mob = makeEntity(kind, 0, 60, 0);
  mob.health = 100;
  mob.wanderAt = Infinity;
  server.ents.add(mob);
  /** Avança e devolve as velocidades horizontais no chão, passado o recuo do golpe. */
  const run = (ticks: number) => {
    const speeds: number[] = [];
    for (let i = 0; i < ticks; i++) {
      server.ents.tick(++server.tick);
      if (!mob.push) speeds.push(Math.hypot(mob.body.vx, mob.body.vz));
    }
    return speeds;
  };
  return { server, p, mob, run };
}

// Os 12 legados + mobs originais mantêm o comportamento testado aqui; as 1013 espécies novas têm cobertura própria em F3b.
const passive = Object.values(MOBS).filter(d => d.kind < 100 && d.category === 'passive').map(d => d.kind);

it.each(passive)('S-93: a passiva %i ferida por um jogador foge 25% mais rápida e para depois de 5 s', kind => {
  const { server, p, mob, run } = meadow(kind);
  run(20);
  expect(mob.aiState).toBe('idle');
  server.ents.damage(mob, 1, p.id);
  const speeds = run(98);
  expect(mob.aiState).toBe('flee');
  expect(speeds.length).toBeGreaterThan(60);
  for (const v of speeds) expect(v).toBeCloseTo(MOBS[kind].speed * 1.25);
  run(4);
  expect(mob.aiState).not.toBe('flee');
});

it('S-93: outro golpe recomeça a contagem', () => {
  const { server, p, mob, run } = meadow(MOB.BUVANA);
  server.ents.damage(mob, 1, p.id);
  run(80);
  server.ents.damage(mob, 1, p.id);
  run(80);
  expect(mob.aiState).toBe('flee');
});

it('S-93: a domesticada foge de estranhos, não do dono', () => {
  const { server, p, mob, run } = meadow(MOB.BUVANA);
  mob.tameOwner = p.name;
  server.ents.damage(mob, 1, p.id);
  run(5);
  expect([mob.aiState, mob.targetId]).toEqual(['idle', undefined]);
  mob.tameOwner = 'Bia';
  mob.hitWindow = undefined;
  server.ents.damage(mob, 1, p.id);
  run(5);
  expect(mob.aiState).toBe('flee');
});

it('S-93: neutras e hostis não fogem', () => {
  for (const kind of [MOB.LUVAR, MOB.GELURSO, MOB.PORCAO, MOB.ESQUALIDO]) {
    const { server, p, mob, run } = meadow(kind);
    server.ents.damage(mob, 1, p.id);
    run(5);
    expect(mob.aiState).not.toBe('flee');
  }
});
