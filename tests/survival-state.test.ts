import { expect, it } from 'vitest';
import { mkStack, OXYGEN_MAX, Reader, S2C, TICK_RATE, MOB, oxygenForHud, stepBreathing, stepHunger, gainXp, xpForLevel } from '@marcocraft/shared';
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
  // Níveis 0 e 1 custam 7 e 9 (minecraft.wiki/w/Experience#Leveling_up).
  server.addXp(p.id, 14);
  expect([p.level, p.xp]).toEqual([1, 7]);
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

// Totais da tabela de minecraft.wiki/w/Experience#Leveling_up.
it.each([[16, 352], [17, 394], [31, 1507], [32, 1628]])('H-19: chega ao nível %i com %i pontos', (level, total) => {
  expect(gainXp(0, 0, total)).toEqual({ level, xp: 0 });
  expect(gainXp(0, 0, total - 1).level).toBe(level - 1);
});

it('H-19: a morte solta sete pontos por nível, no máximo cem', () => {
  for (const [level, points] of [[3, 21], [40, 100]]) {
    const { server, p } = fixture();
    p.level = level;
    server.damagePlayer(p, 30, 'queda');
    const orbs = [...server.ents.entities.values()].filter(e => e.kind === MOB.XP_ORB);
    expect(orbs.reduce((sum, e) => sum + e.xpValue!, 0)).toBe(points);
  }
});

it('S-85: uma bolha volta a cada quatro ticks', () => {
  let state = { oxygen: 0, drowningTicks: 0 };
  for (let i = 0; i < 4; i++) state = stepBreathing(state, false);
  expect(state.oxygen).toBe(30); // dez bolhas para 300 ticks
});

/** Avança `ticks` e devolve a soma de cura e dano, em PV. */
function live(food: Parameters<typeof stepHunger>[0], health: number, difficulty: 0 | 1 | 2 | 3, ticks: number) {
  let state = food;
  const start = health;
  for (let i = 0; i < ticks; i++) {
    const step = stepHunger(state, health, difficulty);
    state = step.state;
    health += step.heal - step.damage;
  }
  return { state, change: health - start };
}
const rested = { hunger: 20, saturation: 0, exhaustion: 0, foodTicks: 0 };

it('S-76: com fome 18 cura 1 PV a cada 80 ticks e paga com exaustão; com 17 não cura', () => {
  const food = { ...rested, hunger: 18 };
  expect(live(food, 10, 2, 79).change).toBe(0);
  const healed = live(food, 10, 2, 80);
  expect(healed.change).toBe(1);
  expect(healed.state.exhaustion).toBe(6);
  expect(live({ ...rested, hunger: 17 }, 10, 2, 400).change).toBe(0);
});

it('S-76: com fome 20 e saturação cura 1 PV a cada 10 ticks, gastando 1,5 de saturação', () => {
  const { state, change } = live({ ...rested, saturation: 20 }, 1, 2, 40);
  expect(change).toBe(4);
  // 4 PV × 6 de exaustão ÷ 4. A última cobrança ainda está na exaustão.
  expect(20 - state.saturation + state.exhaustion / 4).toBe(6);
});

it('S-77: quatro de exaustão custam um ponto de saturação e, sem ela, um de fome', () => {
  expect(live({ ...rested, saturation: 2, exhaustion: 4 }, 20, 2, 1).state).toMatchObject({ hunger: 20, saturation: 1, exhaustion: 0 });
  expect(live({ ...rested, exhaustion: 4 }, 20, 2, 1).state).toMatchObject({ hunger: 19, exhaustion: 0 });
  expect(live({ ...rested, exhaustion: 4 }, 20, 0, 1).state.hunger).toBe(20);
});

it.each([[1, 10], [2, 1], [3, 0]] as const)('S-78: na dificuldade %i a inanição para em %i PV', (difficulty, floor) => {
  const starving = { ...rested, hunger: 0 };
  expect(live(starving, 20, difficulty, 80).change).toBe(-1);
  expect(20 + live(starving, 20, difficulty, 80 * 20).change).toBe(floor);
});
