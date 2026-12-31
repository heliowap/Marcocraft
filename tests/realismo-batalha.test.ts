import { EventEmitter } from 'node:events';
import { expect, it, vi } from 'vitest';
import {
  B, ITEM, MOB, MOBS, Reader, S2C, Writer, mkStack,
  BATTLE, BATTLE_RESULT, BATTLE_IDLE_TICKS, MATURITY_TICKS, EVOLVE_RETRY_TICKS,
  battleStats, battleTypeMultiplier, createDuel, duelAction, nextForm,
  capturedKind, itemDef, reach, PROTOCOL_VERSION,
  C2S, msgWindowAction,
} from '@marcocraft/shared';
import { EntityManager, entityRecord, makeEntity, restoreEntity } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';
import { GameServer } from '../packages/server/src/server';
import { creatureAction } from '../packages/client/src/touch-context.js';
import { createInteraction } from '../packages/client/src/interaction.js';
import { ClientPlayer } from '../packages/client/src/player.js';
import { NetClient } from '../packages/client/src/net.js';

const BALL = (kind: number) => ITEM.POKEBOLA + kind;

function field(options: {
  ceiling?: number; wall?: boolean; p?: Partial<ServerPlayer>; x?: number; z?: number;
} = {}) {
  const server = new GameServer();
  const { ceiling = 90, wall = false } = options;
  server.world = {
    get: () => ({}), has: () => true, lightAt: () => ({ sky: 15, blk: 0 }),
    getBlock: (x: number, y: number, z: number) =>
      y < 60 || y >= ceiling || (wall && z < 0) ? B.STONE : B.AIR,
  } as unknown as typeof server.world;
  server.ents = new EntityManager(server.world, server);
  server.trySave = () => true;
  const packets: Uint8Array[] = [];
  const ws = {
    readyState: 1, OPEN: 1,
    send: (data: Uint8Array) => packets.push(data),
  } as unknown as ServerPlayer['ws'];
  const p = newPlayer(1, ws, 'Ana');
  Object.assign(p, { x: options.x ?? 0.5, y: 60, z: options.z ?? 2.5 });
  Object.assign(p.body, { x: p.x, y: 60, z: p.z, width: 0.6, height: 1.8 });
  if (options.p) Object.assign(p, options.p);
  server.playerMap.set(p.id, p);
  const spawn = (kind: number, x = 0.5, z = 0.5, y = 60) => {
    const e = makeEntity(kind, x, y, z);
    e.wanderAt = Infinity;
    server.ents.add(e);
    return e;
  };
  const events = (op: number) => packets.filter(d => d[0] === op).map(d => new Reader(d.subarray(1)));
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) {
      server.tick++;
      (server as unknown as { tickBattles(): void }).tickBattles();
      server.ents.tick(server.tick);
    }
  };
  return { server, p, packets, events, spawn, tick };
}

it('as 12 espécies capturáveis têm estatísticas próprias de duelo, separadas dos PV físicos', () => {
  for (const kind of [1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15]) {
    const stats = battleStats(kind)!;
    expect(stats.hp).toBeGreaterThanOrEqual(20);
    expect(stats.attack).toBeGreaterThan(0);
    expect(stats.defense).toBeGreaterThan(0);
  }
  expect(battleStats(MOB.PIRRE)!.hp).toBeGreaterThan(MOBS[MOB.PIRRE].health);
  expect(battleTypeMultiplier('fire', 'grass')).toBeGreaterThan(1);
  expect(battleTypeMultiplier('grass', 'fire')).toBeLessThan(1);
  expect(battleTypeMultiplier('fire', 'fire')).toBe(1);
});

it('uma vitória não atravessa duas etapas e as linhas usam só as formas fornecidas', () => {
  expect(nextForm(MOB.PINPIM)).toBe(MOB.PORCAO);
  expect(nextForm(MOB.PORCAO)).toBe(MOB.PIRRE);
  expect(nextForm(MOB.PIRRE)).toBeUndefined();
  expect(nextForm(MOB.BUVANA)).toBe(MOB.CAPIVARA);
  expect(nextForm(MOB.CAPIVARA)).toBeUndefined();
  expect(nextForm(MOB.FOFAO)).toBe(MOB.GELURSO);
  expect(nextForm(MOB.GELURSO)).toBeUndefined();
  for (const final of [MOB.PIRRE, MOB.CAPIVARA, MOB.GELURSO, MOB.LAMBARI, MOB.BRASILHA]) {
    expect(nextForm(final)).toBeUndefined();
  }
  expect(nextForm(MOB.ESQUALIDO)).toBeUndefined();
});

