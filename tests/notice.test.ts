import { expect, it } from 'vitest';
import { mkStack, ITEM, MOB, Reader, S2C } from '@marcocraft/shared';
import { runCommand } from '../packages/server/src/commands';
import { GameServer } from '../packages/server/src/server';
import { EntityManager, makeEntity } from '../packages/server/src/entities';
import { newPlayer, type ServerPlayer } from '../packages/server/src/player';

function fixture() {
  const server = new GameServer();
  server.ents = new EntityManager(server.world, server);
  const packets: Uint8Array[] = [];
  const ws = { readyState: 1, OPEN: 1, send: (data: Uint8Array) => packets.push(data) } as unknown as ServerPlayer['ws'];
  const p = newPlayer(1, ws, 'Ana');
  server.playerMap.set(p.id, p);
  server.cfg = { ...server.cfg, seed: 1 };
  /** Campos de cada `CHAT` enviado: texto e, nos avisos, nome e fala vazios. */
  const chats = () => packets.filter(data => data[0] === S2C.CHAT).map(data => {
    const r = new Reader(data.subarray(1)), fields = [r.str()];
    while (r.remaining) fields.push(r.str());
    return fields;
  });
  return { server, p, chats };
}

it('H-28: respostas da montaria são avisos, não linhas do chat', () => {
  const { server, p, chats } = fixture();
  runCommand(server, p, '/montar 999');
  runCommand(server, p, '/desmontar');
  expect(chats()).toEqual([
    ['Aproxime-se a até 5 blocos de uma criatura voadora que possa ser montada.', '', ''],
    ['Você não está montado.', '', ''],
  ]);
});

it('H-28: captura impossível é aviso', () => {
  const { server, p, chats } = fixture();
  p.inventory[27] = mkStack(ITEM.POKEBOLA, 1);
  const far = makeEntity(MOB.PIRRE, 50, 0, 0);
  server.ents.add(far);
  server.interactEntity(p, far.id);
  expect(chats()).toEqual([['Não foi possível capturar. Mire em uma criatura livre e próxima.', '', '']]);
});

it('H-28: resposta de comando e saída de jogador continuam no chat', () => {
  const { server, p, chats } = fixture();
  runCommand(server, p, '/seed');
  server.broadcastChat('Beto saiu do jogo');
  expect(chats().map(fields => fields.length)).toEqual([1, 1]);
});
