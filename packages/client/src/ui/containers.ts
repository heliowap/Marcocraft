// Janelas de itens: Inventário, catálogo criativo, baú, fornalha e mesa de trabalho.
// Este arquivo só monta a disposição e redesenha. As regras de clique ficam em shared/window.ts,
// a previsão em window-sync.ts e a leitura de mouse, teclado e toque em gestures.ts.

import './font.css';
import './containers.css';
import {
  B, REGION, RECIPES, SMELT_TICKS, craftResult, isEmpty, itemDef,
  type Recipe, type SlotRef, type Stack, type WindowAction, type WindowState,
} from '@marcocraft/shared';
import { displayItem } from '../aurora.js';
import {
  DESKTOP_TABS, TOUCH_TABS, catalogItems, createScrollGrid, sectionLabel, type ScrollGrid, type Tab,
} from '../catalog-view.js';
import type { Binds } from '../keybinds.js';
import type { PlayControls } from '../play-controls.js';
import { createDoll, type Doll } from './doll.js';
import { createFinishesView, type FinishesView } from './finishes-view.js';
import { attachGestures } from './gestures.js';
import type { PlayerItems } from './items.js';
import { createRecipeBook, type RecipeBook } from './recipe-book.js';
import { itemIcon } from './item-icon.js';
import { paintStack } from './slot.js';
import { createSlotFocus, type SlotFocus } from './slot-focus.js';
import { installSprites, type SpriteName } from './sprites.js';
import { createTooltip, describeStack, toggleAdvancedTooltips, type TooltipLine } from './tooltip.js';
import { textField } from './widgets.js';
import { createWindowSync } from './window-sync.js';

type WindowKind = WindowState['kind'];

/** Em ticks, como o servidor envia. */
export interface FurnaceState { burn: number; cook: number; burnTotal: number }

export interface ContainersDeps {
  controls: PlayControls;
  isTouch(): boolean;
  /** Teclas atuais, para largar, trocar de mão e escolher slot com o ponteiro sobre um item. */
  binds: Readonly<Binds>;
  /** Aparência do boneco do próprio jogador. */
  skinSeed(): number;
  sendAction(seq: number, action: WindowAction): void;
  sendClose(): void;
  /** Leva um item do catálogo direto à mão principal. */
  sendPick(item: number): void;
  selectSlot(slot: number): void;
  /** Itens a mostrar fora da Janela, já com a previsão. */
  onItems(items: Omit<PlayerItems, 'hotbarSlot'>): void;
}

export interface Containers {
  readonly isOpen: boolean;
  /** Conteúdo do bloco aberto. */
  readonly slots: Stack[];
  /** Abre a Janela do próprio jogador e tira o controle da partida até fechar. */
  openInventory(): void;
  /** Abre a Janela que o servidor mandou. `kind`: 0 baú, 1 fornalha, 2 mesa de trabalho. */
  openContainer(kind: number, slots: Stack[]): void;
  /** Avisa o servidor, que devolve ao Inventário o que ficou no Cursor e na grade. */
  close(): void;
  /** O servidor já fechou: o bloco sumiu ou ficou longe. */
  closedByServer(): void;
  /** Solta no Mundo a pilha de um slot da Barra rápida, com ou sem Janela aberta. */
  dropHotbar(slot: number): void;
  /** O slot ativo mudou. */
  refreshItems(): void;
  // Estado confirmado pelo servidor.
  confirmItems(items: Omit<PlayerItems, 'hotbarSlot' | 'craftResult'>): void;
  confirmSlots(slots: Stack[]): void;
  confirmAction(seq: number): void;
  setFurnace(state: FurnaceState): void;
  /** Troca entre Inventário e catálogo quando muda o Modo de jogo. */
  setCreative(creative: boolean): void;
}

function h(className: string, ...children: (Node | string)[]): HTMLDivElement {
  const el = document.createElement('div');
  if (className) el.className = className;
  el.append(...children);
  return el;
}
/** Posição no painel, em px de GUI. No toque o CSS ignora e usa o fluxo da página. */
function at<T extends HTMLElement>(el: T, x: number, y: number): T {
  el.classList.add('at');
  el.style.setProperty('--x', String(x));
  el.style.setProperty('--y', String(y));
  return el;
}
function button(className: string, label: string, onClick: () => void, ...children: Node[]): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.setAttribute('aria-label', label);
  el.append(...children);
  el.onclick = onClick;
  return el;
}

