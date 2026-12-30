// Itens do catálogo criativo: categorias, abas, busca sem acento e a grade que só monta as linhas visíveis.

import { B, ITEM, ITEMS, blockDef, finishes, isItemEligible, itemName } from '@marcocraft/shared';
import { displayItem } from './aurora.js';
import { worldTheme } from './world-theme.js';

const labels = {
  base: 'Blocos básicos', stone: 'Pedras', wood: 'Madeiras', ceramic: 'Cerâmicas',
  textile: 'Tecidos', glass: 'Vidros', light: 'Iluminação', mineral: 'Minerais',
  nature: 'Natureza', utility: 'Utilidades', power: 'Circuitos', gear: 'Ferramentas',
  weapons: 'Armas e munição', armor: 'Armaduras', food: 'Alimentos', materials: 'Materiais', other: 'Especiais',
};
export type Section = keyof typeof labels;

export function section(id: number): Section {
  const block = finishes.get(id);
  if (block) return block.group;
  const def = ITEMS[id]!;
  if (id >= B.SWITCH && id <= B.LAMP_ON) return 'power';
  if (def.tool === 'sword' || def.ranged || id === ITEM.MALHO_BRASA || id === ITEM.CAPSULA_CENTELHA) return 'weapons';
  if (def.kind === 'block') {
    const b = blockDef(def.blockId!);
    if (b.interact) return 'utility';
    if (b.render === 'cross' || b.render === 'crop' || b.isSapling || b.render === 'cutout') return 'nature';
    return 'base';
  }
  if (def.kind === 'armor' || def.kind === 'food') return def.kind;
  if (def.kind === 'tool' || def.kind === 'bucket') return 'gear';
  return def.kind === 'material' ? 'materials' : 'other';
}
export const sectionLabel = (id: number): string => labels[section(id)];

export interface Tab { id: string; label: string; icon: number; sections: readonly Section[] }

const tab = (id: string, label: string, icon: number, ...sections: Section[]): Tab => ({ id, label, icon, sections });
const search = tab('busca', 'Buscar itens', ITEM.BUSSOLA);
const carried = tab('inventario', 'Inventário', B.CHEST);

/** Abas do mouse, na ordem do Java: até 7 em cima e 7 embaixo. `right` encosta na direita. */
export const DESKTOP_TABS: ReadonlyArray<Tab & { row: 'top' | 'bottom'; right?: boolean }> = [
  { ...tab('construcao', 'Construção', B.STONE_BRICKS, 'base', 'stone', 'wood'), row: 'top' },
  { ...tab('cores', 'Blocos coloridos', B.FIBRA_BLOCK, 'ceramic', 'textile', 'glass'), row: 'top' },
  { ...tab('natureza', 'Natureza', B.GRASS, 'nature', 'mineral'), row: 'top' },
  { ...tab('utilidades', 'Utilidades', B.WORKBENCH, 'utility', 'light'), row: 'top' },
  { ...tab('circuitos', 'Circuitos', B.SWITCH, 'power'), row: 'top' },
  { ...search, row: 'top', right: true },
  { ...tab('ferramentas', 'Ferramentas', ITEM.PIC_FER, 'gear'), row: 'bottom' },
  { ...tab('combate', 'Combate', ITEM.LAMINA_MARE, 'weapons', 'armor'), row: 'bottom' },
  { ...tab('comida', 'Alimentos', 1403, 'food'), row: 'bottom' },
  { ...tab('materiais', 'Materiais', ITEM.FERRO, 'materials'), row: 'bottom' },
  { ...tab('especiais', 'Especiais', ITEM.POKEBOLA, 'other'), row: 'bottom' },
  { ...carried, row: 'bottom', right: true },
];
/** Abas do toque, como no Bedrock: Construção, Equipamento, Itens e Natureza. */
export const TOUCH_TABS: readonly Tab[] = [
  search,
  tab('construcao', 'Construção', B.STONE_BRICKS, 'base', 'stone', 'wood', 'ceramic', 'textile', 'glass', 'light', 'utility', 'power'),
  tab('equipamento', 'Equipamento', ITEM.LAMINA_MARE, 'gear', 'weapons', 'armor'),
  tab('itens', 'Itens', ITEM.FERRO, 'materials', 'food', 'other'),
  tab('natureza', 'Natureza', B.GRASS, 'nature', 'mineral'),
  carried,
];

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('_', ' ').trim().toLowerCase();
const searchText = new Map<number, string>();
function textOf(id: number): string {
  let text = searchText.get(id);
  if (text === undefined) {
    const alias = id === ITEM.POKEBOLA ? 'pokebola' : '';
    text = normalize([displayItem(id), itemName(id), ITEMS[id]!.name, labels[section(id)], alias].join(' '));
    searchText.set(id, text);
  }
  return text;
}
/** Todas as palavras precisam aparecer no nome ou na categoria, sem diferenciar acento. */
export function matches(id: number, query: string): boolean {
  const text = textOf(id);
  return normalize(query).split(/\s+/).every(word => text.includes(word));
}

const catalog = ITEMS.flatMap(d => d && d.id <= ITEM.POKEBOLA ? [d.id] : []);
/** Itens da aba. A de busca mostra todos; `query` filtra. */
export function catalogItems({ sections }: Pick<Tab, 'sections'>, query = ''): number[] {
  const theme = worldTheme();
  return catalog.filter(id => isItemEligible(id, theme) &&
    (!sections.length || sections.includes(section(id))) && matches(id, query));
}
export const finishItems = (source: number, query: string): number[] =>
  [...finishes.values()].flatMap(f => (!source || f.sourceId === source) && matches(f.id, query) ? [f.id] : []);

