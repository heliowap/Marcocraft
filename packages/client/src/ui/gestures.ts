// Gestos de mouse, teclado e toque numa Janela aberta. Traduz tudo para WindowAction; não conhece o desenho.
//
// Todo slot é um elemento com `data-region` e `data-index` (REGION de shared/window.ts).
// Fora da Janela é a própria raiz, ou um elemento com `data-outside`. O resto do painel não reage.

import type { SlotFocus } from './slot-focus.js';
import { REGION, SWAP_OFFHAND, isEmpty, itemDef, type SlotRef, type Stack, type WindowAction, type WindowState } from '@marcocraft/shared';
import { HOTBAR_BINDS, mouseCode, type Binds } from '../keybinds.js';

export interface GestureHost {
  readonly view: WindowState;
  readonly creative: boolean;
  /** Foco do teclado nos slots. */
  readonly focus: SlotFocus;
  /** Pilha mostrada no slot. */
  stackAt(ref: SlotRef): Stack | undefined;
  act(action: WindowAction): void;
  /** Mostra o resultado de um arraste ainda em andamento; null desfaz. */
  preview(action: WindowAction | null): void;
  /** Receita ou Acabamento escolhido. `alternatives`: botão direito. */
  choose(el: HTMLElement, how: { all: boolean; alternatives: boolean }): void;
  /** Toque num item do catálogo. */
  equip(item: number): void;
  /** O toque acabou de guardar o Cursor neste slot da Barra rápida. */
  stored(hotbarSlot: number): void;
  /** Elemento sob o ponteiro, ou o último tocado. */
  point(el: HTMLElement | null, x: number, y: number, touch: boolean): void;
}

/** Tempos sem fonte. */
const DOUBLE_CLICK_MS = 250, DOUBLE_TAP_MS = 300, LONG_PRESS_MS = 450;
const TAP_SLOP = 10;
/** Depois de um toque, o navegador ainda emite os eventos de mouse equivalentes. */
const GHOST_MOUSE_MS = 800;

const keyOf = ({ region, index }: SlotRef) => region + ':' + index;
const same = (a: Stack, b: Stack) => a.id === b.id && (a.durability ?? 0) === (b.durability ?? 0);
const isChoice = (region: number) => region === REGION.RECIPE || region === REGION.FINISH;
const isStore = (region: number) => region <= REGION.OFFHAND && region !== REGION.RESULT;

