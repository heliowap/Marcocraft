import { expect, it } from 'vitest';
import { B, HIT_EFFECT, ITEM, MOB, Reader, S2C, attackStrength, itemDef, meleeAttack, mkStack, reach } from '@marcocraft/shared';
import { EntityManager, makeEntity, type Entity } from '../packages/server/src/entities';
import { KEY, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

// Dano e golpes por segundo: minecraft.wiki/w/Melee_attack#Attack_damage e #Attack_cooldown.
it.each([
  ['espada', [ITEM.ESP_MAD, ITEM.ESP_PED, ITEM.ESP_FER, ITEM.ESP_CRI], [4, 5, 6, 7], [1.6, 1.6, 1.6, 1.6], 1],
  ['machado', [ITEM.MACH_MAD, ITEM.MACH_PED, ITEM.MACH_FER, ITEM.MACH_CRI], [7, 9, 9, 9], [0.8, 0.8, 0.9, 1], 2],
  ['picareta', [ITEM.PIC_MAD, ITEM.PIC_PED, ITEM.PIC_FER, ITEM.PIC_CRI], [2, 3, 4, 5], [1.2, 1.2, 1.2, 1.2], 2],
  ['pá', [ITEM.PA_MAD, ITEM.PA_PED, ITEM.PA_FER, ITEM.PA_CRI], [2.5, 3.5, 4.5, 5.5], [1, 1, 1, 1], 2],
  ['enxada', [ITEM.ENX_MAD, ITEM.ENX_PED, ITEM.ENX_FER, ITEM.ENX_CRI], [1, 1, 1, 1], [1, 2, 3, 4], 2],
] as const)('S-63/S-65: %s', (_name, items, damage, perSecond, wear) => {
  items.forEach((id, i) => {
    const ticks = Math.floor(20 / perSecond[i]);
    expect(meleeAttack(100, id)).toMatchObject({ damage: damage[i], wear });
    expect(attackStrength(ticks - 1, id)).toBeLessThan(1);
    expect(attackStrength(Math.ceil(20 / perSecond[i]), id)).toBe(1);
  });
});

it('S-63: mão vazia carrega em cinco ticks', () => {
  expect(meleeAttack(5, 0).damage).toBe(1);
  expect(attackStrength(4, 0)).toBeCloseTo(0.8);
});

function fixture(held: number = 0) {
  const server = new GameServer();
  server.cfg = { pvp: true } as typeof server.cfg;
  server.world = { get: () => ({}), getBlock: (_x: number, y: number) => y < 64 ? B.STONE : B.AIR } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  const effects: Array<[number, number]> = [], sounds: string[] = [];
  const ws = { readyState: 1, OPEN: 1, send: (data: Uint8Array) => {
    const r = new Reader(data.subarray(1));
    if (data[0] === S2C.SOUND) sounds.push(r.str());
    if (data[0] === S2C.EFFECT) effects.push([r.u8(), r.u32()]);
  } } as unknown as ServerPlayer['ws'];
  const p = newPlayer(1000, ws, 'Ana');
  p.y = p.body.y = 64;
  p.yaw = -Math.PI / 2; // olha para +x
  p.inventory[27] = mkStack(held, held ? 1 : 0);
  server.playerMap.set(p.id, p);
  const spawn = (x: number, z = 0.5, y = 64) => {
    const mob = makeEntity(MOB.GELURSO, x, y, z);
    mob.body.onGround = true;
    server.ents.add(mob);
    return mob;
  };
  const advance = (keys: number, ticks: number) => {
    p.keys = keys;
    for (let i = 0; i < ticks; i++) {
      server.tick++;
      (server as unknown as { tickPlayer(p: ServerPlayer): void }).tickPlayer(p);
    }
  };
  /** Põe a criatura na frente do jogador antes do golpe. */
  const strike = (mob: Entity) => {
    mob.x = mob.body.x = p.x + 2;
    server.attackEntity(p, mob.id);
  };
  const lost = (mob: Entity) => mob.def!.health - mob.health;
  const kinds = () => effects.filter(([effect]) => effect !== 1);
  return { server, p, spawn, advance, strike, lost, kinds, sounds };
}

it('S-66: cair dá 50% a mais; subir não', () => {
  const { p, spawn, advance, strike, lost, kinds } = fixture(ITEM.ESP_FER);
  const rising = spawn(2), falling = spawn(2);
  advance(0, 2);
  advance(KEY.JUMP, 3);
  strike(rising);
  expect(lost(rising)).toBeLessThan(6 * 1.5);
  advance(0, 5);
  expect(p.body.onGround).toBe(false);
  const { damage } = meleeAttack(100, ITEM.ESP_FER);
  advance(KEY.JUMP, 0);
  strike(falling);
  // A segunda pancada veio cedo demais para o crítico.
  expect(kinds().at(-1)![0]).toBe(HIT_EFFECT.weak);
  advance(0, 30);
  advance(KEY.JUMP, 8);
  const before = lost(falling);
  strike(falling);
  expect(lost(falling) - before).toBe(damage * 1.5);
  expect(kinds().at(-1)).toEqual([HIT_EFFECT.crit, falling.id]);
});

it('S-67: a varredura tira 1 PV de quem está a um bloco do alvo e a menos de três do jogador', () => {
  const { spawn, advance, strike, lost, kinds, sounds } = fixture(ITEM.ESP_FER);
  const target = spawn(2), near = spawn(2, 2), far = spawn(6), above = spawn(2, .5, 67);
  advance(0, 5);
  strike(target);
  expect(kinds()[0]).toEqual([HIT_EFFECT.sweep, target.id]);
  expect(sounds).toContain('attack_sweep');
  expect(lost(target)).toBe(6);
  expect(lost(near)).toBe(1);
  expect(lost(far)).toBe(0);
  expect(lost(above)).toBe(0);
});

it('S-67: machado não varre', () => {
  const { spawn, advance, strike, lost } = fixture(ITEM.MACH_FER);
  const target = spawn(2), near = spawn(2, 2);
  advance(0, 5);
  strike(target);
  expect(lost(target)).toBe(9);
  expect(lost(near)).toBe(0);
});

it('S-68: o golpe correndo empurra mais, reduz a velocidade a 60% e só vale uma vez por corrida', () => {
  const { p, spawn, advance, strike, kinds } = fixture();
  const first = spawn(2), second = spawn(2), standing = spawn(2);
  advance(0, 5);
  strike(standing);
  // 0,4 bloco/tick = 8 blocos/s nos dois eixos.
  expect(standing.push!.vx).toBeCloseTo(8);
  expect(standing.body.vy).toBeCloseTo(8);
  advance(KEY.FWD | KEY.SPRINT, 20);
  const { vx } = p.body;
  strike(first);
  expect(kinds().at(-1)![0]).toBe(HIT_EFFECT.knockback);
  // A segunda força, 0,5, entra depois de dividir a primeira por dois: 0,7 bloco/tick.
  expect(first.push!.vx).toBeCloseTo(14);
  expect(first.body.vy).toBeCloseTo(8);
  expect(p.body.vx).toBeCloseTo(vx * 0.6);
  advance(KEY.FWD | KEY.SPRINT, 10);
  strike(second);
  expect(kinds().at(-1)![0]).toBe(HIT_EFFECT.strong);
  advance(0, 5);
  advance(KEY.FWD | KEY.SPRINT, 5);
  strike(first);
  expect(kinds().at(-1)![0]).toBe(HIT_EFFECT.knockback);
});

it('S-72: ferramenta gasta 2 por golpe e espada gasta 1', () => {
  for (const [id, wear] of [[ITEM.ESP_FER, 1], [ITEM.PIC_FER, 2]]) {
    const { p, spawn, strike } = fixture(id);
    strike(spawn(2));
    expect(itemDef(id)!.durability! - p.inventory[27].durability!).toBe(wear);
  }
});

it('M-27: o toque aumenta só o Alcance de bloco; a criatura continua a 3 blocos', () => {
  const { p, server, spawn, lost } = fixture(ITEM.ESP_FER);
  p.touch = true;
  const mob = spawn(5);
  server.attackEntity(p, mob.id);
  expect(lost(mob)).toBe(0);
  mob.x = mob.body.x = 2.5;
  server.attackEntity(p, mob.id);
  expect(lost(mob)).toBeGreaterThan(0);
});

it('S-39: a Pokébola alcança 5 em Sobrevivência sem levar o golpe junto', () => {
  expect(reach(false, ITEM.POKEBOLA)).toMatchObject({ entity: 3, use: 5 });
  expect(reach(false, ITEM.ESP_FER)).toMatchObject({ entity: 3, use: 3 });
});

it('S-63: no servidor, outro slot com o mesmo item mantém a Carga e outro item a zera', () => {
  const { p, spawn, advance, strike, kinds } = fixture(ITEM.ESP_FER);
  p.inventory[28] = mkStack(ITEM.ESP_FER, 1);
  advance(0, 5);
  p.hotbarSlot = 1;
  advance(0, 1);
  strike(spawn(2));
  expect(kinds().at(-1)![0]).toBe(HIT_EFFECT.sweep);
  advance(0, 30);
  p.hotbarSlot = 2;
  advance(0, 1);
  strike(spawn(2));
  expect(kinds().at(-1)![0]).toBe(HIT_EFFECT.weak);
});