it('duelo: dano mínimo 1, PV limitados, turno único e finalização não se repete', () => {
  const duel = createDuel(MOB.PINPIM, MOB.BUVANA)!;
  expect(duel.allyHp).toBe(duel.allyMax);
  const first = duelAction(duel, BATTLE.ATTACK);
  expect(first.ok).toBe(true);
  expect(first.state.turn).toBe(duel.turn + 1);
  expect(first.state.allyHp).toBeLessThan(first.state.allyMax); // resposta automática
  expect(first.state.enemyHp).toBeLessThan(first.state.enemyMax);
  expect(first.state.allyHp).toBeGreaterThanOrEqual(0);
  expect(first.state.enemyHp).toBeGreaterThanOrEqual(0);

  let s = { ...duel, enemyHp: 1 };
  const win = duelAction(s, BATTLE.ATTACK);
  expect(win.state.result).toBe(BATTLE_RESULT.WIN);
  expect(win.state.enemyHp).toBe(0);
  const again = duelAction(win.state, BATTLE.ATTACK);
  expect(again.ok).toBe(false);
  expect(again.state).toBe(win.state);

  const fled = duelAction(createDuel(MOB.VUVU, MOB.TECENHO)!, BATTLE.FLEE);
  expect(fled.ok).toBe(true);
  expect(fled.state.result).toBe(BATTLE_RESULT.FLED);
  expect(fled.state.allyHp).toBe(fled.state.allyMax);
  expect(fled.state.enemyHp).toBe(fled.state.enemyMax);

  const noSpecial = { ...createDuel(MOB.VUVU, MOB.TECENHO)!, specialLeft: 0 };
  expect(duelAction(noSpecial, BATTLE.SPECIAL).ok).toBe(false);
  expect(duelAction(noSpecial, 99 as never).ok).toBe(false);
});

it('entrada no duelo exige Esfera ocupada, alvo selvagem livre, até 5 blocos e linha de visão', () => {
  const { server, p, spawn } = field();
  // Esfera vazia no início captura e remove o alvo de verdade.
  const captured = spawn(MOB.BUVANA);
  p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
  server.interactEntity(p, captured.id);
  expect(p.duel).toBeUndefined();
  expect(server.ents.byId(captured.id)).toBeUndefined();
  expect(server.ents.entities.has(captured.id)).toBe(false);
  expect(p.inventory[27]).toEqual(mkStack(BALL(MOB.BUVANA), 1));

  // Outro alvo, este realmente presente no mundo, para os demais cenários.
  const target = spawn(MOB.BUVANA);
  expect(server.ents.byId(target.id)).toBe(target);
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 2);
  server.interactEntity(p, target.id);
  expect(p.duel).toBeUndefined();
  expect(server.ents.byId(target.id)).toBe(target);
  expect(target.duelPlayerId).toBeUndefined();
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);

  // Fora de alcance.
  target.x = 6.5; target.body.x = 6.5;
  server.interactEntity(p, target.id);
  expect(p.duel).toBeUndefined();
  expect(server.ents.byId(target.id)).toBe(target);
  target.x = 0.5; target.body.x = 0.5;

  // Parede entre o jogador e o alvo, que está atrás dela em ar (fora de bloco sólido).
  const walled = field();
  (walled.server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock =
    (x, y, z) => y < 60 || (x === 0 && z === 1 && y >= 60 && y <= 62) ? B.STONE : B.AIR;
  expect(walled.server.world.getBlock(0, 60, 0)).toBe(B.AIR);
  expect(walled.server.world.getBlock(0, 60, 1)).toBe(B.STONE);
  const blocked = walled.spawn(MOB.BUVANA, 0.5, 0.5);
  expect(walled.server.ents.byId(blocked.id)).toBe(blocked);
  walled.p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  walled.server.interactEntity(walled.p, blocked.id);
  expect(walled.p.duel).toBeUndefined();
  expect(blocked.duelPlayerId).toBeUndefined();
  expect(walled.server.ents.byId(blocked.id)).toBe(blocked);

  // Criatura kept não é desafiável.
  target.kept = true;
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  server.interactEntity(p, target.id);
  expect(p.duel).toBeUndefined();
  expect(target.duelPlayerId).toBeUndefined();
  target.kept = false;

  // Entrada autorizada pelo caminho real de uso da Esfera ocupada.
  server.interactEntity(p, target.id);
  expect(p.duel).toBeDefined();
  expect(target.duelPlayerId).toBe(p.id);
  expect(server.ents.byId(target.id)).toBe(target);

  // Alvo reservado: segundo desafio, captura, domesticação e montaria ficam bloqueados.
  const other = newPlayer(2, { readyState: 1, OPEN: 1, send() {} } as unknown as ServerPlayer['ws'], 'Bia');
  Object.assign(other, { x: 1.5, y: 60, z: 0.5 }); Object.assign(other.body, { x: 1.5, y: 60, z: 0.5 });
  server.playerMap.set(other.id, other);
  other.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  server.interactEntity(other, target.id);
  expect(other.duel).toBeUndefined();
  expect(target.duelPlayerId).toBe(p.id);
  other.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
  server.interactEntity(other, target.id);
  expect(server.ents.byId(target.id)).toBe(target);
  expect(target.duelPlayerId).toBe(p.id);
  other.inventory[27] = mkStack(ITEM.OSSO, 1);
  server.interactEntity(other, target.id);
  expect(target.tameOwner).toBeUndefined();
  const flying = spawn(MOB.PIRRE, 1.2, 0.5);
  flying.duelPlayerId = p.id;
  expect(server.mountPlayer(other, flying.id)).toContain('duelo');
  expect(flying.duelPlayerId).toBe(p.id);
});

