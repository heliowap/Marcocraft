// Livro de receitas: um botão por resultado, abas, busca e filtro do que dá para fabricar.
// Regras: minecraft.wiki/w/Recipe_book#Java_Edition.

import { B, ITEM, RECIPES, REGION, isEmpty, type Recipe, type WindowState } from '@marcocraft/shared';
import { displayItem } from '../aurora.js';
import { matches, section, type Section } from '../catalog-view.js';
import { itemIcon } from './item-icon.js';
import { paintStack } from './slot.js';
import { textField } from './widgets.js';

export interface RecipeBook {
  readonly el: HTMLElement;
  /** Itens mudaram: refaz a lista e marca o que dá para fabricar. */
  refresh(): void;
  /** Receita que o botão pede agora, já escolhida entre as alternativas. */
  pick(button: HTMLElement): Recipe | undefined;
  /** Mostra ou esconde as alternativas do botão. */
  toggleAlternatives(button: HTMLElement): void;
  /** Linhas de descrição do botão, sem o nome do item. */
  notes(button: HTMLElement): string[];
}

const TABS: { id: string; label: string; icon: number; sections: readonly Section[] }[] = [
  { id: 'todas', label: 'Todas as receitas', icon: ITEM.BUSSOLA, sections: [] },
  { id: 'equipamento', label: 'Equipamento', icon: ITEM.MACH_FER, sections: ['gear', 'weapons', 'armor'] },
  { id: 'construcao', label: 'Construção', icon: B.STONE_BRICKS, sections: ['base', 'stone', 'wood', 'ceramic', 'textile', 'glass', 'utility', 'light'] },
  { id: 'diversos', label: 'Alimentos e diversos', icon: 1402, sections: ['food', 'materials', 'nature', 'mineral', 'other'] },
  { id: 'circuitos', label: 'Circuitos', icon: B.SWITCH, sections: ['power'] },
];
const PAGE = 20;

const needs = (recipe: Recipe) => {
  const counts = new Map<number, number>();
  for (const id of recipe.pattern) if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  return counts;
};
const ingredients = (recipe: Recipe) => [...needs(recipe)].map(([id, n]) => `${n}× ${displayItem(id)}`).join(', ');

/** Aba, busca e filtro ficam como o jogador deixou, mesmo depois de fechar. */
const memory = { tab: 0, craftable: false, query: '', page: 0 };

