import { expect, it } from 'vitest';
import { B, C2S, ITEM, Reader, S2C, Writer, mkStack } from '@marcocraft/shared';
import { EntityManager } from '../packages/server/src/entities';
import { GM, newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';

function duel() {
  const server = new GameServer();
  server.world = { get: () => ({}), getBlock: (_x: number, y: number) => y < 64 ? B.STONE : B.AIR, request() {} } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  server.cfg = { viewDistance: 2 } as typeof server.cfg;
  const received = new Map<number, Uint8Array[]>();
  const enter = (id: number, x: number) => {
    const inbox: Uint8Array[] = [];
    received.set(id, inbox);
    const ws = { readyState: 1, OPEN: 1, send: (data: Uint8Array) => { inbox.push(new Uint8Array(data)); } };
    const p = newPlayer(id, ws as unknown as ServerPlayer['ws'], `Jogador ${id}`);
    Object.assign(p, { x, y: 64, z: 0 });
    Object.assign(p.body, { x, y: 64, z: 0 });
    server.playerMap.set(id, p);
    return p;
  };
  const handler = server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void; sendSnapshots(): void };
  const send = (p: ServerPlayer, op: number, body = new Writer()) => handler.onPacket(p, op, new Reader(body.out()));
  /** Pacotes de um tipo, já sem o byte do tipo. */
  const inbox = (p: ServerPlayer, op: number) => received.get(p.id)!.filter(m => m[0] === op).map(m => {
    const r = new Reader(m);
    r.u8();
    return r;
  });
  return { server, a: enter(1, 0), b: enter(2, 2), send, inbox, snapshot: () => handler.sendSnapshots() };
}

it('S-26: o dano informa o ângulo até o agressor, ou nenhum', () => {
  const { server, a, b, inbox } = duel();
  server.damagePlayer(a, 1, 'ataque', b.id);
  server.damagePlayer(a, 1, 'queda');
  const [hit, fall] = inbox(a, S2C.DAMAGE).map(r => { r.f32(); r.str(); return r.f32(); });
  // Agressor a Leste (+X): 90° à direita do Norte.
  expect(hit).toBeCloseTo(-Math.PI / 2);
  expect(fall).toBeNaN();
  expect(inbox(b, S2C.EFFECT).map(r => [r.u8(), r.u32()])).toContainEqual([1, a.id]);
});

it('S-34: conta os golpes do braço, menos de quem não tem corpo', () => {
  const { a, b, send } = duel();
  send(a, C2S.SWING); send(a, C2S.SWING);
  b.gamemode = GM.ESPECTADOR;
  send(b, C2S.SWING);
  expect([a.swings, b.swings]).toEqual([2, 0]);
});

it('S-33: mostra o item na mão ao aparecer e avisa só quando ele muda', () => {
  const { a, b, inbox, snapshot } = duel();
  a.inventory[27] = mkStack(ITEM.PIC_FER, 1);
  snapshot(); snapshot();
  const [spawn] = inbox(b, S2C.ENTITY_SPAWN);
  expect(spawn.u32()).toBe(a.id);
  spawn.u16();
  for (let i = 0; i < 5; i++) spawn.f32();
  spawn.str();
  expect(spawn.u16()).toBe(ITEM.PIC_FER);
  spawn.u8();
  expect(spawn.u16()).toBe(0);
  a.hotbarSlot = 1;
  snapshot(); snapshot();
  a.offhand = mkStack(B.TORCH, 3);
  snapshot(); snapshot();
  expect(inbox(b, S2C.HELD_ITEM).map(r => [r.u32(), r.u16(), r.u16()])).toEqual([[a.id, ITEM.PIC_FER, 0], [a.id, 0, 0], [a.id, 0, B.TORCH]]);
});