it('Esfera evoluída conserva a forma ao soltar e recapturar', () => {
  const { server, p, spawn } = field();
  const enemy = spawn(MOB.BUVANA);
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  server.interactEntity(p, enemy.id);
  expect(p.duel).toBeDefined();
  let guard = 0;
  while (p.duel && guard++ < 20) server.handleBattleAction(p, BATTLE.ATTACK);
  expect(p.inventory[27]).toEqual(mkStack(BALL(MOB.PORCAO), 1));

  // Solta no topo do bloco de pedra ao lado (chão em y=59, topo em y=60).
  const useItem = (server as unknown as { useItem(p: ServerPlayer, x: number, y: number, z: number, face: number): void }).useItem;
  useItem.call(server, p, 2, 59, 2, 1);
  expect(p.inventory[27]).toEqual(mkStack(ITEM.POKEBOLA, 1));
  const released = [...server.ents.entities.values()].find(e => e.kept && e.kind === MOB.PORCAO);
  expect(released).toBeDefined();
  expect(released!.def).toBe(MOBS[MOB.PORCAO]);

  // Recaptura a mesma criatura solta: a Esfera guarda a forma evoluída, não a inicial.
  server.interactEntity(p, released!.id);
  expect(server.ents.byId(released!.id)).toBeUndefined();
  expect(p.inventory[27]).toEqual(mkStack(BALL(MOB.PORCAO), 1));
});

it('criatura kept pode amadurecer em campo, mas não pode ser desafiada', () => {
  const { server, p, spawn, tick } = field();
  const kept = spawn(MOB.BUVANA);
  kept.kept = true;
  kept.growthTicks = MATURITY_TICKS - 1;
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  server.interactEntity(p, kept.id);
  expect(p.duel).toBeUndefined();
  expect(kept.duelPlayerId).toBeUndefined();
  tick(1);
  expect(kept.kind).toBe(MOB.CAPIVARA);
  expect(kept.kept).toBe(true);
  expect(kept.growthTicks).toBe(0);
});

it('vencer evolui a mesma Esfera no mesmo Slot, sem atravessar duas etapas nem repetir recompensa', () => {
  const { server, p, spawn, events, tick } = field();
  const enemy = spawn(MOB.BUVANA);
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  p.inventory[28] = mkStack(BALL(MOB.PINPIM), 1);
  p.inventory[0] = mkStack(ITEM.CRISTALITA, 3);
  expect(server.startBattle(p, enemy, MOB.PINPIM)).toBe(true);
  let guard = 0;
  while (p.duel && guard++ < 20) server.handleBattleAction(p, BATTLE.ATTACK);
  expect(p.duel).toBeUndefined();
  expect(p.inventory[27]).toEqual(mkStack(BALL(MOB.PORCAO), 1));
  expect(p.inventory[28]).toEqual(mkStack(BALL(MOB.PINPIM), 1));
  expect(p.inventory[0]).toEqual(mkStack(ITEM.CRISTALITA, 3));
  expect(server.ents.entities.size).toBe(1); // sem loot nem cópia
  const ends = events(S2C.BATTLE_END);
  expect(ends.length).toBe(1);
  expect(ends[0].u32()).toBeGreaterThan(0);
  expect(ends[0].u8()).toBe(BATTLE_RESULT.WIN);
  expect(ends[0].u16()).toBe(MOB.PORCAO);
  expect(ends[0].bool()).toBe(true);
  expect(ends[0].u16()).toBe(MOB.BUVANA);
  expect(ends[0].bool()).toBe(false);
  const finalDamage = ends[0].u16();
  expect(finalDamage).toBeGreaterThan(0);
  expect(ends[0].u16()).toBeGreaterThan(0); // PV final do aliado
  expect(ends[0].u16()).toBe(battleStats(MOB.PINPIM)!.hp);
  expect(ends[0].u16()).toBe(0); // selvagem derrotada
  expect(ends[0].u16()).toBe(battleStats(MOB.BUVANA)!.hp);
  // Mesmo alvo não dá outra recompensa no intervalo.
  expect(server.startBattle(p, enemy, MOB.PORCAO)).toBe(false);
  tick(1);
  expect(server.startBattle(p, enemy, MOB.PORCAO)).toBe(false);
  // Sem intervalo, outro alvo permite a segunda etapa; não vira Pirrê na primeira.
  const other = spawn(MOB.FOFAO, 1, 0.5);
  expect(server.startBattle(p, other, MOB.PORCAO)).toBe(true);
  guard = 0;
  while (p.duel && guard++ < 20) server.handleBattleAction(p, BATTLE.ATTACK);
  expect(p.inventory[27]).toEqual(mkStack(BALL(MOB.PIRRE), 1));
});