/** `paged`: páginas de 5×4 (mouse); sem ela, a lista inteira rola (toque). */
export function createRecipeBook({ table, paged, view, onClose }: {
  table: boolean;
  paged: boolean;
  view: () => WindowState;
  /** Botão de fechar dentro do livro, para quando ele cobre a Janela. */
  onClose: () => void;
}): RecipeBook {
  const el = document.createElement('div');
  el.className = 'book';
  const groups = new Map<number, Recipe[]>();
  for (const recipe of RECIPES) {
    if (recipe.needsTable && !table) continue;
    groups.set(recipe.result, [...groups.get(recipe.result) ?? [], recipe]);
  }
  /** Próxima alternativa a mostrar quando nenhuma pode ser feita. */
  const turn = new Map<number, number>();
  let have = new Map<number, number>();
  const canMake = (recipe: Recipe) => [...needs(recipe)].every(([id, n]) => (have.get(id) ?? 0) >= n);

  const tabs = document.createElement('div');
  tabs.className = 'book-tabs';
  tabs.setAttribute('role', 'tablist');
  const tabButtons = TABS.map((tab, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'book-tab';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-label', tab.label);
    button.append(itemIcon(tab.icon));
    button.onclick = () => { memory.tab = i; memory.page = 0; draw(); };
    return button;
  });
  tabs.append(...tabButtons);

  const search = textField({ label: 'Buscar receitas', value: memory.query, onInput: value => { memory.query = value; memory.page = 0; draw(); } });
  search.type = 'search';
  search.placeholder = 'Buscar...';
  const filter = document.createElement('button');
  filter.type = 'button';
  filter.className = 'book-filter';
  filter.append(itemIcon(B.WORKBENCH));
  filter.onclick = () => { memory.craftable = !memory.craftable; memory.page = 0; draw(); };
  const list = document.createElement('div');
  list.className = 'recipes';
  const pager = document.createElement('div');
  pager.className = 'book-pager';
  const turnPage = (label: string, step: number) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = step < 0 ? 'page-arrow prev' : 'page-arrow';
    button.setAttribute('aria-label', label);
    button.onclick = () => {
      memory.page += step;
      draw();
      // Na primeira e na última página a seta some: o foco passa para a outra.
      if (button.hidden) (step < 0 ? next : prev).focus();
    };
    return button;
  };
  const prev = turnPage('Página anterior', -1), next = turnPage('Próxima página', 1);
  const pageText = document.createElement('span');
  pageText.setAttribute('role', 'status');
  pager.append(prev, pageText, next);
  const closer = document.createElement('button');
  closer.type = 'button';
  closer.className = 'book-button book-closer';
  closer.setAttribute('aria-label', 'Fechar o livro de receitas');
  closer.onclick = onClose;
  const page = document.createElement('div');
  page.className = 'book-page';
  const alternatives = document.createElement('div');
  alternatives.className = 'alternatives';
  alternatives.hidden = true;
  page.append(search, filter, list, pager, closer, alternatives);
  el.append(tabs, page);

  function recipeButton(result: number, options: Recipe[]): HTMLElement {
    const button = document.createElement('div');
    button.className = 'slot recipe';
    button.dataset.region = String(REGION.RECIPE);
    button.dataset.index = String(options[0].id);
    button.setAttribute('role', 'button');
    button.setAttribute('aria-label', displayItem(result));
    button.classList.toggle('missing', !options.some(canMake));
    button.classList.toggle('many', options.length > 1);
    paintStack(button, { id: result, count: options[0].resultCount });
    return button;
  }

  let drawn = '';
  function draw(): void {
    const tab = TABS[memory.tab];
    const found = [...groups].filter(([result, options]) =>
      (!tab.sections.length || tab.sections.includes(section(result))) && matches(result, memory.query) &&
      (!memory.craftable || options.some(canMake)));
    const pages = paged ? Math.max(1, Math.ceil(found.length / PAGE)) : 1;
    memory.page = Math.max(0, Math.min(memory.page, pages - 1));
    const shown = paged ? found.slice(memory.page * PAGE, (memory.page + 1) * PAGE) : found;
    tabButtons.forEach((button, i) => button.setAttribute('aria-selected', String(i === memory.tab)));
    filter.setAttribute('aria-pressed', String(memory.craftable));
    filter.setAttribute('aria-label', memory.craftable ? 'Mostrando só o que dá para fabricar' : 'Mostrando todas as receitas');
    pageText.textContent = pages > 1 ? `${memory.page + 1}/${pages}` : '';
    prev.hidden = memory.page === 0;
    next.hidden = memory.page + 1 >= pages;
    // Cada refazer troca os elementos sob o ponteiro: só quando a lista muda de fato.
    const key = JSON.stringify([shown.map(([result, options]) => [result, options.some(canMake)]), memory.query, memory.tab]);
    if (key === drawn) return;
    drawn = key;
    alternatives.hidden = true;
    list.replaceChildren(...shown.map(([result, options]) => recipeButton(result, options)));
    if (!shown.length) list.textContent = 'Nenhuma receita';
  }

  const optionsOf = (button: HTMLElement) =>
    groups.get(RECIPES.find(r => r.id === Number(button.dataset.index))?.result ?? 0) ?? [];
  return {
    el,
    refresh() {
      have = new Map();
      const { inventory, grid } = view();
      for (const s of [...inventory, ...grid]) if (!isEmpty(s)) have.set(s.id, (have.get(s.id) ?? 0) + s.count);
      draw();
    },
    pick(button) {
      const options = optionsOf(button);
      if (button.dataset.exact) return options.find(r => r.id === Number(button.dataset.index));
      const ready = options.find(canMake);
      if (ready || !options.length) return ready;
      const { result } = options[0], at = (turn.get(result) ?? -1) + 1;
      turn.set(result, at);
      return options[at % options.length];
    },
    toggleAlternatives(button) {
      const options = optionsOf(button);
      if (button.dataset.exact || options.length < 2 || !alternatives.hidden) { alternatives.hidden = true; return; }
      alternatives.replaceChildren(...options.map(recipe => {
        const choice = document.createElement('div');
        choice.className = 'slot recipe pattern';
        choice.classList.toggle('missing', !canMake(recipe));
        choice.dataset.region = String(REGION.RECIPE);
        choice.dataset.index = String(recipe.id);
        choice.dataset.exact = 'true';
        const width = recipe.shaped ? recipe.w : 2;
        recipe.pattern.forEach((id, i) => {
          if (!id) return;
          const icon = itemIcon(id);
          icon.style.gridArea = `${Math.floor(i / width) + 1} / ${i % width + 1}`;
          choice.append(icon);
        });
        return choice;
      }));
      alternatives.hidden = false;
    },
    notes(button) {
      const options = optionsOf(button);
      const recipe = options.find(r => button.dataset.exact && r.id === Number(button.dataset.index)) ?? options.find(canMake) ?? options[0];
      return recipe ? [`Produz ${recipe.resultCount}: ${ingredients(recipe)}`] : [];
    },
  };
}
