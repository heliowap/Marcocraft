import { expect, test, vi } from 'vitest';
import { REGION, emptyStack, type Stack, type WindowAction } from '@marcocraft/shared';
import { createWindowSync } from '../packages/client/src/ui/window-sync.js';

const BLOCO = 4;
const slots = (n: number, filled: Record<number, Stack> = {}) => Array.from({ length: n }, (_, i) => filled[i] ?? emptyStack());
const items = (inventory: Stack[], cursor = emptyStack()) =>
  ({ inventory, armor: slots(4), offhand: emptyStack(), cursor, grid: slots(4) });
const pickup = (index: number, button = 0): WindowAction => ({ mode: 'pickup', region: REGION.BACKPACK, index, button });

function setup() {
  const send = vi.fn();
  const sync = createWindowSync({ send, creative: () => false, onChange: () => {} });
  sync.confirmItems(items(slots(36, { 0: { id: BLOCO, count: 10 } })));
  return { send, sync };
}

test('o gesto aparece na hora e vai para a rede uma vez', () => {
  const { send, sync } = setup();
  sync.act(pickup(0));
  expect(sync.view.cursor).toMatchObject({ id: BLOCO, count: 10 });
  expect(sync.view.inventory[0].count).toBe(0);
  expect(send.mock.calls).toEqual([[1, pickup(0)]]);
});

test('gesto sem efeito não vai para a rede', () => {
  const { send, sync } = setup();
  sync.act(pickup(5));
  expect(send).not.toHaveBeenCalled();
});

test('estado atrasado não desfaz gestos em voo', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.act(pickup(3, 1));
  // Resposta do primeiro gesto: o segundo ainda não está nela.
  sync.confirmItems(items(slots(36), { id: BLOCO, count: 10 }));
  sync.ack(1);
  expect(sync.view.inventory[3].count).toBe(1);
  expect(sync.view.cursor.count).toBe(9);
});

test('o servidor tem a palavra final', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.confirmItems(items(slots(36, { 0: { id: BLOCO, count: 7 } })));
  sync.ack(1);
  expect(sync.view.inventory[0].count).toBe(7);
  expect(sync.view.cursor.count).toBe(0);
});

test('item recebido durante um gesto entra depois da confirmação', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.confirmItems(items(slots(36, { 0: { id: BLOCO, count: 10 }, 9: { id: 1, count: 2 } })));
  expect(sync.view.cursor.count).toBe(10);
  sync.confirmItems(items(slots(36, { 9: { id: 1, count: 2 } }), { id: BLOCO, count: 10 }));
  sync.ack(1);
  expect(sync.view.inventory[9].count).toBe(2);
  expect(sync.view.cursor.count).toBe(10);
});

test('trocar de Janela abandona a previsão e as confirmações antigas', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.open('chest', slots(27));
  expect(sync.view).toMatchObject({ kind: 'chest', cursor: { count: 0 } });
  expect(sync.view.inventory[0].count).toBe(10);
  sync.ack(1);
  expect(sync.view.inventory[0].count).toBe(10);
});

test('na mesa de trabalho a grade vem do bloco, não do pacote do Inventário', () => {
  const { sync } = setup();
  sync.open('workbench', slots(10, { 4: { id: BLOCO, count: 1 }, 9: { id: 1, count: 1 } }));
  sync.confirmItems(items(slots(36)));
  expect(sync.view.grid).toHaveLength(9);
  expect(sync.view.grid[4].count).toBe(1);
  expect(sync.view.storage).toEqual([]);
});

const pedra = (count: number) => ({ id: BLOCO, count });

test('depositar, fechar e reabrir antes da confirmação não devolve os itens ao Cursor', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.confirmItems(items(slots(36), pedra(10)));
  sync.ack(1);
  sync.act(pickup(5));
  sync.close();
  expect(sync.view.cursor.count).toBe(0);
  expect(sync.view.inventory[5].count).toBe(10);
  // Chega a resposta do depósito e depois a do fechamento.
  sync.confirmItems(items(slots(36, { 5: pedra(10) })));
  sync.ack(2);
  expect(sync.view.inventory[5].count).toBe(10);
  sync.confirmItems(items(slots(36, { 5: pedra(10) })));
  expect(sync.view.inventory[5].count).toBe(10);
});

test('fechar o baú antes da confirmação não devolve ao Cursor o que foi guardado nele', () => {
  const { sync } = setup();
  sync.open('chest', slots(27));
  sync.act(pickup(0));
  sync.confirmItems(items(slots(36), pedra(10)));
  sync.ack(1);
  sync.act({ mode: 'pickup', region: REGION.STORAGE, index: 3, button: 0 });
  sync.close();
  expect(sync.view).toMatchObject({ kind: 'inventory', storage: [], cursor: { count: 0 } });
  expect(sync.view.inventory.every(s => s.count === 0)).toBe(true);
  sync.confirmItems(items(slots(36)));
  sync.confirmSlots(slots(27, { 3: pedra(10) }));
  sync.ack(2);
  expect(sync.view.cursor.count).toBe(0);
});

test('fechar com item no Cursor e na grade os devolve ao Inventário, como o servidor faz', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.act({ mode: 'pickup', region: REGION.CRAFT, index: 0, button: 1 });
  sync.close();
  expect(sync.view.cursor.count).toBe(0);
  expect(sync.view.grid).toEqual(slots(4));
  expect(sync.view.inventory[0]).toMatchObject(pedra(10));
});

test('gestos feitos depois de reabrir continuam valendo quando chegam as respostas anteriores', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.close();
  sync.act(pickup(0));
  sync.act(pickup(7));
  const depois = () => expect(sync.view).toMatchObject({ cursor: { count: 0 }, inventory: { 0: { count: 0 }, 7: { count: 10 } } });
  depois();
  sync.confirmItems(items(slots(36), pedra(10)));
  sync.ack(1);
  depois();
  sync.confirmItems(items(slots(36, { 0: pedra(10) }))); // fechamento
  depois();
  sync.confirmItems(items(slots(36), pedra(10)));
  sync.ack(2);
  depois();
  sync.confirmItems(items(slots(36, { 7: pedra(10) })));
  sync.ack(3);
  depois();
});

test('depois do fechamento confirmado, o servidor volta a ter a palavra final', () => {
  const { sync } = setup();
  sync.act(pickup(0));
  sync.close();
  sync.confirmItems(items(slots(36), pedra(10)));
  sync.ack(1);
  sync.confirmItems(items(slots(36, { 2: pedra(6) })));
  expect(sync.view.inventory[2].count).toBe(6);
  expect(sync.view.inventory[0].count).toBe(0);
  sync.confirmItems(items(slots(36, { 2: pedra(7) })));
  expect(sync.view.inventory[2].count).toBe(7);
});