it('derrota não mata nem apaga o aliado, evolui a selvagem vencedora e fuga não evolui ninguém', () => {
  const { server, p, spawn } = field();
  const enemy = spawn(MOB.BUVANA);
  p.inventory[27] = mkStack(BALL(MOB.LUVAR), 1);
  expect(server.startBattle(p, enemy, MOB.LUVAR)).toBe(true);
  let guard = 0;
  while (p.duel && guard++ < 20) server.handleBattleAction(p, BATTLE.ATTACK);
  expect(p.inventory[27]).toEqual(mkStack(BALL(MOB.LUVAR), 1));
  expect(server.ents.entities.has(enemy.id)).toBe(true);
  expect(enemy.dead).toBe(false);
  expect(enemy.kind).toBe(MOB.CAPIVARA);
  expect(enemy.def).toBe(MOBS[MOB.CAPIVARA]);
  expect(enemy.width).toBe(MOBS[MOB.CAPIVARA].width);
  expect(enemy.height).toBe(MOBS[MOB.CAPIVARA].height);
  expect(server.ents.entities.size).toBe(1);

  const target = spawn(MOB.FOFAO, 1, 0.5);
  p.inventory[27] = mkStack(BALL(MOB.VUVU), 1);
  expect(server.startBattle(p, target, MOB.VUVU)).toBe(true);
  server.handleBattleAction(p, BATTLE.FLEE);
  expect(target.kind).toBe(MOB.FOFAO);
  expect(p.duel).toBeUndefined();
  expect(target.duelPlayerId).toBeUndefined();
});

it('formas finais e lendárias batalham sem mudar de espécie', () => {
  for (const kind of [MOB.PIRRE, MOB.BRASILHA]) {
    const { server, p, spawn } = field();
    const enemy = spawn(MOB.VUVU);
    p.inventory[27] = mkStack(BALL(kind), 1);
    expect(server.startBattle(p, enemy, kind)).toBe(true);
    let guard = 0;
    while (p.duel && guard++ < 30) server.handleBattleAction(p, BATTLE.ATTACK);
    expect(p.inventory[27]).toEqual(mkStack(BALL(kind), 1));
  }
});

it('aborta sem ganho ao trocar Slot, perder ou trocar a Esfera, afastar, perder visão, morrer, sair ou ficar inativo', () => {
  for (const exit of ['input', 'swap', 'drop', 'pick', 'window', 'replace', 'distance', 'sight', 'mount', 'die', 'leave', 'idle'] as const) {
    const { server, p, spawn, packets, tick } = field();
    const enemy = spawn(MOB.BUVANA);
    p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
    expect(server.startBattle(p, enemy, MOB.PINPIM)).toBe(true);
    const input = (slot: number) => {
      const w = new Writer();
      w.u32(1).u8(0).f32(0).f32(0).u8(slot);
      return new Reader(w.out());
    };
    if (exit === 'input') {
      p.duel = { ...p.duel!, allySlot: 0 };
      // Slot ativo 1 -> o INPUT troca de Slot e aborta.
      p.hotbarSlot = 0;
      (server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void }).onPacket(p, C2S.INPUT, input(1));
    } else if (exit === 'swap') {
      (server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void }).onPacket(p, C2S.SWAP_HANDS, new Reader(new Writer().out()));
    } else if (exit === 'drop') {
      (server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void }).onPacket(p, C2S.DROP_ITEM, new Reader(new Writer().u8(1).out()));
    } else if (exit === 'pick') {
      (server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void }).onPacket(p, C2S.PICK_BLOCK, new Reader(new Writer().u16(1).out()));
    } else if (exit === 'window') {
      const w = new Writer();
      msgWindowAction(w, 1, { mode: 'pickup', region: 1, index: 0, button: 0 });
      (server as unknown as { onPacket(p: ServerPlayer, op: number, r: Reader): void }).onPacket(p, C2S.WINDOW_ACTION, new Reader(w.out()));
    } else if (exit === 'replace') {
      p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1); // mesma espécie, outra pilha
      server.handleBattleAction(p, BATTLE.ATTACK);
    } else if (exit === 'distance') {
      p.x = p.body.x = 20;
      server.handleBattleAction(p, BATTLE.ATTACK);
    } else if (exit === 'sight') {
      (server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock =
        (_x, y, z) => y < 60 || (z < 1 && y < 64) ? B.STONE : B.AIR;
      server.handleBattleAction(p, BATTLE.ATTACK);
    } else if (exit === 'mount') {
      p.mountId = 99;
      server.handleBattleAction(p, BATTLE.ATTACK);
    } else if (exit === 'die') {
      p.dead = true;
      server.handleBattleAction(p, BATTLE.ATTACK);
    } else if (exit === 'leave') {
      (server as unknown as { onLeave(p: ServerPlayer): void }).onLeave(p);
    } else if (exit === 'idle') {
      // INPUTs não renovam o prazo; só uma ação válida renova.
      for (let i = 0; i < BATTLE_IDLE_TICKS + 1; i++) {
        tick(1);
      }
      if (p.duel) server.handleBattleAction(p, BATTLE.ATTACK);
    }
    expect(p.duel, exit).toBeUndefined();
    expect(enemy.duelPlayerId, exit).toBeUndefined();
    expect(p.inventory[27], exit).toEqual(mkStack(BALL(MOB.PINPIM), 1));
    expect(enemy.kind, exit).toBe(MOB.BUVANA);
    const end = packets.filter(d => d[0] === S2C.BATTLE_END).map(d => {
      const r = new Reader(d.subarray(1)); r.u32(); return r.u8();
    });
    expect(end, exit).toEqual([BATTLE_RESULT.ABORTED]);
  }
});