const EMPTY_ICON: Partial<Record<number, SpriteName[]>> = {
  [REGION.ARMOR]: ['capacete', 'peitoral', 'calca', 'bota'], [REGION.OFFHAND]: ['escudo'], [REGION.DESTROY]: ['lixeira'],
};
/** Menor largura, em px de GUI, em que livro e Janela cabem lado a lado: 147 + 2 + 176 e as abas. */
const BOOK_BESIDE = 379;
const NOTICE_MS = 2500;

/** Nome do lugar, para quem usa leitor de tela. */
function placeName(kind: WindowKind, { region, index }: SlotRef): string {
  const n = index + 1;
  switch (region) {
    case REGION.BACKPACK: return `Mochila ${n}`;
    case REGION.HOTBAR: return `Barra rápida ${n}`;
    case REGION.CRAFT: return `Fabricação ${n}`;
    case REGION.RESULT: return 'Resultado';
    case REGION.ARMOR: return ['Capacete', 'Peitoral', 'Calças', 'Botas'][index];
    case REGION.OFFHAND: return 'Mão secundária';
    default: return kind === 'chest' ? `Baú ${n}` : kind === 'furnace' ? ['Entrada', 'Combustível', 'Saída'][index]
      : index === 9 ? 'Resultado' : `Fabricação ${n}`;
  }
}

