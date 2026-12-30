// Pokédex virtualizada: barra de busca/filtro, contagem acessível e grade que só monta as linhas
// visíveis (4 colunas × 4 linhas + 1 de folga em cada lado = no máximo 7 linhas, 28 cartões no DOM).

import {
  speciesByKind, speciesDisplayName, speciesTypeLabel, TYPE_COLORS, type PokemonType,
} from '@marcocraft/shared';
import { createScrollGrid, type ScrollGrid } from '../catalog-view.js';
import {
  DEX_TYPE_OPTIONS, cachedPortrait, filterDex,
} from './pokedex-model.js';
import './pokedex.css';

export interface PokedexGuide {
  has(kind: number): boolean;
  readonly discovered: ReadonlySet<number>;
  readonly seenCount: number;
  readonly total: number;
}

export interface PokedexView {
  readonly root: HTMLElement;
  dispose(): void;
}

const COLS = 4;
const ROWS = 4;
const OVERSCAN = 1;
const WARNING_TEXT = 'Busca e filtro mostram apenas espécies descobertas; as não vistas continuam ocultas.';

const padded = (no: number) => `#${String(no).padStart(3, '0')}`;

export function createPokedexView({ seen, keyFor }: {
  seen: PokedexGuide;
  keyFor: (action: 'register' | 'mount' | 'use') => string;
}): PokedexView {
  const root = document.createElement('div');
  root.className = 'dex';

  const toolbar = document.createElement('div');
  toolbar.className = 'dex-toolbar';

  const search = document.createElement('input');
  search.className = 'g-field dex-search';
  search.type = 'search';
  search.placeholder = 'Nome, slug ou número...';
  search.autocomplete = 'off';
  search.spellcheck = false;
  search.setAttribute('aria-label', 'Buscar na Pokédex');
  search.setAttribute('aria-controls', 'dex-grid');

  const typeFilter = document.createElement('select');
  typeFilter.className = 'dex-type';
  typeFilter.setAttribute('aria-label', 'Filtrar por tipo');
  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = 'Todos os tipos';
  typeFilter.append(allOption);
  for (const { value, label } of DEX_TYPE_OPTIONS) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    typeFilter.append(option);
  }
  // O menu de telas já usa as setas para andar entre controles; no select elas são do próprio campo.
  typeFilter.addEventListener('keydown', event => {
    const key = (event as KeyboardEvent).key;
    if (key.startsWith('Arrow') || key === 'Home' || key === 'End') event.stopPropagation();
  });

  toolbar.append(search, typeFilter);

  const status = document.createElement('p');
  status.className = 'dex-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');

  const warning = document.createElement('p');
  warning.className = 'g-text dex-warning';
  warning.id = 'dex-warning';
  warning.textContent = WARNING_TEXT;
  warning.hidden = true;
  search.setAttribute('aria-describedby', 'dex-warning');

  const gridWrap = document.createElement('div');
  gridWrap.className = 'dex-gridwrap';

  let query = '';
  let selectedType: PokemonType | '' = '';
  let ids: number[] = filterDex({ discovered: seen.discovered }).ids;
  let activeKind: number | null = ids[0] ?? null;
  let focusedKind: number | null = null;
  let focusInGrid = false;
  let disposed = false;

  const cleanups: (() => void)[] = [];

  function cellOf(kind: number): HTMLElement | null {
    for (const node of Array.from(root.querySelectorAll('[data-dex-kind]')) as HTMLElement[]) {
      if (Number(node.dataset.dexKind) === kind) return node;
    }
    return null;
  }

  function renderedCards(): HTMLElement[] {
    return Array.from(root.querySelectorAll('[data-dex-kind]')) as HTMLElement[];
  }

  function sync(): void {
    if (disposed) return;
    const layout = grid.layout();
    const cols = Math.max(1, layout.cols);
    const rows = layout.rows || Math.ceil(ids.length / cols);
    grid.el.setAttribute('aria-rowcount', String(rows));
    grid.el.setAttribute('aria-colcount', String(cols));

    const sizer = grid.el.children[0] as HTMLElement | undefined;
    const kindIndex = new Map<number, number>();
    ids.forEach((kind, index) => kindIndex.set(kind, index));
    if (sizer) {
      sizer.setAttribute('role', 'presentation');
      for (const row of Array.from(sizer.children) as HTMLElement[]) {
        const firstKind = Number(((row.children[0] as HTMLElement | undefined)?.dataset.dexKind) ?? NaN);
        const firstIndex = kindIndex.get(firstKind);
        row.setAttribute('role', 'row');
        if (firstIndex !== undefined) row.setAttribute('aria-rowindex', String(Math.floor(firstIndex / cols) + 1));
        Array.from(row.children).forEach((cell, column) => {
          (cell as HTMLElement).setAttribute('aria-colindex', String(column + 1));
        });
      }
    }

    const cards = renderedCards();
    if (!cards.length) return;
    const byKind = new Map<number, HTMLElement>();
    for (const card of cards) byKind.set(Number(card.dataset.dexKind), card);

    const anchor = focusInGrid && focusedKind !== null ? focusedKind : activeKind;
    const anchorIndex = anchor !== null ? kindIndex.get(anchor) : undefined;
    let chosen: number | null = null;
    if (anchor !== null && byKind.has(anchor)) {
      chosen = anchor;
    } else {
      let bestDiff = Infinity;
      for (const kind of byKind.keys()) {
        const index = kindIndex.get(kind);
        if (index === undefined) continue;
        const diff = anchorIndex === undefined ? index : Math.abs(index - anchorIndex);
        if (diff < bestDiff || (diff === bestDiff && chosen !== null && index < (kindIndex.get(chosen) ?? 0))) {
          bestDiff = diff;
          chosen = kind;
        }
      }
    }
    if (chosen === null) return;
    activeKind = chosen;
    for (const [kind, card] of byKind) card.tabIndex = kind === chosen ? 0 : -1;

    if (focusInGrid) {
      focusedKind = chosen;
      const target = byKind.get(chosen)!;
      if (document.activeElement !== target) target.focus({ preventScroll: true });
    }
  }

  function updateStatus(): void {
    const filtered = query.trim() !== '' || selectedType !== '';
    const parts = [`${seen.seenCount}/${seen.total} espécies descobertas`];
    if (filtered) parts.push(ids.length === 1 ? '1 resultado' : `${ids.length} resultados`);
    status.textContent = parts.join(' · ');
    warning.hidden = !(filtered && seen.seenCount < seen.total);
  }

  function apply(): void {
    const result = filterDex({ query, type: selectedType, discovered: seen.discovered });
    const previousActive = activeKind;
    const wasFocused = focusInGrid;
    ids = result.ids;
    activeKind = previousActive !== null && ids.includes(previousActive) ? previousActive : ids[0] ?? null;
    if (!ids.length) {
      focusInGrid = false;
      focusedKind = null;
      activeKind = null;
    }
    grid.setItems(ids);
    if (wasFocused && !ids.length) search.focus({ preventScroll: true });
    updateStatus();
  }

  function focusKind(kind: number): void {
    const index = ids.indexOf(kind);
    if (index < 0) return;
    focusInGrid = true;
    focusedKind = kind;
    activeKind = kind;
    const layout = grid.layout();
    const cols = Math.max(1, layout.cols);
    const rowHeight = layout.rowHeight || 1;
    const row = Math.floor(index / cols);
    const top = row * rowHeight;
    const bottom = top + rowHeight;
    const height = grid.el.clientHeight || rowHeight;
    let nextTop = grid.el.scrollTop;
    if (top < nextTop) nextTop = top;
    else if (bottom > nextTop + height) nextTop = bottom - height;
    if (Math.round(nextTop) !== grid.el.scrollTop) {
      grid.el.scrollTop = Math.round(nextTop);
      grid.refresh();
    } else {
      sync();
    }
    const cell = cellOf(kind);
    if (cell && document.activeElement !== cell) cell.focus({ preventScroll: true });
  }

  function onGridKeyDown(event: Event): void {
    const key = (event as KeyboardEvent).key;
    if ((event as KeyboardEvent).defaultPrevented || (event as KeyboardEvent).ctrlKey ||
      (event as KeyboardEvent).altKey || (event as KeyboardEvent).metaKey) return;
    if (!ids.length) return;
    const target = event.target as HTMLElement | null;
    const kind = target?.dataset?.dexKind;
    const index = kind !== undefined ? ids.indexOf(Number(kind)) : -1;
    if (index < 0) return;
    const layout = grid.layout();
    const cols = Math.max(1, layout.cols);
    const rowHeight = layout.rowHeight || 1;
    const visibleRows = Math.max(1, Math.floor((grid.el.clientHeight || rowHeight) / rowHeight));
    const page = Math.max(1, cols * visibleRows);
    let next = index;
    switch (key) {
      case 'ArrowLeft': next = index - 1; break;
      case 'ArrowRight': next = index + 1; break;
      case 'ArrowUp': next = index - cols; break;
      case 'ArrowDown': next = index + cols; break;
      case 'Home': next = 0; break;
      case 'End': next = ids.length - 1; break;
      case 'PageUp': next = index - page; break;
      case 'PageDown': next = index + page; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    next = Math.max(0, Math.min(ids.length - 1, next));
    if (next !== index) focusKind(ids[next]!);
  }

  function makeCell(kind: number): HTMLElement {
    const card = document.createElement('article');
    const found = seen.has(kind);
    card.className = 'dex-card' + (found ? '' : ' unseen');
    card.dataset.dexKind = String(kind);
    card.setAttribute('role', 'gridcell');
    card.tabIndex = -1;

    const species = speciesByKind(kind);
    const no = document.createElement('small');
    no.className = 'dex-no';
    no.textContent = padded(species?.no ?? 0);

    if (found && species) {
      const name = speciesDisplayName(kind, true) ?? species.name;
      const type = speciesTypeLabel(kind);
      card.style.setProperty('--type', TYPE_COLORS[species.types[0]] ?? '#8e8e8e');
      const art = cachedPortrait(kind);
      const label = document.createElement('strong');
      label.className = 'dex-name';
      label.textContent = name;
      const types = document.createElement('small');
      types.className = 'dex-types';
      types.textContent = type;
      card.setAttribute('aria-label', `${padded(species.no)} ${name}, ${type}. Registrado.`);
      card.append(no, art, label, types);
    } else {
      // Não vistas: sem nome, tipo, cor da espécie nem retrato; nada aqui consulta a identidade.
      const art = document.createElement('span');
      art.className = 'dex-art dex-unseen-art';
      art.setAttribute('aria-hidden', 'true');
      art.textContent = '?';
      const label = document.createElement('strong');
      label.className = 'dex-name';
      label.textContent = '???';
      const types = document.createElement('small');
      types.className = 'dex-types';
      types.textContent = 'Não registrado';
      card.setAttribute('aria-label', `${padded(species?.no ?? 0)}, ???, não registrado.`);
      card.append(no, art, label, types);
    }

    card.addEventListener('focus', () => {
      focusInGrid = true;
      activeKind = kind;
      focusedKind = kind;
      for (const other of renderedCards()) {
        other.tabIndex = Number(other.dataset.dexKind) === kind ? 0 : -1;
      }
    });
    card.addEventListener('blur', event => {
      const related = (event as FocusEvent).relatedTarget as Node | null;
      if (related) {
        if (!grid.el.contains(related)) {
          focusInGrid = false;
          focusedKind = null;
        }
        return;
      }
      // Ao reciclar a linha, o foco some antes de o sync escolher a célula vizinha. Só desiste
      // depois que o desenho termina: se o foco realmente saiu para a página, a célula continua
      // conectada e ninguém dentro da grade ficou ativo.
      queueMicrotask(() => {
        if (disposed || !card.isConnected) return;
        const active = document.activeElement as Node | null;
        if (active && grid.el.contains(active)) return;
        focusInGrid = false;
        focusedKind = null;
      });
    });
    return card;
  }

  let grid!: ScrollGrid;
  grid = createScrollGrid({
    fixed: { cols: COLS, rows: ROWS },
    overscan: OVERSCAN,
    empty: 'Nenhuma espécie descoberta encontrada',
    cell: makeCell,
    onDraw: () => sync(),
  });
  grid.el.id = 'dex-grid';
  grid.el.classList.add('dex-grid');
  grid.el.setAttribute('role', 'grid');
  grid.el.setAttribute('aria-label', 'Pokédex');
  grid.el.addEventListener('keydown', onGridKeyDown);
  cleanups.push(() => grid.el.removeEventListener('keydown', onGridKeyDown));
  grid.bar.classList.add('dex-bar');

  const onSearch = () => { query = search.value; apply(); };
  search.addEventListener('input', onSearch);
  cleanups.push(() => search.removeEventListener('input', onSearch));
  const onType = () => { selectedType = (typeFilter.value || '') as PokemonType | ''; apply(); };
  typeFilter.addEventListener('change', onType);
  cleanups.push(() => typeFilter.removeEventListener('change', onType));

  const onDocumentFocus = (event: Event) => {
    const target = event.target as Node | null;
    if (!target || !grid.el.contains(target)) {
      focusInGrid = false;
      focusedKind = null;
    }
  };
  document.addEventListener('focusin', onDocumentFocus);
  cleanups.push(() => document.removeEventListener('focusin', onDocumentFocus));

  gridWrap.append(grid.el, grid.bar);

  const helpDesktop = document.createElement('p');
  helpDesktop.className = 'g-text journal-desktop';
  helpDesktop.textContent = `Mire na criatura e pressione ${keyFor('register')} para registrar. A Pokédex do Tema Aurora só existe em mundo de tema Pokémon; o progresso é compartilhado entre esses mundos. Busca e filtro olham só as espécies descobertas. Com a Pokébola na mão, pressione ${keyFor('use')} mirando a criatura para capturar ou o chão para soltar. Com uma Pokébola ocupada, use na criatura selvagem para duelar: Atacar [1], Defender [2], Especial [3] e Fugir [4]. Uma vitória evolui a forma na mesma Esfera. Zekrom vive no alto das montanhas e Kyogre, na água: os dois pedem a Esfera Mestra. Use ${keyFor('mount')} para montar ou desmontar.`;
  const helpTouch = document.createElement('p');
  helpTouch.className = 'g-text journal-touch';
  helpTouch.textContent = 'Arraste a tela para mirar e toque em Registrar. A Pokédex do Tema Aurora só existe em mundo de tema Pokémon; o progresso é compartilhado entre esses mundos. Busca e filtro olham só as espécies descobertas. Selecione a Pokébola na barra rápida e toque em Usar mirando na criatura para capturá-la, ou no chão para soltá-la. Com uma Pokébola ocupada, toque em Desafiar na criatura selvagem para duelar: toque em Atacar, Defender, Especial ou Fugir. Uma vitória evolui a forma na mesma Esfera. Zekrom vive no alto das montanhas e Kyogre, na água: os dois pedem a Esfera Mestra. Perto de uma montaria, toque em Montar. Use Subir e Descer para voar e Sair para desmontar.';

  root.append(toolbar, status, warning, gridWrap, helpDesktop, helpTouch);
  updateStatus();
  grid.setItems(ids);
  sync();

  return {
    root,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
}
