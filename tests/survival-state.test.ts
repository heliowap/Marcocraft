import { expect, it } from 'vitest';
import { mkStack, OXYGEN_MAX, Reader, S2C, TICK_RATE, oxygenForHud, stepBreathing, xpForLevel } from '@blocaria/shared';
import { GameServer } from '../packages/server/src/server';
import { EntityManager } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';

function fixture() {
  const server = new GameServer();
  server.ents = new EntityManager(server.world, server);
  const packets: Uint8Array[] = [];
  const ws = { readyState: 1, OPEN: 1, send: (data: Uint8Array) => packets.push(data) } as unknown as ServerPlayer['ws'];
  const p = newPlayer(1, ws, 'Ana');
  server.playerMap.set(p.id, p);
  return { server, p, packet: (op: number) => new Reader(packets.find(data => data[0] === op)!.subarray(1)) };
}

it('H-21: morte informa XP e nível zerados e anuncia em texto puro', () => {
  const { server, p, packet } = fixture();
  p.xp = 4;
  p.level = 2;
  server.damagePlayer(p, 30, 'queda');
  expect(packet(S2C.CHAT).str()).toBe('Ana morreu (queda)');
  const xp = packet(S2C.XP);
  expect([xp.u16(), xp.u16()]).toEqual([0, 0]);
});

it('H-19: recolher várias esferas juntas ou separadas preserva o nível e a sobra', () => {
  const { server, p } = fixture();
  server.addXp(p.id, 14);
  expect(p.level).toBe(1);
  expect(p.xp).toBe(7);
  server.addXp(p.id, xpForLevel(p.level) - p.xp);
  expect([p.level, p.xp]).toEqual([2, 0]);
});

it.each(['queda', 'fome', 'afogamento'])('S-82: armadura não reduz %s', cause => {
  const { server, p } = fixture();
  p.armor = [1320, 1321, 1322, 1323].map(id => mkStack(id, 1));
  server.damagePlayer(p, 2, cause);
  expect(p.health).toBe(18);
  server.damagePlayer(p, 2, 'ataque');
  expect(p.health).toBeGreaterThan(16);
});

it('S-83/H-17: afogamento respeita segundos completos sem ar e reinicia ao respirar', () => {
  const { p } = fixture();
  function advance(ticks: number, submerged = true) {
    for (let i = 0; i < ticks; i++) {
      const { oxygen, drowningTicks, damage } = stepBreathing(p, submerged);
      Object.assign(p, { oxygen, drowningTicks });
      p.health -= damage;
    }
  }
  advance(OXYGEN_MAX + TICK_RATE - 1);
  expect(p.oxygen).toBe(0);
  expect(p.health).toBe(20);
  advance(1);
  expect(p.health).toBe(18);
  advance(TICK_RATE + 5);
  expect(p.health).toBe(16);
  advance(1, false);
  advance(p.oxygen + TICK_RATE - 1);
  expect(p.health).toBe(16);
});

it('S-84/H-16: a primeira perda de ar mostra dez bolhas e o último tick ainda mostra uma', () => {
  expect([300, 299, 270, 150, 1, 0].map(oxygenForHud)).toEqual([20, 19, 18, 10, 1, 0]);
});