export function createContainers(root: HTMLElement, items: PlayerItems, deps: ContainersDeps): Containers {
  installSprites();
  const { controls } = deps;
  let open = false;
  let creative = false;
  let furnace: FurnaceState = { burn: 0, cook: 0, burnTotal: 1 };
  /** Resultado de um arraste em andamento. */
  let preview: WindowState | null = null;
  let ghost: Recipe | null = null;
  // Escolhas que duram a sessão.
  let bookOpen: boolean | undefined;
  let tabId = 'construcao';
  let finishing = false;

  const sync = createWindowSync({
    send: deps.sendAction, creative: () => creative,
    onChange() {
      const { inventory, armor, offhand, cursor, grid } = sync.view;
      deps.onItems({ inv: inventory, armor, offhand, cursor, craftGrid: grid, craftResult: craftResult(grid) });
      refresh();
    },
  });
  const shown = () => preview ?? sync.view;

  function stackIn(w: WindowState, { region, index }: SlotRef): Stack | undefined {
    switch (region) {
      case REGION.BACKPACK: return w.inventory[index];
      case REGION.HOTBAR: return w.inventory[27 + index];
      case REGION.CRAFT: return w.grid[index];
      case REGION.STORAGE: return w.kind !== 'workbench' ? w.storage[index] : index === 9 ? craftResult(w.grid) : w.grid[index];
      case REGION.ARMOR: return w.armor[index];
      case REGION.RESULT: return craftResult(w.grid);
      case REGION.OFFHAND: return w.offhand;
      case REGION.CATALOG: case REGION.FINISH: return { id: index, count: 1 };
      default: return undefined;
    }
  }

  // ---- peças da Janela aberta ---------------------------------------------------

  let screen: HTMLElement | null = null;
  let cells: { el: HTMLElement; ref: SlotRef }[] = [];
  let book: RecipeBook | null = null;
  let finishView: FinishesView | null = null;
  let catalog: ScrollGrid | null = null;
  let doll: Doll | null = null;
  let parts: { flame: HTMLElement; arrow: HTMLElement } | null = null;
  let detach = () => {};
  let focus: SlotFocus;
  const tooltip = createTooltip(document.body);
  const cursorEl = h('win-cursor');
  const status = h('invcursor'), details = h('invdetails');
  status.setAttribute('role', 'status');
  details.setAttribute('role', 'status');
  let hovered: { el: HTMLElement | null; x: number; y: number; touch: boolean } = { el: null, x: 0, y: 0, touch: false };
  let noticeTimer = 0;

  function cell(region: number, index: number, big = false): HTMLElement {
    const el = h(big ? 'slot cell big' : 'slot cell');
    el.dataset.region = String(region);
    el.dataset.index = String(index);
    el.setAttribute('role', 'button');
    const icon = EMPTY_ICON[region]?.[index];
    if (icon) el.style.setProperty('--empty', `var(--spr-${icon})`);
    cells.push({ el, ref: { region, index } });
    return el;
  }
  const group = (className: string, region: number, count: number, from = 0) =>
    h('grp ' + className, ...Array.from({ length: count }, (_, i) => cell(region, from + i)));
  const label = (text: string, className = '') => h('win-label ' + className, text);

  function bag(y: number, title = true): HTMLElement {
    const el = h('bag');
    if (title) el.append(at(label('Inventário', 'bag-title'), 8, y - 11));
    el.append(at(group('nine backpack', REGION.BACKPACK, 27), 7, y - 1), at(group('nine hotbar', REGION.HOTBAR, 9), 7, y + 57));
    return el;
  }

  function bookToggle(x: number, y: number): HTMLElement {
    const el = at(button('book-button', 'Livro de receitas', () => { bookOpen = !bookOpen; build(); }), x, y);
    el.setAttribute('aria-pressed', String(!!bookOpen));
    return el;
  }
  function makeDoll(x: number, y: number, width: number, height: number): HTMLElement {
    doll = createDoll(deps.skinSeed(), width, height);
    const box = at(h('doll-box', doll.el), x, y);
    box.style.setProperty('--w', String(width));
    box.style.setProperty('--h', String(height));
    return box;
  }

  function inventoryParts(): Node[] {
    return [
      at(group('armor', REGION.ARMOR, 4), 7, 7), makeDoll(26, 8, 49, 70), at(group('offhand', REGION.OFFHAND, 1), 76, 61),
      h('craft', at(label('Fabricação'), 97, 8), at(group('two', REGION.CRAFT, 4), 97, 17),
        at(h('arrow short'), 134, 28), at(cell(REGION.RESULT, 0), 153, 27)),
      bookToggle(104, 61),
    ];
  }
  function tableParts(): Node[] {
    return [
      h('craft', at(label('Fabricação'), 29, 6), at(group('three', REGION.STORAGE, 9), 29, 16),
        at(h('arrow'), 90, 35), at(cell(REGION.STORAGE, 9, true), 119, 30)),
      bookToggle(5, 34),
    ];
  }
  function furnaceParts(): Node[] {
    parts = { flame: at(h('flame', h('')), 56, 36), arrow: at(h('arrow cook', h('')), 79, 34) };
    return [
      at(label('Fornalha', 'centered'), 0, 6),
      h('smelt', at(group('input', REGION.STORAGE, 1), 55, 16), parts.flame, at(group('fuel', REGION.STORAGE, 1, 1), 55, 52),
        parts.arrow, at(cell(REGION.STORAGE, 2, true), 111, 30)),
    ];
  }

  /** Abas sobre a mesa: a grade de receitas e a oficina de Acabamentos são telas separadas. */
  function tableTabs(): HTMLElement {
    const tab = (text: string, icon: number, on: boolean, x: number) => {
      const el = at(button('win-tab top', text, () => { finishing = on; ghost = null; build(); }, itemIcon(icon)), x, -28);
      el.setAttribute('role', 'tab');
      el.setAttribute('aria-selected', String(finishing === on));
      if (deps.isTouch()) el.append(text);
      return el;
    };
    const el = h('win-tabs', tab('Fabricação', B.WORKBENCH, false, 0), tab('Acabamentos de blocos', B.STONE_BRICKS, true, 27));
    el.setAttribute('role', 'tablist');
    return el;
  }

  function creativeParts(touch: boolean): { tabs: HTMLElement; upper: Node[]; bag: HTMLElement } {
    const tabs: readonly (Tab & { row?: 'top' | 'bottom'; right?: boolean })[] = touch ? TOUCH_TABS : DESKTOP_TABS;
    const current = tabs.find(t => t.id === tabId) ?? tabs.find(t => t.id === 'construcao')!;
    const count = { top: 0, bottom: 0 };
    const tabEls = tabs.map(tab => {
      const row = tab.row ?? 'top';
      const column = tab.right ? 6 : count[row]++;
      const el = at(button(`win-tab ${row}`, tab.label, () => { tabId = tab.id; query = ''; build(); }, itemIcon(tab.icon)),
        column === 6 ? 169 : column * 27, row === 'top' ? -28 : 132);
      el.setAttribute('role', 'tab');
      el.setAttribute('aria-selected', String(tab === current));
      el.dataset.tab = tab.id;
      return el;
    });
    const bar = h('win-tabs', ...tabEls);
    bar.setAttribute('role', 'tablist');
    if (current.id === 'inventario') {
      const armor = touch ? [at(group('armor', REGION.ARMOR, 4), 0, 0)]
        : ([[53, 5], [53, 32], [107, 5], [107, 32]] as const).map(([x, y], i) => at(cell(REGION.ARMOR, i), x, y));
      const own = bag(54, false);
      own.append(at(cell(REGION.DESTROY, 0), 172, 111));
      return { tabs: bar, upper: [...armor, makeDoll(73, 6, 32, 43), at(group('offhand', REGION.OFFHAND, 1), 34, 19)], bag: own };
    }
    catalog = createScrollGrid({
      fixed: touch ? undefined : { cols: 9, rows: 5 }, empty: 'Nenhum item',
      cell(id) {
        const el = h('slot cell');
        el.dataset.region = String(REGION.CATALOG);
        el.dataset.index = String(id);
        el.tabIndex = -1;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', `Catálogo, ${displayItem(id)}`);
        paintStack(el, { id, count: 1 });
        return el;
      },
    });
    const list = catalog;
    const searching = current.id === 'busca';
    const upper: Node[] = [at(label(current.label), 8, 6)];
    if (searching || touch) {
      const field = textField({
        label: 'Buscar itens', value: query,
        onInput(value) {
          query = value;
          // No toque a busca vale para o catálogo todo, sem trocar de aba antes.
          if (!searching && value) {
            tabId = 'busca';
            for (const el of tabEls) el.setAttribute('aria-selected', String(el.dataset.tab === tabId));
          }
          list.setItems(catalogItems(value ? { sections: [] } : current, value));
        },
      });
      field.type = 'search';
      field.placeholder = 'Buscar...';
      upper.push(at(field, 80, 4));
      if (!touch) queueMicrotask(() => field.focus());
    }
    upper.push(at(list.el, 8, 17), at(list.bar, 174, 17));
    list.setItems(catalogItems(current, query));
    const own = h('bag');
    if (touch) own.append(label('Inventário', 'bag-title'), group('nine backpack', REGION.BACKPACK, 27));
    own.append(at(group('nine hotbar', REGION.HOTBAR, 9), 8, 111));
    return { tabs: bar, upper, bag: own };
  }
  let query = '';

  /** Refaz a Janela inteira. Só ao abrir, trocar de aba ou de disposição; itens passam por `refresh`. */
  function build(): void {
    if (!open) return;
    detach();
    const { kind, storage } = sync.view;
    const touch = deps.isTouch();
    cells = [];
    book = finishView = catalog = doll = parts = null;
    // Em telas baixas em pé ele cobriria a Mochila, então espera o toque.
    bookOpen ??= touch && (innerWidth > innerHeight || innerHeight >= 700); // no Bedrock o livro já abre junto (minecraft.wiki/w/Recipe_book#Bedrock_Edition)
    const g = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--g')) || 1;
    const catalogOpen = kind === 'inventory' && creative;
    const table = kind === 'workbench';
    const rows = Math.ceil(storage.length / 9);

    let tabs: HTMLElement | null = null, upper: Node[], lower: HTMLElement;
    if (catalogOpen) ({ tabs, upper, bag: lower } = creativeParts(touch));
    else {
      lower = bag(kind === 'chest' ? 31 + rows * 18 : 84, kind !== 'inventory' || touch);
      if (kind === 'chest') upper = [at(label(rows > 3 ? 'Baú grande' : 'Baú'), 8, 6), at(group('nine storage', REGION.STORAGE, storage.length), 7, 17)];
      else if (kind === 'furnace') upper = furnaceParts();
      else if (table && finishing) {
        finishView = createFinishesView({ touch, view: () => sync.view, onMake: makeFinish });
        upper = [at(label('Acabamentos'), 8, 6), finishView.el];
      } else upper = table ? tableParts() : inventoryParts();
      if (table) tabs = tableTabs();
    }
    const crafting = !catalogOpen && (kind === 'inventory' || (table && !finishing));
    if (crafting && bookOpen) {
      book = createRecipeBook({ table, paged: !touch, view: () => sync.view, onClose: () => { bookOpen = false; build(); } });
    }

    const panel = h(`invpanel ${kind}${catalogOpen ? ' creative' : ''}${finishView ? ' finishing' : ''}${doll && catalogOpen ? ' own' : ''}`);
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', kind === 'inventory' ? 'Inventário' : kind === 'chest' ? 'Baú' : kind === 'furnace' ? 'Fornalha' : 'Mesa de trabalho');
    panel.style.setProperty('--h', String(catalogOpen ? 136 : kind === 'chest' ? 114 + rows * 18 : 166));
    if (tabs) panel.append(tabs);
    if (touch) panel.append(button('win-close', 'Fechar inventário', close, document.createTextNode('×')));
    panel.append(h('upper', ...upper), lower);
    screen = h('invscreen' + (touch ? ' touch' : ' java') + (book ? ' with-book' : '') +
      (book && !touch && innerWidth < BOOK_BESIDE * g ? ' narrow' : ''));
    if (touch) {
      if (book) panel.append(book.el);
      const drop = button('win-drop', 'Soltar no Mundo', () => {}, document.createTextNode('Soltar'));
      drop.dataset.outside = '';
      panel.append(h('win-foot', status, drop, details));
      screen.append(panel);
    } else screen.append(...book ? [book.el] : [], panel, status, details);
    details.textContent = '';
    const kept = focusedControls();
    focus = createSlotFocus(screen, el => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      gestureHost.point(el, (left + right) / 2, (top + bottom) / 2, false);
    });
    root.replaceChildren(screen, cursorEl);
    hovered = { ...hovered, el: null };
    detach = attachGestures(screen, gestureHost, deps.binds);
    refresh();
    // O TypeScript não vê que makeDoll o preencheu.
    (doll as Doll | null)?.look(hovered.x, hovered.y);
    const buttons = [...screen.querySelectorAll<HTMLElement>('button')].filter(el => el.getClientRects().length > 0);
    const again = kept.map(name => buttons.find(el => el.getAttribute('aria-label') === name)).find(el => el);
    (again ?? panel).focus({ preventScroll: true });
  }
  /** Botões que podem receber de volta o foco quando a Janela é refeita, do melhor ao pior. Em tela estreita, abrir e fechar o livro são botões diferentes. */
  function focusedControls(): string[] {
    const el = document.activeElement;
    if (!el || !root.contains(el)) return [];
    const name = el.matches('button') ? el.getAttribute('aria-label') : null;
    return [...name ? [name] : [], ...el.closest('.book, .book-button') ? ['Livro de receitas', 'Fechar o livro de receitas'] : []];
  }

  // ---- redesenho -------------------------------------------------------------------

  function refresh(): void {
    if (!open || !screen) return;
    const w = shown();
    const size = w.grid.length === 9 ? 3 : 2;
    if (ghost && !isEmpty(craftResult(w.grid))) ghost = null;
    const width = ghost?.shaped ? ghost.w : size;
    for (const { el, ref } of cells) {
      const real = stackIn(w, ref);
      let stack = real;
      const inGrid = ref.region === REGION.CRAFT || (w.kind === 'workbench' && ref.region === REGION.STORAGE && ref.index < 9);
      const isResult = ref.region === REGION.RESULT || (w.kind === 'workbench' && ref.region === REGION.STORAGE && ref.index === 9);
      if (ghost && isEmpty(real)) {
        const column = ref.index % size;
        const id = isResult ? ghost.result : inGrid && column < width ? ghost.pattern[Math.floor(ref.index / size) * width + column] : 0;
        if (id) stack = { id, count: isResult ? ghost.resultCount : 1 };
      }
      const isGhost = stack !== real;
      paintStack(el, stack);
      el.classList.toggle('ghost', isGhost);
      if (isGhost) delete el.dataset.item;
      const name = isEmpty(real) ? 'vazio' : displayItem(real!.id);
      const active = ref.region === REGION.HOTBAR && ref.index === items.hotbarSlot;
      el.classList.toggle('sel', active);
      const amount = !isEmpty(real) && real!.count > 1 ? `${real!.count} × ` : '';
      el.setAttribute('aria-label', ref.region === REGION.DESTROY ? 'Destruir item'
        : `${placeName(w.kind, ref)}, ${amount}${name}${active ? ', em uso' : ''}`);
    }
    paintStack(cursorEl, w.cursor);
    screen.classList.toggle('holding', !isEmpty(w.cursor));
    status.replaceChildren(...isEmpty(w.cursor) ? [] : [itemIcon(w.cursor.id), movingLabel(w.cursor)]);
    book?.refresh();
    finishView?.refresh();
    focus.refresh();
    refreshFurnace();
    refreshTooltip();
  }

  function movingLabel({ id, count }: Stack): HTMLElement {
    const el = document.createElement('span');
    el.textContent = `Movendo ${count} × ${displayItem(id)}`;
    return el;
  }

  function refreshFurnace(): void {
    if (!parts) return;
    const burning = furnace.burn > 0;
    parts.flame.style.setProperty('--fill', String(burning ? Math.ceil(14 * Math.min(1, furnace.burn / Math.max(1, furnace.burnTotal))) : 0));
    parts.arrow.style.setProperty('--fill', String(Math.floor(24 * Math.min(1, furnace.cook / SMELT_TICKS))));
    parts.flame.setAttribute('aria-label', `Combustível ${Math.ceil(furnace.burn / 20)} s`);
    parts.arrow.setAttribute('aria-label', `Progresso ${Math.round(100 * furnace.cook / SMELT_TICKS)}%`);
  }

  function linesFor(el: HTMLElement): TooltipLine[] {
    const ref = { region: Number(el.dataset.region), index: Number(el.dataset.index) };
    if (ref.region === REGION.DESTROY) return [{ text: 'Destruir item' }];
    if (ref.region === REGION.RECIPE) {
      const recipe = RECIPES.find(r => r.id === ref.index);
      return recipe && book ? [{ text: displayItem(recipe.result) }, ...book.notes(el).map(text => ({ text, color: '#aaaaaa' }))] : [];
    }
    const stack = stackIn(sync.view, ref);
    return describeStack(stack, ref.region === REGION.CATALOG ? [sectionLabel(ref.index)] : []);
  }
  function refreshTooltip(): void {
    const { el, x, y, touch } = hovered;
    if (!open || !el?.isConnected || touch || !isEmpty(shown().cursor)) tooltip.hide();
    else tooltip.show(linesFor(el), x, y);
  }

  function notify(text: string): void {
    details.textContent = text;
    details.classList.add('notice');
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => { details.classList.remove('notice'); details.textContent = ''; }, NOTICE_MS);
  }

  // ---- ações --------------------------------------------------------------------------

  function makeFinish(all: boolean): void {
    if (!finishView) return;
    const { notice } = sync.act({ mode: all ? 'quickMove' : 'pickup', region: REGION.FINISH, index: finishView.selected, button: 0 });
    if (notice) notify(notice === 'full' ? 'Libere espaço no Inventário.' : 'Falta o material deste Acabamento.');
  }

  const gestureHost = {
    get view() { return sync.view; },
    get creative() { return creative; },
    get focus() { return focus; },
    stackAt: (ref: SlotRef) => stackIn(sync.view, ref),
    act(action: WindowAction) {
      ghost = null;
      sync.act(action);
      refresh();
    },
    preview(action: WindowAction | null) {
      preview = action && sync.preview(action);
      refresh();
      const inPath = new Set(action?.slots?.map(s => `${s.region}:${s.index}`));
      for (const { el, ref } of cells) el.classList.toggle('dragged', inPath.has(`${ref.region}:${ref.index}`));
    },
    choose(el: HTMLElement, { all, alternatives }: { all: boolean; alternatives: boolean }) {
      if (Number(el.dataset.region) === REGION.FINISH) { finishView?.select(Number(el.dataset.index)); return; }
      if (!book) return;
      if (alternatives) { book.toggleAlternatives(el); return; }
      const recipe = book.pick(el);
      if (!recipe) return;
      ghost = null;
      const { notice } = sync.act({ mode: all ? 'quickMove' : 'pickup', region: REGION.RECIPE, index: recipe.id, button: 0 });
      if (notice === 'missing') { ghost = recipe; notify('Faltam ingredientes para esta receita.'); }
      else if (notice) notify('Libere espaço no Inventário antes de trocar a receita.');
      if (screen?.classList.contains('narrow')) { bookOpen = false; build(); } else refresh();
    },
    equip(item: number) {
      if (itemDef(item)) deps.sendPick(item);
    },
    stored: deps.selectSlot,
    point(el: HTMLElement | null, x: number, y: number, touch: boolean) {
      if (touch && el && !details.classList.contains('notice')) {
        details.textContent = linesFor(el).map(line => line.text.trim()).filter(Boolean).join(' · ').replaceAll(': · ', ': ');
      }
      hovered = { el, x, y, touch };
      cursorEl.style.transform = `translate(${x}px, ${y}px)`;
      cursorEl.classList.toggle('finger', touch);
      doll?.look(x, y);
      refreshTooltip();
    },
  };

  function show(): void {
    open = true;
    query = '';
    ghost = null;
    controls.hold('janela', close);
    build();
  }
  function shut(byServer: boolean): void {
    open = false;
    preview = ghost = null;
    detach();
    detach = () => {};
    screen = null;
    cells = [];
    book = finishView = catalog = doll = parts = null;
    root.replaceChildren();
    tooltip.hide();
    if (byServer) sync.open('inventory'); else sync.close();
    controls.release('janela');
  }
  function close(): void {
    if (!open) return;
    deps.sendClose();
    shut(false);
  }

  let f3 = false;
  window.addEventListener('keydown', e => {
    if (e.code === 'F3') f3 = true;
    else if (e.code === 'KeyH' && f3 && open) { toggleAdvancedTooltips(); refreshTooltip(); }
  });
  window.addEventListener('keyup', e => { if (e.code === 'F3') f3 = false; });
  let wasTouch = deps.isTouch();
  window.addEventListener('resize', () => {
    tooltip.hide(); // o slot sob o ponteiro mudou de lugar
    // Girar o aparelho não muda a árvore; trocar de entrada ou ficar sem espaço para o livro, sim.
    const narrow = !!book && !wasTouch;
    if (open && (deps.isTouch() !== wasTouch || narrow)) build();
    wasTouch = deps.isTouch();
  });

  return {
    get isOpen() { return open; },
    get slots() {
      const { kind, grid, storage } = sync.view;
      return kind === 'workbench' ? [...grid, craftResult(grid)] : storage;
    },
    openInventory: show,
    openContainer(kind, slots) {
      finishing = false;
      furnace = { burn: 0, cook: 0, burnTotal: 1 };
      const name: WindowKind = kind === 0 ? 'chest' : kind === 1 ? 'furnace' : 'workbench';
      sync.open(name, slots);
      show();
    },
    close,
    // O servidor só fecha Janelas de bloco. Se a de agora é o Inventário, o aviso é de uma que o jogador já trocou.
    closedByServer() { if (open && sync.view.kind !== 'inventory') shut(true); },
    dropHotbar(slot) { sync.act({ mode: 'throw', region: REGION.HOTBAR, index: slot, button: 1 }); },
    refreshItems: refresh,
    confirmItems({ inv, armor, offhand, cursor, craftGrid }) {
      sync.confirmItems({ inventory: inv, armor, offhand, cursor, grid: craftGrid });
    },
    confirmSlots: sync.confirmSlots,
    confirmAction: sync.ack,
    setFurnace(state) { furnace = state; refreshFurnace(); },
    setCreative(next) {
      if (next === creative) return;
      creative = next;
      if (open && sync.view.kind === 'inventory') { query = ''; build(); }
    },
  };
}
