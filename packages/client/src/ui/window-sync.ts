// Previsão das Janelas: aplica cada gesto na hora com a regra do servidor e corrige quando ele responde.

import {
  addToSlots, applyWindowAction, emptyStack, isEmpty, type Stack, type WindowAction, type WindowKind, type WindowOutcome, type WindowState,
} from '@marcocraft/shared';

export interface WindowSync {
  /** O que mostrar: último estado confirmado mais os gestos ainda sem resposta. */
  readonly view: WindowState;
  /** Aplica e envia. Gesto sem efeito não vai para a rede. */
  act(action: WindowAction): WindowOutcome;
  /** Como ficaria, sem aplicar nem enviar. */
  preview(action: WindowAction): WindowState;
  /** Itens do jogador, como chegaram do servidor. */
  confirmItems(items: Pick<WindowState, 'inventory' | 'armor' | 'offhand' | 'cursor' | 'grid'>): void;
  /** Slots do bloco aberto. Na mesa de trabalho são os 9 da grade e o resultado, que é recalculado aqui. */
  confirmSlots(slots: Stack[]): void;
  /** O servidor terminou o gesto `seq`; tudo o que ele enviou antes disto já o inclui. */
  ack(seq: number): void;
  /** O servidor trocou a Janela. Gestos da anterior deixam de ser previstos. */
  open(kind: WindowKind, slots?: Stack[]): void;
  /** O jogador fechou a Janela, e quem chama avisa o servidor. Gestos ainda sem resposta continuam previstos. */
  close(): void;
}

const slotsOf = (n: number) => Array.from({ length: n }, emptyStack);
const inHand = ({ cursor, grid }: Pick<WindowState, 'cursor' | 'grid'>) => [cursor, ...grid].filter(s => !isEmpty(s));

/** O que o servidor faz ao fechar: Cursor e grade voltam ao Inventário (`server.ts`, INV_CLOSE). O que não cabe cai no Mundo. */
function closed(w: WindowState): WindowState {
  const inventory = w.inventory.map(s => ({ ...s }));
  for (const stack of inHand(w)) addToSlots(inventory, stack);
  return { ...w, kind: 'inventory', inventory, cursor: emptyStack(), grid: slotsOf(4), storage: [] };
}

const CLOSED = 'closed';

export function createWindowSync({ send, creative, onChange }: {
  send(seq: number, action: WindowAction): void;
  creative(): boolean;
  onChange(): void;
}): WindowSync {
  let base: WindowState = {
    kind: 'inventory', inventory: slotsOf(36), armor: slotsOf(4), offhand: emptyStack(),
    grid: slotsOf(4), storage: [], cursor: emptyStack(),
  };
  let view = base;
  let seq = 0;
  /** O que o servidor ainda não respondeu, na ordem de envio. `closed` é o fechamento, que não tem `seq`. */
  let pending: ({ seq: number; action: WindowAction } | typeof CLOSED)[] = [];

  function replay(): void {
    view = pending.reduce((w, p) => p === CLOSED ? closed(w) : applyWindowAction(w, p.action, creative()).state, base);
    onChange();
  }

  /** Com gestos em voo, um estado novo só vale depois da confirmação: antes dela não se sabe o que ele já inclui. */
  function settle(): void {
    if (pending.length) return;
    view = base;
    onChange();
  }

  return {
    get view() { return view; },
    act(action) {
      const outcome = applyWindowAction(view, action, creative());
      if (outcome.state === view && !outcome.dropped.some(s => !isEmpty(s))) return outcome;
      seq = (seq + 1) & 0xffff;
      pending.push({ seq, action });
      view = outcome.state;
      send(seq, action);
      onChange();
      return outcome;
    },
    preview: action => applyWindowAction(view, action, creative()).state,
    confirmItems(items) {
      // O pacote do Inventário não traz a grade da mesa: ela chega em confirmSlots.
      // Depois dos gestos anteriores, Cursor e grade vazios mostram que o fechamento já passou.
      if (pending[0] === CLOSED && !inHand(items).length) {
        pending.shift();
        base = { ...base, kind: 'inventory', storage: [] };
      }
      base = { ...base, ...items, grid: base.kind === 'workbench' ? base.grid : items.grid };
      settle();
    },
    confirmSlots(slots) {
      if (base.kind === 'inventory') return; // atrasado: a Janela do bloco já fechou
      base = base.kind === 'workbench' ? { ...base, grid: slots.slice(0, 9) } : { ...base, storage: slots };
      settle();
    },
    ack(done) {
      const at = pending.findIndex(p => p !== CLOSED && p.seq === done);
      if (at < 0) return;
      pending = pending.slice(at + 1);
      replay();
    },
    open(kind, slots = []) {
      pending = [];
      base = { ...base, kind, grid: kind === 'workbench' ? slots.slice(0, 9) : slotsOf(4), storage: kind === 'workbench' ? [] : slots };
      settle();
    },
    close() {
      pending.push(CLOSED);
      replay();
    },
  };
}
