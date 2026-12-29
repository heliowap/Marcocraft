// Foco do teclado numa Janela: setas andam pelos slots, Tab dá uma parada por região.
// Quem age sobre o slot em foco é gestures.ts. Sem fonte no Java: é acessibilidade própria do Marcocraft.

export type Direction = 'up' | 'down' | 'left' | 'right';
export type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

const ARROWS: Partial<Record<string, Direction>> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

/** Índice da caixa mais perto de `from` na direção, ou -1. Para os lados, só quem divide a mesma faixa horizontal. */
export function nextBox(from: Box, boxes: readonly Box[], direction: Direction): number {
  const sideways = direction === 'left' || direction === 'right';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  let best = -1, least = Infinity;
  boxes.forEach((box, i) => {
    const dx = (box.left + box.right - from.left - from.right) / 2, dy = (box.top + box.bottom - from.top - from.bottom) / 2;
    const along = sign * (sideways ? dx : dy), across = Math.abs(sideways ? dy : dx);
    if (along <= 1 || (sideways && Math.min(box.bottom, from.bottom) - Math.max(box.top, from.top) <= 1)) return;
    const cost = along + 2 * across;
    if (cost < least) { least = cost; best = i; }
  });
  return best;
}

export interface SlotFocus {
  /** Slot em foco pelo teclado; null quando quem aponta é o mouse ou o dedo. */
  readonly slot: HTMLElement | null;
  /** Trata Tab e setas. Falso quando a tecla não é daqui. */
  move(e: KeyboardEvent): boolean;
  /** O mouse ou o dedo voltou a apontar. */
  yield(): void;
  /** Depois de redesenhar: uma parada de Tab por região, e o foco de volta se o elemento dele foi trocado. */
  refresh(): void;
}

const keyOf = (el: HTMLElement) => `${el.dataset.region}:${el.dataset.index}`;
const visible = (el: HTMLElement) => el.getClientRects().length > 0;

/** `onSlot` avisa que o teclado chegou a um slot. */
export function createSlotFocus(root: HTMLElement, onSlot: (el: HTMLElement) => void): SlotFocus {
  /** Slot em que cada região foi deixada. */
  const entries = new Map<string, string>();
  let current: string | null = null;
  const slots = () => [...root.querySelectorAll<HTMLElement>('[data-region]')].filter(visible);
  const active = () => {
    const el = document.activeElement as HTMLElement | null;
    return el && root.contains(el) && el.matches('button,input,[data-region]') ? el : null;
  };
  const find = (key: string | null) => key === null ? undefined : slots().find(el => keyOf(el) === key);

  function refresh(): void {
    const regions = new Map<string, HTMLElement[]>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-region]')) {
      const region = el.dataset.region!, list = regions.get(region);
      if (list) list.push(el); else regions.set(region, [el]);
    }
    for (const [region, list] of regions) {
      const entry = list.find(el => keyOf(el) === entries.get(region)) ?? list[0];
      for (const el of list) el.tabIndex = el === entry ? 0 : -1;
    }
    if (current !== null && !active()) find(current)?.focus();
  }
  function focus(el: HTMLElement): void {
    if ('region' in el.dataset) {
      current = keyOf(el);
      entries.set(el.dataset.region!, current);
      refresh();
      el.focus();
      onSlot(el);
    } else {
      current = null;
      el.focus();
    }
  }

  /** Lista rolável em que só as linhas visíveis existem: rola uma linha e foca o slot que ficou no lugar. */
  function scroll(list: HTMLElement, from: DOMRect, sign: number): boolean {
    const before = list.scrollTop;
    list.scrollTop += sign * from.height;
    const left = from.height - Math.abs(list.scrollTop - before);
    if (left >= from.height) return false;
    const y = from.top + sign * left;
    // As linhas novas entram no evento de rolagem, que vem antes deste quadro.
    requestAnimationFrame(() => {
      const distance = (el: HTMLElement) => { const box = el.getBoundingClientRect(); return Math.hypot(box.left - from.left, box.top - y); };
      const [next] = [...list.querySelectorAll<HTMLElement>('[data-region]')].sort((a, b) => distance(a) - distance(b));
      if (next) focus(next);
    });
    return true;
  }

  function step(direction: Direction): void {
    const at = active() ?? find(current);
    if (!at) {
      const all = slots(), first = all.find(el => el.matches('.invpanel .cell')) ?? all[0];
      if (first) focus(first);
      return;
    }
    const from = at.getBoundingClientRect(), sideways = direction === 'left' || direction === 'right';
    const list = at.closest<HTMLElement>('.creative-items');
    if (list && !sideways) {
      const near = [...list.querySelectorAll<HTMLElement>('[data-region]')];
      // Uma linha cortada pela borda ainda não serve: rola antes de entrar nela.
      const box = list.getBoundingClientRect();
      const whole = near.filter(el => { const b = el.getBoundingClientRect(); return b.top >= box.top - 1 && b.bottom <= box.bottom + 1; });
      const inside = nextBox(from, whole.map(el => el.getBoundingClientRect()), direction);
      if (inside >= 0) { focus(whole[inside]); return; }
      if (scroll(list, from, direction === 'up' ? -1 : 1)) return;
    }
    const others = slots().filter(el => el !== at && (sideways || !list?.contains(el)));
    const next = nextBox(from, others.map(el => el.getBoundingClientRect()), direction);
    if (next >= 0) focus(others[next]);
  }

  /** Tab dá a volta dentro da Janela em vez de sair para a página atrás dela. */
  function tab(back: boolean): void {
    refresh();
    const stops = [...root.querySelectorAll<HTMLElement>('button:enabled,input,[tabindex="0"]')].filter(visible);
    if (!stops.length) return;
    const at = stops.indexOf(active() ?? find(current)!);
    focus(stops[at < 0 ? (back ? stops.length - 1 : 0) : (at + (back ? -1 : 1) + stops.length) % stops.length]);
  }

  return {
    get slot() { return current === null ? null : find(current) ?? null; },
    move(e) {
      const arrow = ARROWS[e.code];
      if (e.ctrlKey || e.altKey || e.metaKey) return false;
      if (e.code === 'Tab') tab(e.shiftKey);
      // Num campo de texto as setas movem o cursor do texto.
      else if (arrow && !active()?.matches('input')) step(arrow);
      else return false;
      return true;
    },
    yield() { current = null; },
    refresh,
  };
}