it('BATTLE_ACTION no fio real exige duelId, turno e ação exatos; truncação e reenvio são ignorados', () => {
  expect(PROTOCOL_VERSION).toBe(4);
  const { server, spawn } = field();
  server.cfg = { seed: 1337, viewDistance: 2, maxPlayers: 4, motd: '', allowSelfModeChange: false, allowSelfTeleport: false } as typeof server.cfg;
  server.spawn = { x: 0.5, y: 60, z: 2.5 };
  server.db.loadPlayer = () => null;
  server.db.setMeta = () => {};
  const ws = Object.assign(new EventEmitter(), {
    readyState: 1, OPEN: 1, send() {}, ping() {}, close() { this.readyState = 3; this.emit('close'); },
  });
  (server as unknown as { onConnection(ws: unknown): void }).onConnection(ws);
  const raw = (data: Uint8Array) => ws.emit('message', data.slice().buffer);
  raw(new Writer().u8(C2S.HELLO).u8(PROTOCOL_VERSION).str('Rede').out());
  const p = server.playerByName('Rede')!;
  Object.assign(p, { x: 0.5, y: 60, z: 2.5 }); Object.assign(p.body, { x: 0.5, y: 60, z: 2.5 });
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  const enemy = spawn(MOB.BUVANA);
  expect(server.startBattle(p, enemy, MOB.PINPIM)).toBe(true);
  const sent: Uint8Array[] = [];
  const net = new NetClient({} as never);
  (net as unknown as { ws: unknown }).ws = { readyState: 1, send: (d: Uint8Array) => sent.push(d) };
  const send = (duelId: number, turn: number, action: number) => {
    sent.length = 0;
    net.battleAction(action, duelId, turn);
    expect(sent[0].length).toBe(8); // 1 opcode + u32 + u16 + u8
    raw(sent[0]);
  };

  // Duelo errado, truncado (formato antigo de 1 byte) ou com sobra não movem o turno.
  send(p.duel!.duelId + 1, 1, BATTLE.ATTACK);
  raw(new Writer().u8(C2S.BATTLE_ACTION).u8(BATTLE.ATTACK).out());
  raw(new Writer().u8(C2S.BATTLE_ACTION).u32(p.duel!.duelId).u16(1).u8(BATTLE.ATTACK).u8(0).out());
  raw(new Writer().u8(C2S.BATTLE_ACTION).u32(p.duel!.duelId).u16(1).out());
  expect(p.duel!.duel.turn).toBe(1);
  expect(p.duel!.duel.enemyHp).toBe(p.duel!.duel.enemyMax);

  // Ação exata avança e a resposta automática aplica dano; reenvio do mesmo turno é ignorado.
  send(p.duel!.duelId, 1, BATTLE.ATTACK);
  expect(p.duel!.duel.turn).toBe(2);
  const hp = p.duel!.duel.enemyHp;
  expect(hp).toBeLessThan(p.duel!.duel.enemyMax);
  send(p.duel!.duelId, 1, BATTLE.ATTACK);
  expect(p.duel!.duel.turn).toBe(2);
  expect(p.duel!.duel.enemyHp).toBe(hp);
  // Turno futuro ou truncado no turno atual também não age.
  send(p.duel!.duelId, 3, BATTLE.ATTACK);
  raw(new Writer().u8(C2S.BATTLE_ACTION).u32(p.duel!.duelId).u16(2).out());
  expect(p.duel!.duel.turn).toBe(2);
  expect(p.duel!.duel.enemyHp).toBe(hp);
  ws.emit('close');
});

it('ID de duelo + turno rejeitam pacotes velhos ou reenviados sem gastar turno', () => {
  const { server, p, spawn, events } = field();
  const enemy = spawn(MOB.BUVANA);
  p.inventory[27] = mkStack(BALL(MOB.PINPIM), 1);
  expect(server.startBattle(p, enemy, MOB.PINPIM)).toBe(true);
  const state = events(S2C.BATTLE_STATE).at(-1)!;
  const duelId = state.u32();
  state.u16(); state.u16(); state.u16(); state.u32(); state.u16(); state.u16(); state.u16(); state.u8();
  const turn = state.u16();
  const beforeEnemy = p.duel!.duel.enemyHp;
  server.handleBattleAction(p, BATTLE.ATTACK, duelId + 99, turn);
  expect(p.duel!.duel.turn).toBe(turn);
  server.handleBattleAction(p, BATTLE.ATTACK, duelId, turn);
  expect(p.duel!.duel.turn).toBe(turn + 1);
  const hp = p.duel!.duel.enemyHp;
  expect(hp).toBeLessThan(beforeEnemy);
  // Reenvio do mesmo turno não causa turno duplo.
  server.handleBattleAction(p, BATTLE.ATTACK, duelId, turn);
  expect(p.duel!.duel.turn).toBe(turn + 1);
  expect(p.duel!.duel.enemyHp).toBe(hp);
});

