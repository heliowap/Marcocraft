// Acabamentos na mesa de trabalho: material, lista e resultado, na disposição do cortador de pedras.
// A troca é direta com a Mochila; nada passa pela grade 3×3.

import { REGION, finishes, isEmpty, type WindowState } from '@marcocraft/shared';
import { displayItem } from '../aurora.js';
import { createScrollGrid, finishItems } from '../catalog-view.js';
import { itemIcon } from './item-icon.js';
import { paintStack } from './slot.js';
import { textField } from './widgets.js';

export interface FinishesView {
  readonly el: HTMLElement;
  refresh(): void;
  /** Escolheu um Acabamento da lista. */
  select(id: number): void;
  readonly selected: number;
}

const memory = { source: -1, query: '', selected: 0 };

export function createFinishesView({ touch, view, onMake }: {
  touch: boolean;
  view: () => WindowState;
  onMake: (all: boolean) => void;
}): FinishesView {
  const el = document.createElement('div');
  el.className = 'finishes';
  const carried = () => new Set(view().inventory.filter(s => !isEmpty(s)).map(s => s.id));
  const sources = [...new Set([...finishes.values()].map(f => f.sourceId))];
  const usable = () => { const have = carried(); return sources.filter(id => have.has(id)); };
  if (memory.source < 0) memory.source = usable()[0] ?? 0;

  const material = document.createElement('button');
  material.type = 'button';
  material.className = 'finish-material';
  material.onclick = () => {
    // Percorre o que o jogador carrega; 0 mostra todos os Acabamentos.
    const options = [0, ...usable()];
    memory.source = options[(options.indexOf(memory.source) + 1) % options.length];
    list();
    refresh();
  };
  const search = textField({ label: 'Buscar acabamentos', value: memory.query, onInput: value => { memory.query = value; list(); } });
  search.type = 'search';
  search.placeholder = 'Buscar...';
  const grid = createScrollGrid({
    fixed: touch ? undefined : { cols: 4, rows: 3 },
    empty: 'Nenhum acabamento',
    cell(id) {
      const cell = document.createElement('div');
      cell.className = 'slot finish';
      cell.dataset.region = String(REGION.FINISH);
      cell.dataset.index = String(id);
      cell.tabIndex = -1;
      cell.setAttribute('role', 'button');
      cell.setAttribute('aria-label', displayItem(id));
      cell.classList.toggle('sel', id === memory.selected);
      paintStack(cell, { id, count: 1 });
      return cell;
    },
  });
  const output = document.createElement('button');
  output.type = 'button';
  output.className = 'slot big finish-output';
  output.onclick = e => onMake(e.shiftKey);
  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'finish-all';
  all.textContent = 'Tudo';
  all.setAttribute('aria-label', 'Converter todo o material');
  all.onclick = () => onMake(true);
  el.append(material, search, grid.el, grid.bar, output, all);

  const list = () => grid.setItems(finishItems(memory.source, memory.query));
  function refresh(): void {
    const have = carried();
    if (memory.source && !have.has(memory.source) && !finishes.get(memory.selected)) memory.source = usable()[0] ?? 0;
    material.replaceChildren(...memory.source ? [itemIcon(memory.source)] : [document.createTextNode('?')]);
    material.setAttribute('aria-label', memory.source
      ? `Material: ${displayItem(memory.source)}. Toque para trocar` : 'Todos os materiais. Toque para escolher um');
    material.title = memory.source ? displayItem(memory.source) : 'Todos os materiais';
    const chosen = finishes.get(memory.selected);
    const ready = !!chosen && have.has(chosen.sourceId);
    paintStack(output, chosen && { id: chosen.id, count: 1 });
    output.disabled = all.disabled = !ready;
    output.setAttribute('aria-label', !chosen ? 'Escolha um acabamento'
      : ready ? `Criar ${displayItem(chosen.id)}` : `Falta ${displayItem(chosen.sourceId)} para ${displayItem(chosen.id)}`);
  }
  list();
  return {
    el, refresh,
    get selected() { return memory.selected; },
    select(id) {
      memory.selected = id;
      grid.refresh();
      refresh();
    },
  };
}