export interface ScrollGrid {
  /** Grade rolável; acompanha o tamanho que o CSS der a ela. */
  readonly el: HTMLElement;
  /** Barra de rolagem do Java. Não precisa entrar na página no toque. */
  readonly bar: HTMLElement;
  /** Troca os itens e volta ao topo. */
  setItems(ids: readonly number[]): void;
  /** Redesenha as células visíveis. */
  refresh(): void;
  /** Medidas atuais, para quem navega por teclado ou repõe o foco depois de reciclar linhas. */
  layout(): { cols: number; rowHeight: number; rows: number; first: number; last: number };
}

/**
 * Grade em que só as linhas visíveis existem no DOM. Com `fixed`, a área mostra sempre esse número
 * de colunas e linhas; sem ele, cabem quantas colunas de pelo menos 46 px houver.
 * `overscan` guarda linhas acima e abaixo da área visível; `onDraw` roda depois de cada desenho.
 */
export function createScrollGrid({ cell, fixed, empty, overscan = 0, onDraw }: {
  cell: (id: number) => HTMLElement;
  fixed?: { cols: number; rows: number };
  /** Texto quando não há itens. */
  empty: string;
  /** Linhas extras montadas antes e depois das visíveis. */
  overscan?: number;
  /** Avisa depois de trocar as linhas do DOM, inclusive ao medir e ao rolar. */
  onDraw?: () => void;
}): ScrollGrid {
  const el = document.createElement('div');
  el.className = 'creative-items';
  const sizer = document.createElement('div');
  const bar = document.createElement('div');
  bar.className = 'scrollbar';
  const knob = document.createElement('div');
  bar.append(knob);
  el.append(sizer);
  let ids: readonly number[] = [];
  let shown = new Map<number, HTMLElement>();
  let cols = 1, rowHeight = 1, totalRows = 0, firstRow = 0, lastRow = 0;
  const buffer = Math.max(0, Math.floor(overscan));

  const limit = () => Math.max(0, el.scrollHeight - el.clientHeight);
  function draw(): void {
    if (!el.clientHeight) return;
    totalRows = Math.ceil(ids.length / cols);
    const start = Math.floor(el.scrollTop / rowHeight + 0.01);
    const end = Math.min(totalRows, Math.ceil((el.scrollTop + el.clientHeight) / rowHeight - 0.01));
    firstRow = Math.max(0, start - buffer);
    lastRow = Math.min(totalRows, end + buffer);
    const next = new Map<number, HTMLElement>();
    for (let row = firstRow; row < lastRow; row++) {
      let line = shown.get(row);
      if (!line) {
        line = document.createElement('div');
        line.className = 'invrow';
        line.append(...ids.slice(row * cols, (row + 1) * cols).map(cell));
      }
      line.style.top = `${row * rowHeight}px`;
      next.set(row, line);
    }
    shown = next;
    const rows = [...next.values()];
    if (rows.length !== sizer.childElementCount || rows.some((r, i) => sizer.children[i] !== r)) sizer.replaceChildren(...rows);
    if (!ids.length) sizer.textContent = empty;
    const max = limit();
    bar.classList.toggle('off', max < 1);
    knob.style.setProperty('--at', String(max < 1 ? 0 : el.scrollTop / max));
    onDraw?.();
  }
  function measure(): void {
    if (!el.clientWidth) return;
    cols = fixed?.cols ?? Math.max(4, Math.floor(el.clientWidth / 46));
    const { clientHeight: height } = el, square = el.clientWidth / cols;
    // No toque, estica ou encolhe a linha para caber um número inteiro delas, sem descer do alvo de 44 px.
    const rows = fixed?.rows ?? Math.max(1, Math.min(Math.round(height / square), Math.floor(height / 44)));
    rowHeight = height / rows;
    el.style.setProperty('--cols', String(cols));
    el.style.setProperty('--row', `${rowHeight}px`);
    sizer.style.height = `${Math.ceil(ids.length / cols) * rowHeight}px`;
    shown.clear();
    draw();
  }
  el.addEventListener('scroll', draw, { passive: true });
  if (fixed) {
    // A roda anda uma linha por vez, como no Java.
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      el.scrollTop = Math.round(el.scrollTop / rowHeight + Math.sign(e.deltaY)) * rowHeight;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    bar.addEventListener('wheel', wheel, { passive: false });
  }
  bar.addEventListener('pointerdown', e => {
    bar.setPointerCapture(e.pointerId);
    const move = (p: PointerEvent) => {
      const track = bar.getBoundingClientRect(), half = knob.offsetHeight / 2;
      const at = Math.max(0, Math.min(1, (p.clientY - track.top - half) / (track.height - 2 * half)));
      el.scrollTop = Math.round(at * limit() / rowHeight) * rowHeight;
    };
    move(e);
    bar.addEventListener('pointermove', move);
    bar.addEventListener('lostpointercapture', () => bar.removeEventListener('pointermove', move), { once: true });
  });
  new ResizeObserver(measure).observe(el);
  return {
    el, bar,
    setItems(next) {
      ids = next;
      el.scrollTop = 0;
      measure();
    },
    refresh() { shown.clear(); draw(); },
    layout() { return { cols, rowHeight, rows: totalRows, first: firstRow, last: lastRow }; },
  };
}