it('a selvagem que vence com falta de espaço fica com evolução pendente e persistida', () => {
  // Um bloco em y=61 acima do alvo impede a forma maior Porção (1,6) de nascer; Pinpim tem 0,7.
  const { server, p, spawn, tick } = field();
  (server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock =
    (x, y, z) => y < 60 || (x === 0 && z === 0 && y === 61) ? B.STONE : B.AIR;
  const enemy = spawn(MOB.PINPIM);
  p.inventory[27] = mkStack(BALL(MOB.TECENHO), 1);
  expect(server.startBattle(p, enemy, MOB.TECENHO)).toBe(true);
  let guard = 0;
  while (p.duel && guard++ < 20) server.handleBattleAction(p, BATTLE.ATTACK);
  expect(enemy.kind).toBe(MOB.PINPIM);
  expect(enemy.growthTicks).toBeGreaterThanOrEqual(MATURITY_TICKS);
  expect(server.ents.entities.size).toBe(1);
  const saved = JSON.parse(JSON.stringify(entityRecord(enemy, server.tick)));
  const restored = restoreEntity(saved, 0)!;
  expect(restored.kind).toBe(MOB.PINPIM);
  expect(restored.growthTicks).toBeGreaterThanOrEqual(MATURITY_TICKS);

  // Sem o bloco, o retomar do progresso evolui uma única vez, sem duplicar o indivíduo.
  const open = field();
  const back = makeEntity(MOB.PINPIM, 0.5, 60, 0.5);
  back.growthTicks = restored.growthTicks;
  back.wanderAt = Infinity;
  open.server.ents.add(back);
  open.tick(1);
  expect(back.kind).toBe(MOB.PORCAO);
  expect(open.server.ents.entities.size).toBe(1);
  expect(back.growthTicks).toBe(0);
});

it('maturação ativa persiste tempo, evolui uma vez por etapa e suspende nas condições previstas', () => {
  const { server, p, spawn, tick } = field();
  const mob = spawn(MOB.BUVANA);
  mob.growthTicks = MATURITY_TICKS - 2;
  tick(1);
  expect(mob.kind).toBe(MOB.BUVANA);
  expect(mob.growthTicks).toBe(MATURITY_TICKS - 1);
  p.x = p.body.x = 200; // longe: não simula nem cresce
  tick(5);
  expect(mob.growthTicks).toBe(MATURITY_TICKS - 1);
  p.x = p.body.x = 0.5;

  mob.isBaby = true;
  tick(5);
  expect(mob.kind).toBe(MOB.BUVANA);
  mob.isBaby = false;
  mob.tameOwner = 'Ana';
  tick(5);
  expect(mob.kind).toBe(MOB.BUVANA);
  mob.tameOwner = undefined;
  mob.riderId = p.id; p.mountId = mob.id;
  tick(5);
  expect(mob.kind).toBe(MOB.BUVANA);
  mob.riderId = undefined; p.mountId = undefined;

  mob.growthTicks = MATURITY_TICKS - 1;
  mob.health = 4;
  tick(1);
  expect(mob.kind).toBe(MOB.CAPIVARA);
  expect(mob.health).toBe(Math.round((4 / MOBS[MOB.BUVANA].health) * MOBS[MOB.CAPIVARA].health));
  expect(mob.width).toBe(MOBS[MOB.CAPIVARA].width);
  expect(mob.height).toBe(MOBS[MOB.CAPIVARA].height);
  expect(mob.body.width).toBe(mob.width);
  expect(mob.body.height).toBe(mob.height);
  expect(mob.growthTicks).toBe(0); // Capivara é final
  tick(20);
  expect(mob.kind).toBe(MOB.CAPIVARA);
  expect(mob.aiState).not.toBe('chase');
});

it('evolução em campo adia por bloco, entidade ou jogador e atualiza a caixa e quem vê', () => {
  const { server, p, spawn } = field();
  const mob = spawn(MOB.FOFAO, 3, 0.5);
  mob.health = 4;
  mob.kept = true;
  const packets: Uint8Array[] = [];
  const viewer = newPlayer(3, { readyState: 1, OPEN: 1, send: (d: Uint8Array) => packets.push(d) } as unknown as ServerPlayer['ws'], 'Bia');
  viewer.knownEntities.add(mob.id);
  server.playerMap.set(viewer.id, viewer);

  // Capacete imaginário de bloco acima da caixa nova.
  (server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock =
    (x, y, z) => y < 60 || (x === 3 && z === 0 && y === 61) ? B.STONE : B.AIR;
  expect(server.evolveEntity(mob)).toBe(false);
  expect(mob.kind).toBe(MOB.FOFAO);
  expect(mob.growthTicks).toBeGreaterThanOrEqual(MATURITY_TICKS);

  // Bloco livre, mas jogador ocupando a caixa nova.
  (server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock = (_x, y) => y < 60 ? B.STONE : B.AIR;
  p.x = p.body.x = 3.4; p.z = p.body.z = 0.5;
  expect(server.evolveEntity(mob)).toBe(false);
  p.x = p.body.x = 0.5; p.z = p.body.z = 2.5;

  // Outra criatura no mesmo ponto adia.
  const other = makeEntity(MOB.VUVU, 3, 60, 0.5);
  server.ents.add(other);
  expect(server.evolveEntity(mob)).toBe(false);
  server.ents.entities.delete(other.id);

  expect(server.evolveEntity(mob)).toBe(true);
  expect(mob.kind).toBe(MOB.GELURSO);
  expect(mob.kept).toBe(true);
  expect(mob.health).toBe(Math.round((4 / MOBS[MOB.FOFAO].health) * MOBS[MOB.GELURSO].health));
  expect(mob.aiState).toBe('idle');
  expect(mob.targetId).toBeUndefined();
  expect(mob.body.width).toBe(MOBS[MOB.GELURSO].width);
  expect(packets.some(d => d[0] === S2C.ENTITY_SPAWN)).toBe(true);
});

it('save antigo sem growthTicks distribui prazo para selvagem elegível, mas preserva zero, pendência e não elegíveis', () => {
  const rnd = vi.spyOn(Math, 'random').mockReturnValueOnce(0.1).mockReturnValueOnce(0.9);
  try {
    const a = restoreEntity({ kind: MOB.BUVANA, x: 0, y: 60, z: 0 }, 0)!;
    const b = restoreEntity({ kind: MOB.BUVANA, x: 0, y: 60, z: 0 }, 0)!;
    expect(a.growthTicks).toBe(-Math.floor(0.1 * MATURITY_TICKS));
    expect(b.growthTicks).toBe(-Math.floor(0.9 * MATURITY_TICKS));
    expect(a.growthTicks).toBeLessThan(0);
    expect(a.growthTicks).toBeGreaterThan(-MATURITY_TICKS);
  } finally { rnd.mockRestore(); }
  const restore = (d: object) => restoreEntity(d as never, 0)!;
  expect(restore({ kind: MOB.BUVANA, x: 0, y: 60, z: 0, growthTicks: 0 }).growthTicks).toBe(0);
  expect(restore({ kind: MOB.PINPIM, x: 0, y: 60, z: 0, growthTicks: MATURITY_TICKS }).growthTicks).toBe(MATURITY_TICKS);
  expect(restore({ kind: MOB.PINPIM, x: 0, y: 60, z: 0, growthTicks: 123 }).growthTicks).toBe(123);
  expect(restore({ kind: MOB.BUVANA, x: 0, y: 60, z: 0, kept: true }).growthTicks).toBe(0);
  expect(restore({ kind: MOB.BUVANA, x: 0, y: 60, z: 0, tameOwner: 'Ana' }).growthTicks).toBe(0);
  expect(restore({ kind: MOB.BUVANA, x: 0, y: 60, z: 0, isBaby: true }).growthTicks).toBe(0);
  expect(restore({ kind: MOB.CAPIVARA, x: 0, y: 60, z: 0 }).growthTicks).toBe(0);
});

it('evolução adiada por espaço não tenta de novo a cada tick', () => {
  const { server, spawn, tick } = field();
  (server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock =
    (x, y, z) => y < 60 || (x === 0 && z === 0 && y === 61) ? B.STONE : B.AIR;
  const mob = spawn(MOB.FOFAO);
  mob.growthTicks = MATURITY_TICKS - 1;
  tick(1);
  expect(mob.kind).toBe(MOB.FOFAO);
  expect(mob.evolveRetryAt).toBe(server.tick + EVOLVE_RETRY_TICKS);
  (server.world as unknown as { getBlock: (x: number, y: number, z: number) => number }).getBlock =
    (_x, y) => y < 60 ? B.STONE : B.AIR;
  tick(EVOLVE_RETRY_TICKS - 1);
  expect(mob.kind).toBe(MOB.FOFAO);
  tick(1);
  expect(mob.kind).toBe(MOB.GELURSO);
  expect(mob.evolveRetryAt).toBeUndefined();
});

it('mira com Esfera respeita a linha de visão e agachar de mão vazia permite interagir', () => {
  const events = new EventTarget();
  vi.stubGlobal('window', events);
  vi.stubGlobal('document', events);
  try {
    let block = B.TALLGRASS;
    const world = { getBlock: (x: number, y: number, z: number) => {
      if (x === 0 && y === 61 && z === 1) return block;
      return y < 60 ? B.STONE : B.AIR;
    }, get: () => ({}) };
    const inv = Array.from({ length: 36 }, () => mkStack(0, 0));
    inv[27] = mkStack(BALL(MOB.PINPIM), 1);
    let click = true, sneaking = false;
    const input = {
      aim: null, aimHeld: false, aimTapped: false, pointAim: false,
      down: (a: string) => sneaking && a === 'sneak', hit: (a: string) => click && a === 'use', codeHit: () => false, endSprint() {},
    };
    const net = {
      ping: 0, interactEntity: vi.fn(), useItem: vi.fn(), useBlock: vi.fn(), attack: vi.fn(),
      digStart: vi.fn(), digStop: vi.fn(), useStop: vi.fn(), sendInput() {},
    };
    const player = new ClientPlayer(world as never, net as never, input as never);
    Object.assign(player.body, { x: 0.5, y: 60, z: 2.5, onGround: true, height: 1.8, width: 0.6 });
    player.yaw = 0;
    player.pitch = Math.atan2(60.65 - 61.62, 2);
    const enemy = {
      snap: { id: 5 }, kind: MOB.BUVANA,
      box: { minX: 0, maxX: 1, minY: 60, maxY: 61.3, minZ: 0, maxZ: 1 },
    };
    const entities = new Map([[5, enemy]]);
    const interaction = createInteraction({
      player, items: { inv, hotbarSlot: 0 }, world, entities, overlay: { outline() {}, crack() {} },
      particles: { chip() {} }, camera: null, net, input, controls: { active: true }, audio: { play() {} },
      mountId: () => 0, announce() {}, swing() {},
    } as never);

    // Grama alta no caminho: raio de bloco para nela, mas a Esfera encontra a criatura e só interage.
    interaction.update(1 / 60);
    expect(net.interactEntity).toHaveBeenCalledWith(5);
    expect(net.useItem).not.toHaveBeenCalled();
    expect(player.lastHit).not.toBeNull();

    // Parede de pedra no mesmo ponto bloqueia a linha de visão: não desafia e não solta pela face superior.
    click = true; block = B.STONE;
    net.interactEntity.mockClear(); net.useItem.mockClear();
    interaction.update(1 / 60);
    expect(net.interactEntity).not.toHaveBeenCalled();
    for (const call of net.useItem.mock.calls) expect(call[3]).not.toBe(1);

    // Captura com Esfera vazia continua funcionando através da planta.
    click = true; block = B.TALLGRASS;
    inv[27] = mkStack(ITEM.POKEBOLA, 1);
    net.interactEntity.mockClear(); net.useItem.mockClear();
    interaction.update(1 / 60);
    expect(net.interactEntity).toHaveBeenCalledWith(5);
    expect(net.useItem).not.toHaveBeenCalled();

    // Esfera ocupada mirando o solo firme (sem criatura) continua soltando no topo do bloco.
    inv[27] = mkStack(BALL(MOB.PINPIM), 1);
    player.pitch = -Math.PI / 2 + 0.05;
    click = true;
    net.interactEntity.mockClear(); net.useItem.mockClear();
    interaction.update(1 / 60);
    expect(net.interactEntity).not.toHaveBeenCalled();
    expect(net.useItem).toHaveBeenCalledWith(0, 59, 2, 1);

    // Desktop: agachar e usar de mão vazia alcança o comando seguir/esperar.
    block = B.AIR;
    inv[27] = mkStack(0, 0);
    sneaking = true;
    player.pitch = Math.atan2(60.65 - 61.62, 2);
    net.interactEntity.mockClear(); net.useItem.mockClear();
    interaction.update(1 / 60);
    expect(net.interactEntity).toHaveBeenCalledWith(5);
    expect(net.useItem).not.toHaveBeenCalled();

    // A mão ocupada conserva o uso direto do item ao agachar.
    inv[27] = mkStack(BALL(MOB.PINPIM), 1);
    net.interactEntity.mockClear();
    interaction.update(1 / 60);
    expect(net.interactEntity).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('Esfera ocupada: alcança o adversário em Sobrevivência e o toque oferece Desafiar', () => {
  expect(reach(false, BALL(MOB.PINPIM)).use).toBe(5);
  expect(reach(false, ITEM.ESFERA_MESTRA).use).toBe(5);
  expect(creatureAction(MOB.BUVANA, BALL(MOB.PINPIM))).toBe('Desafiar');
  expect(creatureAction(MOB.BUVANA, ITEM.ESFERA_MESTRA)).toBeNull();
  expect(creatureAction(MOB.PINPIM, ITEM.POKEBOLA)).toBe('Capturar');
  expect(creatureAction(MOB.ESQUALIDO, BALL(MOB.PINPIM))).toBeNull();
  expect(itemDef(BALL(MOB.PINPIM))!.hint).toMatch(/duelar/i);
  expect(capturedKind(BALL(MOB.PINPIM))).toBe(MOB.PINPIM);
});
