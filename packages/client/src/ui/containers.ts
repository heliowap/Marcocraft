// Janelas de itens: inventário, catálogo criativo, baú, fornalha e mesa de trabalho.

import './containers.css';
import { FINISH_RECIPE, RECIPES, Stack, finishes, isEmpty } from '@blocaria/shared';
import { displayItem } from '../aurora.js';
import { CatalogView } from '../catalog-view.js';
import type { PlayControls } from '../play-controls.js';
import { INV_REGION, type SlotAction } from '../slot-actions.js';
import type { PlayerItems } from './items.js';
import { VIEW_REGION, itemIcon, type SlotSpec, type Slots } from './slot.js';

type WindowKind = 'inventory' | 'creative' | 'chest' | 'furnace' | 'workbench';

export interface FurnaceState { burn: number; cook: number; burnTotal: number }

export interface Containers {
  readonly isOpen: boolean;
  /** Conteúdo do bloco aberto, como o servidor confirmou por último. */
  readonly slots: Stack[];
  /** Abre a janela do próprio jogador e tira o controle da partida até fechar. */
  openInventory(creative: boolean): void;
  /** Abre a janela que o servidor mandou. `kind`: 0 baú, 1 fornalha, 2 mesa de trabalho. */
  openContainer(kind: number, slots: Stack[]): void;
  /** Avisa o servidor, que devolve ao Inventário o que ficou no Cursor e na grade. */
  close(): void;
  /** As quatro entradas abaixo redesenham a janela aberta, sem perder rolagem; fechada, só guardam. */
  refreshItems(): void;
  setSlots(slots: Stack[]): void;
  setFurnace(state: FurnaceState): void;
  /** Troca entre Inventário e catálogo quando muda o Modo de jogo. */
  setCreative(creative: boolean): void;
}

function div(className: string, ...children: (Node | string)[]): HTMLDivElement {
  const el = document.createElement('div');
  if (className) el.className = className;
  el.append(...children);
  return el;
}

function pxButton(label: string, className = 'px'): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.textContent = label;
  return el;
}

function inline(gap: number, ...children: Node[]): HTMLDivElement {
  const el = div('', ...children);
  el.style.cssText = `display:flex;align-items:center;gap:${gap}px;`;
  return el;
}