/** Liga os gestos a `root` e devolve quem os desliga. `binds` é lido a cada tecla. */
export function attachGestures(root: HTMLElement, host: GestureHost, binds: Readonly<Binds>): () => void {
  const abort = new AbortController();
  const on = <K extends keyof WindowEventMap>(target: EventTarget, type: K, run: (e: WindowEventMap[K]) => void, passive = false) =>
    target.addEventListener(type, run as EventListener, { signal: abort.signal, passive });

  const slotOf = (el: Element | null) => el?.closest<HTMLElement>('[data-region]') ?? null;
  const refOf = (el: HTMLElement): SlotRef => ({ region: Number(el.dataset.region), index: Number(el.dataset.index) });
  const under = (x: number, y: number) => document.elementFromPoint(x, y);
  const holding = () => !isEmpty(host.view.cursor);
  const act = (mode: WindowAction['mode'], ref: SlotRef, button = 0) => host.act({ mode, ...ref, button });
  const isOutside = (el: Element | null) => el === root || !!el?.closest('[data-outside]');
  const outside: SlotRef = { region: REGION.OUTSIDE, index: 0 };

  /** Resultado da fabricação: não recebe itens nem entra no duplo clique, então cliques seguidos acumulam. */
  const isResult = ({ region, index }: SlotRef) =>
    region === REGION.RESULT || (host.view.kind === 'workbench' && region === REGION.STORAGE && index === 9);
  const joins = (ref: SlotRef) => isStore(ref.region) && !isResult(ref);

  /** Último slot clicado e último tocado, para o duplo clique. Um arraste os esquece. */
  let last = { key: '', at: -Infinity }, tapped = last;

  // ---- arraste ---------------------------------------------------------------

  let path: SlotRef[] = [];
  const dragAction = (button: number): WindowAction => ({ mode: 'drag', ...outside, button, slots: path });
  function extend(ref: SlotRef, button: number): void {
    const { cursor } = host.view, here = host.stackAt(ref);
    if (!joins(ref) || path.some(p => keyOf(p) === keyOf(ref)) || (button !== 2 && path.length >= cursor.count)) return;
    if (here && !isEmpty(here) && !same(here, cursor)) return;
    path.push(ref);
    if (path.length > 1) host.preview(dragAction(button));
  }
  /** Conclui o arraste. Falso quando ele não passou por dois slots. */
  function finishDrag(button: number): boolean {
    const action = dragAction(button), done = path.length > 1;
    path = [];
    host.preview(null);
    if (done) {
      host.act(action);
      last = tapped = { key: '', at: -Infinity };
    }
    return done;
  }

  function collect(ref: SlotRef): void {
    if (!holding()) act('pickup', ref);
    act('pickupAll', ref);
  }

  // ---- mouse e teclado ---------------------------------------------------------

  let ghostUntil = 0;
  /** Clique em andamento: `from` é o botão do mouse e `button`, o do protocolo (0 inteiro, 1 metade, 2 clonar). */
  let press: { from: number; button: number } | null = null;
  let moved: { ref: SlotRef; stack: Stack } | null = null;
  let mouse: { x: number; y: number } | null = null;

  /** Shift+duplo clique: move todas as pilhas iguais do mesmo lado da Janela. */
  function moveAlike(): void {
    if (!moved) return;
    const { ref: { region }, stack } = moved;
    const { kind } = host.view;
    const mine = region === REGION.BACKPACK || region === REGION.HOTBAR;
    const regions = mine && kind !== 'inventory' ? [REGION.BACKPACK, REGION.HOTBAR] : [region];
    for (const el of root.querySelectorAll<HTMLElement>('[data-region]')) {
      const ref = refOf(el), here = host.stackAt(ref);
      if ((regions as number[]).includes(ref.region) && here && same(here, stack)) act('quickMove', ref);
    }
  }

  /** Atalho sobre um slot, por tecla ou por botão do mouse. */
  function hotkey(code: string, ref: SlotRef, all: boolean): boolean {
    const slot = HOTBAR_BINDS.findIndex(action => binds[action] === code);
    if (slot >= 0) act('swap', ref, slot);
    else if (code === binds.swapHands) act('swap', ref, SWAP_OFFHAND);
    else if (code === binds.drop) act('throw', ref, all ? 1 : 0);
    else if (code === binds.pickBlock) act('clone', ref);
    else return false;
    return true;
  }

  on(root, 'mousedown', e => {
    if (performance.now() < ghostUntil || press) return;
    const target = e.target as HTMLElement, el = slotOf(target);
    if (!el && !isOutside(target)) return;
    e.preventDefault();
    host.focus.yield();
    (document.activeElement as HTMLElement | null)?.blur();
    const ref = el ? refOf(el) : outside;
    // Esquerdo e direito são fixos na Janela, como no Java; os outros valem pela ação atribuída.
    const clones = e.button !== 0 && e.button !== 2;
    if (clones && mouseCode(e.button) !== binds.pickBlock) {
      if (el && !isChoice(ref.region) && !holding()) hotkey(mouseCode(e.button), ref, e.ctrlKey);
      return;
    }
    if (el && isChoice(ref.region)) {
      if (!clones) host.choose(el, { all: e.shiftKey, alternatives: e.button === 2 });
      return;
    }
    const now = performance.now(), key = keyOf(ref);
    const twice = e.button === 0 && joins(ref) && last.key === key && now - last.at < DOUBLE_CLICK_MS;
    last = e.button === 0 && !twice ? { key, at: now } : { key: '', at: -Infinity };
    if (ref.region === REGION.CATALOG) act(clones ? 'clone' : e.shiftKey ? 'quickMove' : 'pickup', ref, e.button === 2 ? 1 : 0);
    else if (twice && e.shiftKey) moveAlike();
    else if (twice) collect(ref);
    else if (holding()) {
      if (clones && !host.creative) return;
      press = { from: e.button, button: clones ? 2 : e.button === 2 ? 1 : 0 };
      path = [];
      extend(ref, press.button);
    } else if (!el) return;
    else if (clones) act('clone', ref);
    else if (e.shiftKey) {
      const stack = host.stackAt(ref);
      moved = stack && !isEmpty(stack) ? { ref, stack } : null;
      act('quickMove', ref);
    } else act('pickup', ref, e.button === 2 ? 1 : 0);
  });
  on(window, 'mousemove', e => {
    if (performance.now() < ghostUntil) return;
    // O navegador repete o movimento quando a página muda sob um mouse parado: não tira a vez do teclado.
    if (mouse?.x === e.clientX && mouse.y === e.clientY && host.focus.slot) return;
    host.focus.yield();
    mouse = { x: e.clientX, y: e.clientY };
    const el = slotOf(e.target instanceof Element ? e.target : null);
    if (press && el) extend(refOf(el), press.button);
    host.point(el, e.clientX, e.clientY, false);
  });
  on(window, 'mouseup', e => {
    if (press?.from !== e.button) return;
    const { button } = press;
    press = null;
    if (finishDrag(button)) return;
    const target = under(e.clientX, e.clientY), el = slotOf(target);
    if (button === 2) return;
    if (el && !isChoice(refOf(el).region)) act(e.shiftKey ? 'quickMove' : 'pickup', refOf(el), button);
    else if (isOutside(target)) act('pickup', outside, button);
  });
  on(root, 'contextmenu', e => e.preventDefault());

  /** Tecla que já agiu sobre um slot: um atalho escolhido pelo jogador vale mais que a navegação. */
  let handled: KeyboardEvent | null = null;
  on(window, 'keydown', e => {
    if (e.target instanceof HTMLElement && e.target.closest('input,select,textarea')) return;
    const el = host.focus.slot ?? (mouse && slotOf(under(mouse.x, mouse.y)));
    if (!el || press) return;
    const ref = refOf(el);
    if (isChoice(ref.region) || (e.repeat && e.code !== binds.drop)) return;
    if (!hotkey(e.code, ref, e.ctrlKey)) return;
    e.preventDefault();
    handled = e;
  });
  on(window, 'keydown', e => {
    if (e === handled || press || finger) return;
    if (host.focus.move(e)) e.preventDefault();
  });
  // Na raiz, antes de chegar a `window`: num slot ou botão em foco, Enter e Espaço só o ativam,
  // mesmo atribuídos a outra ação, como a de fechar a Janela.
  on(root, 'keydown', e => {
    if (!['Enter', 'NumpadEnter', 'Space'].includes(e.code)) return;
    const target = e.target as HTMLElement, el = slotOf(target);
    if (!el && !target.closest('button')) return;
    e.stopPropagation();
    if (!el) return; // o navegador aperta o botão
    e.preventDefault();
    if (e.repeat || press || finger) return;
    const ref = refOf(el);
    if (isChoice(ref.region)) host.choose(el, { all: e.shiftKey, alternatives: false });
    else act(e.shiftKey && (ref.region === REGION.CATALOG || !holding()) ? 'quickMove' : 'pickup', ref);
  });

  // ---- toque ---------------------------------------------------------------------

  let finger: {
    id: number; el: HTMLElement | null; ref: SlotRef; x: number; y: number;
    /** Já fez o que tinha de fazer: soltar o dedo não age. */
    spent: boolean; dragging: boolean; timer: number;
  } | null = null;
  let split: { ref: SlotRef; max: number; count: number; from: number; el: HTMLElement } | null = null;

  function showSplit(x: number): void {
    if (!split) return;
    const step = Math.max(3, 140 / split.max);
    split.count = Math.max(1, Math.min(split.max, Math.round(split.max / 2 + (x - split.from) / step)));
    split.el.style.setProperty('--part', String(split.count / split.max));
    split.el.textContent = `${split.count} de ${split.max}`;
  }
  function endTouch(): void {
    window.clearTimeout(finger?.timer);
    finger = null;
    split?.el.remove();
    split = null;
  }

  on(root, 'pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    ghostUntil = performance.now() + GHOST_MOUSE_MS;
    host.focus.yield();
    const target = e.target as HTMLElement, el = slotOf(target);
    if (finger || (!el && !isOutside(target))) return;
    const ref = el ? refOf(el) : outside;
    path = [];
    finger = { id: e.pointerId, el, ref, x: e.clientX, y: e.clientY, spent: false, dragging: false, timer: 0 };
    if (!el) return;
    finger.timer = window.setTimeout(() => {
      // Com item no Cursor não há o que dividir: por mais lento que seja, o toque coloca.
      if (!finger || holding()) return;
      finger.spent = true;
      host.point(el, e.clientX, e.clientY, true);
      const stack = host.stackAt(ref);
      if (!isStore(ref.region) || !stack || stack.count < 2) return;
      const bar = document.createElement('div');
      bar.className = 'split';
      bar.setAttribute('role', 'status');
      const box = el.getBoundingClientRect();
      bar.style.left = `${box.left + box.width / 2}px`;
      bar.style.top = `${box.top > 60 ? box.top - 40 : box.bottom + 6}px`;
      root.append(bar);
      split = { ref, max: stack.count, count: 1, from: e.clientX, el: bar };
      showSplit(e.clientX);
    }, LONG_PRESS_MS);
  });
  on(window, 'pointermove', e => {
    if (e.pointerId !== finger?.id) return;
    if (split) { showSplit(e.clientX); return; }
    if (finger.spent) return;
    if (!finger.dragging && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < TAP_SLOP) return;
    window.clearTimeout(finger.timer);
    if (!isStore(finger.ref.region)) { finger.spent = true; return; }
    if (!finger.dragging) {
      finger.dragging = true;
      // Arrastar uma pilha a partir do slot dela já a pega.
      if (holding()) extend(finger.ref, 0);
      else act('pickup', finger.ref);
    }
    host.point(null, e.clientX, e.clientY, true);
    const el = slotOf(under(e.clientX, e.clientY));
    if (el && holding() && (path.length || keyOf(refOf(el)) !== keyOf(finger.ref))) extend(refOf(el), 0);
  });
  on(window, 'pointerup', e => {
    // Também para um toque já cancelado: o clique equivalente vem do mesmo jeito.
    if (e.pointerType !== 'mouse') ghostUntil = performance.now() + GHOST_MOUSE_MS;
    if (e.pointerId !== finger?.id) return;
    const { el, ref, spent, dragging } = finger;
    const cut = split;
    endTouch();
    if (cut) { act('split', cut.ref, cut.count); return; }
    if (spent) return;
    const target = under(e.clientX, e.clientY);
    if (dragging) {
      const at = slotOf(target);
      if (!finishDrag(0) && at && isStore(refOf(at).region)) act('pickup', refOf(at));
      host.point(at, e.clientX, e.clientY, true);
      return;
    }
    // O intervalo entre os toques não inclui o atraso para executar seus handlers.
    const at = e.timeStamp, key = keyOf(ref);
    const twice = joins(ref) && tapped.key === key && at - tapped.at < DOUBLE_TAP_MS;
    tapped = twice ? { key: '', at: -Infinity } : { key, at };
    host.point(el, e.clientX, e.clientY, true);
    if (!el) { act('pickup', outside); return; }
    if (isChoice(ref.region)) host.choose(el, { all: false, alternatives: false });
    else if (ref.region === REGION.CATALOG) { if (itemDef(ref.index)) host.equip(ref.index); }
    else if (twice) collect(ref);
    else {
      const stored = holding() && ref.region === REGION.HOTBAR;
      act('pickup', ref);
      if (stored) host.stored(ref.index);
    }
  });
  // ---- interrupção ---------------------------------------------------------------

  /** Abandona o gesto em andamento, de mouse ou de toque, sem agir. O que já foi pego continua no Cursor. */
  function cancel(): void {
    endTouch();
    press = null;
    path = [];
    last = tapped = { key: '', at: -Infinity };
    host.preview(null);
  }
  on(window, 'pointercancel', e => { if (e.pointerType === 'mouse' || e.pointerId === finger?.id) cancel(); });
  // Fora da página o soltar do botão ou do dedo não chega.
  on(window, 'blur', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); }, { signal: abort.signal });

  return () => { cancel(); abort.abort(); };
}
