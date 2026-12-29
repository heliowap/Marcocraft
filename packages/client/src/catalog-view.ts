import { B, ITEM, ITEMS, blockDef, finishes, itemName } from '@blocaria/shared';
import { displayItem } from './aurora.js';

const labels = {
  base: 'Blocos básicos', stone: 'Pedras', wood: 'Madeiras', ceramic: 'Cerâmicas',
  textile: 'Tecidos', glass: 'Vidros', light: 'Iluminação', mineral: 'Minerais',
  nature: 'Natureza', utility: 'Utilidades', power: 'Circuitos', gear: 'Ferramentas',
  weapons: 'Armas e munição', armor: 'Armaduras', food: 'Alimentos', materials: 'Materiais', other: 'Especiais',
};
type Section = keyof typeof labels;

function section(id: number): Section {
  const block = finishes.get(id);
  if (block) return block.group;
  const def = ITEMS[id]!;
  if (id >= B.SWITCH && id <= B.LAMP_ON) return 'power';
  if (def.tool === 'sword' || def.ranged || id === ITEM.MALHO_BRASA || id === ITEM.CAPSULA_CENTELHA) return 'weapons';
  if (def.kind === 'block') {
    const b = blockDef(def.blockId!);
    if (b.interact) return 'utility';
    if (b.render === 'cross' || b.isSapling || b.render === 'cutout') return 'nature';
    return 'base';
  }
  if (def.kind === 'armor' || def.kind === 'food') return def.kind;
  if (def.kind === 'tool' || def.kind === 'bucket') return 'gear';
  return def.kind === 'material' ? 'materials' : 'other';
}

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('_', ' ').trim().toLowerCase();
const entries = ITEMS.flatMap(d => {
  if (!d || d.id > ITEM.POKEBOLA) return [];
  const group = section(d.id);
  const alias = d.id === ITEM.POKEBOLA ? 'pokebola' : '';
  const text = normalize([displayItem(d.id), itemName(d.id), d.name, labels[group], alias].join(' '));
  return [{id:d.id, group, text}];
});

export class CatalogView {
  private group = '';
  private search = '';
  private page = 0;

  // Apenas a página atual cria elementos, imagens e listeners.
  render(table: boolean, slot: (id: number) => HTMLElement, close: () => void): HTMLElement {
    const root = document.createElement('div');
    root.className = 'catalog-view';
    const nav = document.createElement('div');
    nav.className = 'catalog-nav';
    const group = document.createElement('select');
    group.className = 'px';
    group.setAttribute('aria-label', 'Categoria de itens');
    const entriesHere = table ? entries.filter(e => finishes.has(e.id)) : entries;
    const groups = new Set(entriesHere.map(e => e.group));
    group.add(new Option('Categorias', ''));
    for (const [key, label] of Object.entries(labels)) {
      if (groups.has(key as Section)) group.add(new Option(label, key));
    }
    group.value = this.group;
    const button = (label: string, title: string) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'tab';
      el.textContent = label;
      el.setAttribute('aria-label', title);
      return el;
    };
    const all = button('Todos','Todos');
    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'px';
    search.placeholder = 'Buscar...';
    search.value = this.search;
    search.setAttribute('aria-label', 'Buscar itens');
    search.onkeydown = event => {
      if (event.key === 'Escape') close();
      event.stopPropagation();
    };
    nav.append(group, all, search);
    const grid = document.createElement('div');
    grid.className = 'invgrid creative-items';
    const pager = document.createElement('div');
    pager.className = 'catalog-pager';
    const prev = button('◀', 'Página anterior');
    const next = button('▶', 'Próxima página');
    const count = document.createElement('span');
    count.setAttribute('role','status');
    pager.append(prev, count, next);
    const size = 36;
    const draw = () => {
      const terms = normalize(this.search).split(/\s+/);
      const matches = entriesHere.filter(e => (!this.group || this.group === e.group) &&
        terms.every(word => e.text.includes(word)));
      const pages = Math.ceil(matches.length / size);
      this.page = Math.max(0, Math.min(this.page, pages - 1));
      prev.disabled = this.page === 0;
      next.disabled = this.page + 1 >= pages;
      count.textContent = matches.length ? matches.length + (matches.length === 1 ? ' item · ' : ' itens · ') + (this.page + 1) + '/' + pages : 'Nenhum item';
      grid.replaceChildren();
      const start = size * this.page;
      for (let i = start; i < Math.min(start + size, matches.length); i += 9) {
        const row = document.createElement('div');
        row.className = 'invrow';
        for (const entry of matches.slice(i, i + 9)) row.append(slot(entry.id));
        grid.append(row);
      }
      grid.scrollTop = 0;
    };
    group.onchange = () => {
      this.group = group.value;
      search.value = this.search = '';
      this.page = 0;
      draw();
    };
    all.onclick = () => {
      group.value = this.group = search.value = this.search = '';
      this.page = 0;
      draw();
    };
    search.oninput = () => {
      this.search = search.value;
      group.value = this.group = '';
      this.page = 0;
      draw();
    };
    prev.onclick = () => { this.page--; draw(); };
    next.onclick = () => { this.page++; draw(); };
    root.append(nav, grid, pager);
    draw();
    return root;
  }
}