export function createContainers(
  root: HTMLElement,
  items: PlayerItems,
  slots: Slots,
  controls: PlayControls,
  act: (action: SlotAction) => void,
): Containers {
  let open: WindowKind | null = null;
  let content: Stack[] = [];
  let furnace: FurnaceState = { burn: 0, cook: 0, burnTotal: 1 };
  let inspecting = false;
  let inspectedText = '';
  const catalog = new CatalogView();
  const workshop = new CatalogView();
  let workshopOpen = false;
  let finishId = 0;

  function show(kind: WindowKind): void {
    open = kind;
    controls.hold('janela', close);
    render();
  }

  function close(): void {
    if (!open) return;
    act({ type: 'close' });
    open = null;
    workshopOpen = inspecting = false;
    finishId = 0;
    inspectedText = '';
    root.replaceChildren();
    slots.hideTooltip();
    controls.release('janela');
  }

  // ---- peças ---------------------------------------------------------------

  /** Em «Detalhes», tocar num slot descreve o item em vez de movê-lo. */
  const slot = (spec: SlotSpec) => slots.make({
    ...spec,
    intercept(gesture, description) {
      if (!inspecting) return false;
      if (gesture === 'primary') {
        inspectedText = description.replaceAll('\n', ' · ');
        const details = root.querySelector('.invdetails');
        if (details) details.textContent = inspectedText;
      }
      return true;
    },
  });

  function grid(stacks: (Stack | undefined)[], region: number, cols: number): HTMLDivElement {
    const el = div('invgrid');
    for (let start = 0; start < stacks.length; start += cols) {
      el.append(div('invrow', ...stacks.slice(start, start + cols)
        .map((stack, i) => slot({ region, index: start + i, stack }))));
    }
    return el;
  }

  const labelled = (label: string, el: Node) => div('', div('invtitle', label), el);

  function toolbar(): HTMLDivElement {
    const inspect = pxButton('Detalhes', 'px invinspect');
    const details = div('invdetails');
    details.setAttribute('role', 'status');
    const update = () => {
      inspect.setAttribute('aria-pressed', String(inspecting));
      details.hidden = !inspecting;
      details.textContent = inspectedText || 'Toque em um item ou em uma receita para ver os detalhes.';
    };
    inspect.addEventListener('click', () => {
      inspecting = !inspecting;
      inspectedText = '';
      update();
    });
    update();
    const closeButton = pxButton('Fechar');
    closeButton.setAttribute('aria-label', 'Fechar inventário');
    closeButton.addEventListener('click', close);
    return div('invclose', div('invtools', inspect, closeButton), details);
  }

  function crafting(kind: 'inventory' | 'workbench'): Node[] {
    const table = kind === 'workbench';
    const arrow = div('', '→');
    arrow.style.fontSize = '24px';
    const line = inline(16,
      table ? grid(content.slice(0, 9), INV_REGION.CONTAINER, 3) : grid([0, 1, 2, 3].map(i => items.craftGrid[i]), INV_REGION.CRAFT, 2),
      arrow,
      table ? slot({ region: INV_REGION.CONTAINER, index: 9, stack: content[9] })
        : slot({ region: INV_REGION.RESULT, index: 0, stack: items.craftResult }));
    return table ? [line, recipeBook(true), finishPicker()] : [line, recipeBook(false)];
  }

  function recipeBook(table: boolean): HTMLElement {
    const list = div('recipes');
    for (const r of RECIPES) {
      if (r.needsTable && !table) continue;
      const counts = new Map<number, number>();
      for (const id of r.pattern) if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
      const ingredients = [...counts].map(([id, count]) => `${count}× ${displayItem(id)}`).join(', ');
      const cell = slot({
        region: VIEW_REGION.RECIPE, index: r.id, stack: { id: r.result, count: r.resultCount },
        note: `Produz ${r.resultCount} · Ingredientes: ${ingredients}`,
        onActivate: () => act({ type: 'craft', recipe: r.id }),
      });
      cell.title = displayItem(r.result);
      list.append(cell);
    }
    return labelled('Livro de Receitas', list);
  }

  function finishPicker(): HTMLElement {
    const panel = document.createElement('details');
    panel.className = 'workshop';
    const summary = document.createElement('summary');
    summary.textContent = 'Acabamentos de blocos';
    panel.append(summary);
    // O catálogo só é montado na primeira abertura.
    const fill = () => {
      if (panel.childElementCount > 1) return;
      const make = pxButton('');
      const select = (id: number) => {
        finishId = id;
        const source = finishes.get(id)?.sourceId;
        const have = items.inv.some(s => s.id === source && s.count > 0);
        make.disabled = !have;
        make.textContent = source
          ? (have ? 'Criar ' : 'Falta material para ') + displayItem(id) + ' · 1× ' + displayItem(source)
          : 'Escolha um acabamento';
        for (const cell of panel.querySelectorAll<HTMLElement>('.slot')) {
          cell.classList.toggle('sel', Number(cell.dataset.item) === id);
        }
      };
      make.onclick = () => act({ type: 'craft', recipe: FINISH_RECIPE + finishId });
      panel.append(workshop.render(true, id => slot({
        region: VIEW_REGION.FINISH, index: id, stack: { id, count: 1 }, selected: finishId === id,
        note: 'Requer 1× ' + displayItem(finishes.get(id)!.sourceId),
        onActivate: () => select(id),
      }), close), make);
      select(finishId);
    };
    panel.open = workshopOpen;
    if (panel.open) fill();
    panel.ontoggle = () => {
      if (!panel.isConnected) return;
      workshopOpen = panel.open;
      if (panel.open) fill();
    };
    return panel;
  }

  function furnaceSlots(): Node[] {
    const cell = (index: number) => slot({ region: INV_REGION.CONTAINER, index, stack: content[index] });
    const { burn, burnTotal, cook } = furnace;
    return [
      inline(10, cell(0), cell(1), div('', '🔥→'), cell(2)),
      div('invtitle', `Combustível ${Math.round(burn)}/${Math.round(burnTotal)}  Progresso ${Math.round(cook)}%`),
    ];
  }

  function upperPart(kind: WindowKind): Node[] {
    switch (kind) {
      case 'inventory': case 'workbench': return crafting(kind);
      case 'chest': return [labelled('Baú', grid(content.slice(0, 27), INV_REGION.CONTAINER, 9))];
      case 'furnace': return furnaceSlots();
      case 'creative': return [catalog.render(false, id => slot({
        region: VIEW_REGION.CATALOG, index: id, stack: { id, count: 1 },
        onActivate: () => act({ type: 'pick', item: id }),
      }), close)];
    }
  }

  /** Cursor e barra rápida, fixos no rodapé para continuarem à mão em telas baixas. */
  function transferBar(): HTMLDivElement {
    const cursor = div('invcursor');
    cursor.setAttribute('role', 'status');
    if (isEmpty(items.cursor)) cursor.textContent = 'Selecione uma pilha e escolha onde guardar.';
    else {
      cursor.classList.add('moving');
      cursor.append(itemIcon(items.cursor.id), `Movendo ${items.cursor.count} × ${displayItem(items.cursor.id)}`);
    }
    const row = div('invrow');
    for (let i = 0; i < 9; i++) {
      const stack = items.inv[27 + i];
      const active = i === items.hotbarSlot;
      const cell = slot({ region: INV_REGION.HOTBAR, index: i, stack, selected: active });
      const name = !stack || isEmpty(stack) ? 'vazio' : displayItem(stack.id);
      cell.setAttribute('aria-label', `Barra rápida ${i + 1}, ${name}${active ? ', em uso' : ''}`);
      row.append(cell);
    }
    return div('invtransfer', cursor, div('invtitle', 'Barra rápida'), row);
  }

  /** Arrastar com o mouse equivale a clicar na origem e depois no destino. */
  function enableDrag(panel: HTMLElement, kind: WindowKind): void {
    const cells = new Set<HTMLElement>();
    const isOutput = (region: number, index: number) => region === INV_REGION.RESULT ||
      (region === INV_REGION.CONTAINER && ((kind === 'workbench' && index === 9) || (kind === 'furnace' && index === 2)));
    for (const cell of panel.querySelectorAll<HTMLElement>('.slot[data-region][data-index]')) {
      const region = Number(cell.dataset.region);
      if (region < 0 || isOutput(region, Number(cell.dataset.index))) continue;
      cells.add(cell);
      cell.draggable = Boolean(cell.dataset.item);
    }
    const target = (e: DragEvent) => (e.target as HTMLElement | null)?.closest<HTMLElement>('.slot');
    const click = (cell: HTMLElement) => act({
      type: 'click', region: Number(cell.dataset.region), slot: Number(cell.dataset.index), button: 0, shift: false,
    });
    let source: HTMLElement | undefined;
    panel.addEventListener('dragstart', e => {
      const cell = target(e);
      if (inspecting || !cell || !cells.has(cell) || !e.dataTransfer) { e.preventDefault(); return; }
      source = cell;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'slot');
    });
    panel.addEventListener('dragover', e => {
      const cell = target(e);
      if (!source || !cell || cell === source || !cells.has(cell)) return;
      e.preventDefault();
      cell.classList.add('drag-target');
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    });
    panel.addEventListener('dragleave', e => target(e)?.classList.remove('drag-target'));
    panel.addEventListener('dragend', () => {
      source = undefined;
      panel.querySelector('.drag-target')?.classList.remove('drag-target');
    });
    panel.addEventListener('drop', e => {
      const cell = target(e);
      if (!source || !cell || cell === source || !cells.has(cell)) return;
      e.preventDefault();
      cell.classList.remove('drag-target');
      const from = source;
      source = undefined;
      click(from);
      click(cell);
    });
  }

  function render(): void {
    if (!open) return;
    const scroll = (selector: string) => root.querySelector(selector)?.scrollTop ?? 0;
    const panelScroll = scroll('.invpanel'), catalogScroll = scroll('.creative-items');

    const backpack = labelled('Inventário', grid(items.inv.slice(0, 27), INV_REGION.INV, 9));
    const backpackWrap = div('', backpack);
    backpackWrap.style.marginTop = '10px';
    const equipment = div('invarmor',
      ...[0, 1, 2, 3].map(i => slot({ region: INV_REGION.ARMOR, index: i, stack: items.armor[i] })),
      slot({ region: INV_REGION.OFFHAND, index: 0, stack: items.offhand }));
    const panel = div('invpanel',
      toolbar(), div('invtop', div('invleft', ...upperPart(open)), equipment), backpackWrap, transferBar());
    if (matchMedia('(any-pointer: fine)').matches && isEmpty(items.cursor)) enableDrag(panel, open);

    const backdrop = div('invscreen', panel);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    root.replaceChildren(backdrop);
    panel.scrollTop = panelScroll;
    const catalogGrid = panel.querySelector('.creative-items');
    if (catalogGrid) catalogGrid.scrollTop = catalogScroll;
  }

  return {
    get isOpen() { return open !== null; },
    get slots() { return content; },
    openInventory(creative) { show(creative ? 'creative' : 'inventory'); },
    openContainer(kind, next) {
      content = next;
      show(kind === 0 ? 'chest' : kind === 1 ? 'furnace' : 'workbench');
    },
    close,
    refreshItems: render,
    setSlots(next) { content = next; render(); },
    setFurnace(state) {
      furnace = state;
      if (open === 'furnace') render();
    },
    setCreative(creative) {
      if (open !== 'inventory' && open !== 'creative') return;
      open = creative ? 'creative' : 'inventory';
      render();
    },
  };
}
