import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { SPECIES, kindOfNo, speciesBySlug } from '@marcocraft/shared';
import { FakeElement, fakeDom } from './fake-dom.js';
import { pickSplash } from '../packages/client/src/ui/splashes.js';

const { portraitMock } = vi.hoisted(() => ({ portraitMock: vi.fn() }));
vi.mock('../packages/client/src/entities.js', () => ({ portrait: portraitMock }));
vi.mock('../packages/client/src/species/loader.js', () => ({ loadSpeciesModel: async () => undefined }));

const pikachu = kindOfNo(25);
const bulbasaur = kindOfNo(1);
const charizard = kindOfNo(6);
const mrMime = kindOfNo(122);
const nidoranF = kindOfNo(29);
const lastSpecies = kindOfNo(1025);
const mewtwo = kindOfNo(150);

let dom: ReturnType<typeof fakeDom>;

beforeEach(() => {
  dom = fakeDom();
  portraitMock.mockReset();
  portraitMock.mockImplementation(() => dom.document.createElement('canvas'));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function load({
  theme = 'aurora', world = 'pokemon', seen, store = new Map<string, string>(),
}: {
  theme?: 'classic' | 'aurora';
  world?: 'classic' | 'pokemon';
  seen?: number[];
  store?: Map<string, string>;
} = {}) {
  vi.resetModules();
  if (theme === 'aurora') store.set('marcocraft.theme', 'aurora');
  else store.delete('marcocraft.theme');
  if (seen !== undefined) store.set('marcocraft.guide', JSON.stringify(seen));
  vi.stubGlobal('location', { search: '', href: 'http://localhost/' });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  });
  const worldTheme = await import('../packages/client/src/world-theme.js');
  worldTheme.setWorldTheme(world);
  const model = await import('../packages/client/src/ui/pokedex-model.js');
  model.clearPortraitCache();
  const { guide } = await import('../packages/client/src/aurora.js');
  const { createJournal } = await import('../packages/client/src/ui/journal.js');
  return { createJournal, model, guide, store, worldTheme };
}

function open(createJournal: () => { render(keyFor: (action: string) => string): Node[]; dispose(): void }, {
  width = 640, height = 200,
} = {}) {
  const journal = createJournal();
  if (!journal) throw new Error('Pokédex indisponível');
  const nodes = journal.render(action => ({ register: 'G', mount: 'R', use: 'Usar' } as Record<string, string>)[action] ?? action);
  const root = nodes[0] as unknown as FakeElement;
  const host = dom.document.createElement('div');
  host.append(root);
  const grid = host.querySelector('[role="grid"]') as FakeElement;
  const search = host.querySelector('[aria-label="Buscar na Pokédex"]') as FakeElement;
  const select = host.querySelector('[aria-label="Filtrar por tipo"]') as FakeElement;
  const status = host.querySelector('[role="status"]') as FakeElement;
  const warning = host.querySelector('#dex-warning') as FakeElement;
  grid.clientWidth = width;
  grid.clientHeight = height;
  dom.resize(grid);
  return { journal, root, host, grid, search, select, status, warning };
}

const cards = (root: FakeElement) => root.querySelectorAll('.dex-card');
const searchFor = (search: FakeElement, value: string) => {
  search.value = value;
  dom.fire(search, 'input');
};
const selectType = (select: FakeElement, value: string) => {
  select.value = value;
  dom.fire(select, 'change');
};
const press = (card: FakeElement, key: string) => {
  dom.fire(card, 'keydown', {
    key, code: key, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false,
  });
};

describe('disponibilidade por Tema visual e tema do mundo', () => {
  it.each([
    ['classic', 'classic'],
    ['classic', 'pokemon'],
  ] as const)('sem Pokédex no Tema visual %s com mundo %s', async (theme, world) => {
    const env = await load({ theme, world, seen: [pikachu] });
    expect(env.createJournal()).toBeNull();
  });

  it.each([
    ['pokemon'],
    ['classic'],
  ] as const)('existe no Tema visual Aurora em mundo %s, com contador n/1025', async (world) => {
    const env = await load({ world, seen: [pikachu, bulbasaur, charizard] });
    const journal = env.createJournal();
    expect(journal).not.toBeNull();
    expect(journal!.label).toBe('Pokédex · 3/1025');
    env.guide!.record(kindOfNo(2));
    expect(journal!.label).toBe('Pokédex · 4/1025');
  });

  it('compartilha o progresso entre mundos Pokémon na chave marcocraft.guide', async () => {
    const store = new Map<string, string>();
    const first = await load({ world: 'pokemon', seen: [], store });
    first.guide!.record(pikachu);
    expect(JSON.parse(store.get('marcocraft.guide')!)).toEqual([pikachu]);

    const second = await load({ world: 'pokemon', store });
    expect(second.guide!.has(pikachu)).toBe(true);
    expect(second.createJournal()!.label).toBe('Pokédex · 1/1025');

    const classic = await load({ world: 'classic', store });
    expect(classic.guide!.has(pikachu)).toBe(true);
    // Mundo clássico não esconde o caderno: o progresso é do jogador e atravessa mundos.
    expect(classic.createJournal()!.label).toBe('Pokédex · 1/1025');
  });
});

describe('busca e filtro somente nas espécies descobertas', () => {
  it('casa nome Aurora, nome clássico, slug, número e múltiplos termos sem acento', async () => {
    const env = await load({ seen: [pikachu, mrMime, nidoranF] });
    const discovered = new Set([pikachu, mrMime, nidoranF]);
    const ids = (query = '', type = '') => env.model.filterDex({ query, type: type as never, discovered }).ids;

    expect(ids('pikachu')).toEqual([pikachu]);
    expect(ids('vuvu')).toEqual([pikachu]);
    expect(ids('Pikachu 25')).toEqual([pikachu]);
    expect(ids('#025')).toEqual([pikachu]);
    expect(ids('025')).toEqual([pikachu]);
    expect(ids('25')).toEqual([pikachu]);
    expect(ids('26')).toEqual([]);
    expect(ids('mr-mime')).toEqual([mrMime]);
    expect(ids('mr mime')).toEqual([mrMime]);
    expect(ids('nidoran-f')).toEqual([nidoranF]);
    expect(ids('')).toHaveLength(1025);
    expect(ids('', 'Electric')).toEqual([pikachu]);
    expect(ids('', 'Psychic')).toEqual([mrMime]);
    expect(ids('pika', 'Electric')).toEqual([pikachu]);
    expect(ids('char', 'Electric')).toEqual([]);
  });

  it('nunca devolve espécie não vista nem revela o que foi filtrado', async () => {
    const env = await load({ seen: [pikachu] });
    const discovered = new Set([pikachu]);
    const hiddenName = speciesBySlug('mewtwo')!;
    expect(hiddenName.kind).toBe(mewtwo);
    for (const query of ['mewtwo', '150', '#150', hiddenName.name, hiddenName.slug]) {
      const result = env.model.filterDex({ query, discovered });
      expect(result.ids, query).toEqual([]);
      expect(result.filtered).toBe(true);
      expect(result.hiddenUnseen).toBe(true);
    }
    const electric = env.model.filterDex({ type: 'Electric', discovered });
    expect(electric.ids).toEqual([pikachu]);
    const fire = env.model.filterDex({ type: 'Fire', discovered });
    expect(fire.ids).toEqual([]);
    expect(fire.hiddenUnseen).toBe(true);
  });

  it('abre com 1025 itens virtuais, busca/filtra e avisa sobre não vistas', async () => {
    const env = await load({ seen: [pikachu, bulbasaur, charizard, mrMime] });
    const { root, grid, search, select, status, warning } = open(env.createJournal!);

    expect(grid.getAttribute('aria-rowcount')).toBe('257');
    expect(grid.getAttribute('aria-colcount')).toBe('4');
    expect(grid.getAttribute('aria-label')).toBe('Pokédex');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe('4/1025 espécies descobertas');
    expect(warning.hidden).toBe(true);
    expect(search.getAttribute('aria-controls')).toBe('dex-grid');
    expect(search.getAttribute('aria-describedby')).toBe('dex-warning');
    expect(select.getAttribute('aria-label')).toBe('Filtrar por tipo');

    const initial = cards(root);
    expect(initial.length).toBeGreaterThan(0);
    expect(initial.length).toBeLessThanOrEqual(28);
    const firstUnseen = initial.find(card => card.classList.contains('unseen'))!;
    expect(firstUnseen).toBeTruthy();
    expect(firstUnseen.textContent).toContain('???');
    expect(firstUnseen.textContent).toContain('Não registrado');
    expect(firstUnseen.style.getPropertyValue('--type')).toBe('');
    expect(firstUnseen.getAttribute('aria-label')).not.toMatch(/Bulbasaur|Ivysaur|Venusaur|Planta|Venenoso/i);
    expect(firstUnseen.getAttribute('aria-label')).toContain('não registrado');
    // Retratos só para vistas nas linhas visíveis, nunca para as 1025.
    expect(portraitMock.mock.calls.length).toBeGreaterThan(0);
    expect(portraitMock.mock.calls.length).toBeLessThanOrEqual(initial.length);
    expect(portraitMock.mock.calls.every(([kind]) => [pikachu, bulbasaur, charizard, mrMime].includes(kind))).toBe(true);

    searchFor(search, 'pikachu');
    expect(cards(root).map(card => card.dataset.dexKind)).toEqual([String(pikachu)]);
    expect(cards(root)[0]!.getAttribute('aria-label')).toContain('Pikachu');
    expect(status.textContent).toBe('4/1025 espécies descobertas · 1 resultado');
    expect(warning.hidden).toBe(false);
    expect(root.textContent).not.toContain('Mewtwo');

    for (const query of ['vuvu', '25', '#025']) {
      searchFor(search, query);
      expect(cards(root).map(card => Number(card.dataset.dexKind)), query).toEqual([pikachu]);
    }
    searchFor(search, 'mr-mime');
    expect(cards(root).map(card => Number(card.dataset.dexKind))).toEqual([mrMime]);

    const beforeHidden = portraitMock.mock.calls.length;
    searchFor(search, 'mewtwo');
    expect(cards(root)).toHaveLength(0);
    expect(status.textContent).toBe('4/1025 espécies descobertas · 0 resultados');
    expect(warning.hidden).toBe(false);
    expect(root.textContent).not.toContain('Mewtwo');
    expect(portraitMock.mock.calls.length).toBe(beforeHidden);

    searchFor(search, '');
    selectType(select, 'Electric');
    expect(cards(root).map(card => Number(card.dataset.dexKind))).toEqual([pikachu]);
    expect(status.textContent).toBe('4/1025 espécies descobertas · 1 resultado');
    selectType(select, 'Fairy');
    expect(cards(root).map(card => Number(card.dataset.dexKind))).toEqual([mrMime]);
    selectType(select, 'Dragon');
    expect(cards(root)).toHaveLength(0);
    expect(status.textContent).toContain('0 resultados');
    expect(root.textContent).not.toContain('Dragon');
    selectType(select, '');
    searchFor(search, 'char');
    expect(cards(root).map(card => Number(card.dataset.dexKind))).toEqual([charizard]);
  });
});

describe('virtualização, orçamento de DOM e cache de retratos', () => {
  it('mantém no máximo 28 cartões, recicla linhas ao rolar e limita retratos em memória', async () => {
    const env = await load({ seen: SPECIES.map(species => species.kind) });
    const { root, grid } = open(env.createJournal!);
    const rowHeight = grid.clientHeight / 4;

    expect(cards(root).length).toBeLessThanOrEqual(28);
    expect(root.querySelectorAll('canvas').length).toBeLessThanOrEqual(28);
    expect(portraitMock.mock.calls.length).toBeLessThanOrEqual(28);
    expect(cards(root)[0]!.dataset.dexKind).toBe(String(kindOfNo(1)));
    expect(cards(root)[0]!.textContent).toContain('#001');
    expect(cards(root)[0]!.textContent).toContain('Bulbasaur');

    grid.scrollTop = Math.round(rowHeight * 120);
    dom.fire(grid, 'scroll');
    expect(cards(root).length).toBeLessThanOrEqual(28);
    expect(root.querySelectorAll('canvas').length).toBeLessThanOrEqual(28);
    const middle = cards(root).map(card => Number(card.dataset.dexKind));
    expect(middle).toContain(kindOfNo(481 + 1));
    expect(middle).not.toContain(kindOfNo(1));

    grid.scrollTop = Math.round(rowHeight * 257);
    dom.fire(grid, 'scroll');
    expect(cards(root).length).toBeLessThanOrEqual(28);
    const last = cards(root).at(-1)!;
    expect(last.dataset.dexKind).toBe(String(lastSpecies));
    expect(last.textContent).toContain('#1025');

    // LRU: no máximo 48 canvas; o mais antigo sai e é recriado ao ser pedido de novo.
    const kinds = SPECIES.slice(0, 60).map(species => species.kind);
    for (const kind of kinds) env.model.cachedPortrait(kind);
    expect(env.model.portraitCacheSize()).toBe(env.model.PORTRAIT_CACHE_LIMIT);
    const calls = portraitMock.mock.calls.length;
    const first = kinds[0]!;
    const recent = kinds.at(-1)!;
    env.model.cachedPortrait(recent);
    expect(portraitMock.mock.calls.length).toBe(calls);
    env.model.cachedPortrait(first);
    expect(portraitMock.mock.calls.length).toBe(calls + 1);
    expect(env.model.portraitCacheSize()).toBe(env.model.PORTRAIT_CACHE_LIMIT);
  });

  it('não pede retrato de espécie não vista nem ao rolar', async () => {
    const env = await load({ seen: [pikachu] });
    const { root, grid } = open(env.createJournal!);
    grid.scrollTop = (grid.clientHeight / 4) * 250;
    dom.fire(grid, 'scroll');
    expect(portraitMock.mock.calls.every(([kind]) => kind === pikachu)).toBe(true);
    const seenCard = cards(root).find(card => card.dataset.dexKind === String(pikachu));
    expect(seenCard).toBeUndefined(); // Pikachu #25 não aparece no fim da lista
    for (const card of cards(root)) {
      expect(card.classList.contains('unseen')).toBe(true);
      expect(card.style.getPropertyValue('--type')).toBe('');
      expect(card.textContent).toContain('???');
      expect(card.textContent).not.toMatch(/Mewtwo|Pecharunt|Bulbasaur|Pikachu/);
    }
  });
});

describe('foco, teclado e acessibilidade', () => {
  it('navega por setas, Home/End, recicla foco ao rolar e mantém parada de Tab', async () => {
    const env = await load({ seen: [pikachu, bulbasaur, charizard] });
    const { root, grid } = open(env.createJournal!);
    const rowHeight = grid.clientHeight / 4;

    const initial = cards(root);
    const first = initial[0]!;
    expect(first.dataset.dexKind).toBe(String(kindOfNo(1)));
    expect(first.tabIndex).toBe(0);
    expect(initial.slice(1).every(card => card.tabIndex === -1)).toBe(true);

    first.focus();
    expect(dom.document.activeElement).toBe(first);
    press(first, 'ArrowRight');
    const right = dom.document.activeElement as FakeElement;
    expect(right.dataset.dexKind).toBe(String(kindOfNo(2)));
    expect(right.tabIndex).toBe(0);
    expect(first.tabIndex).toBe(-1);

    press(right, 'ArrowDown');
    const down = dom.document.activeElement as FakeElement;
    expect(down.dataset.dexKind).toBe(String(kindOfNo(6)));
    expect(down.tabIndex).toBe(0);

    press(down, 'End');
    const end = dom.document.activeElement as FakeElement;
    expect(end.dataset.dexKind).toBe(String(lastSpecies));
    expect(grid.contains(end)).toBe(true);
    expect(cards(root).length).toBeLessThanOrEqual(28);
    expect(grid.scrollTop).toBeGreaterThan(0);

    press(end, 'Home');
    const home = dom.document.activeElement as FakeElement;
    expect(home.dataset.dexKind).toBe(String(kindOfNo(1)));
    expect(grid.scrollTop).toBe(0);

    // Rolar para longe do cartão focado recicla a linha: o foco vai para um cartão visível.
    home.focus();
    grid.scrollTop = rowHeight * 100;
    dom.fire(grid, 'scroll');
    const afterScroll = dom.document.activeElement as FakeElement;
    expect(afterScroll).not.toBe(home);
    expect(afterScroll.classList.contains('dex-card')).toBe(true);
    expect(grid.contains(afterScroll)).toBe(true);
    expect(afterScroll.tabIndex).toBe(0);
    expect(cards(root).some(card => card.tabIndex === 0 && card !== afterScroll)).toBe(false);
  });

  it('remarca a parada de Tab ao filtrar e devolve o foco para a busca quando não há resultados', async () => {
    const env = await load({ seen: [pikachu, bulbasaur, charizard] });
    const { root, grid, search, select } = open(env.createJournal!);

    const first = cards(root)[0]!;
    first.focus();
    searchFor(search, 'pikachu');
    const result = dom.document.activeElement as FakeElement;
    expect(result.dataset.dexKind).toBe(String(pikachu));
    expect(result.tabIndex).toBe(0);
    expect(cards(root)).toHaveLength(1);

    searchFor(search, 'mewtwo');
    expect(dom.document.activeElement).toBe(search);
    expect(cards(root)).toHaveLength(0);

    // Com foco na busca, o filtro não rouba o foco; o cartão ativo fica pronto para o próximo Tab.
    search.focus();
    searchFor(search, 'pikachu');
    expect(dom.document.activeElement).toBe(search);
    expect(cards(root).map(card => card.tabIndex)).toEqual([0]);

    searchFor(search, '');
    selectType(select, 'Fire');
    expect(cards(root).map(card => Number(card.dataset.dexKind))).toEqual([charizard]);
    expect(cards(root)[0]!.tabIndex).toBe(0);

    // Mudança de filtro enquanto o foco está na grade leva o foco ao primeiro resultado válido.
    cards(root)[0]!.focus();
    selectType(select, 'Electric');
    expect((dom.document.activeElement as FakeElement).dataset.dexKind).toBe(String(pikachu));
  });

  it('expõe ARIA, rótulos acessíveis e foco previsível ao reabrir', async () => {
    const env = await load({ seen: [pikachu, bulbasaur] });
    const firstOpen = open(env.createJournal!);
    const rows = firstOpen.grid.querySelectorAll('[role="row"]');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every(row => row.getAttribute('aria-rowindex'))).toBe(true);
    const cells = firstOpen.root.querySelectorAll('[role="gridcell"]');
    expect(cells.length).toBeGreaterThan(0);
    searchFor(firstOpen.search, 'pikachu');
    const seenCard = firstOpen.root.querySelectorAll('.dex-card')[0]!;
    expect(seenCard.classList.contains('unseen')).toBe(false);
    expect(seenCard.getAttribute('aria-label')).toContain('Pikachu');
    expect(seenCard.getAttribute('aria-label')).toContain('Elétrico');
    expect(seenCard.getAttribute('aria-label')).toContain('#025');
    expect(firstOpen.root.querySelector('.journal-desktop')!.textContent).toContain('Tema Aurora em qualquer mundo');
    expect(firstOpen.root.querySelector('.journal-touch')!.textContent).toContain('Tema Aurora em qualquer mundo');
    expect(firstOpen.root.querySelector('.journal-desktop')!.textContent).not.toMatch(/\b12\b|Doze/);
    expect(firstOpen.root.querySelector('.journal-touch')!.textContent).not.toMatch(/\b12\b|Doze/);

    firstOpen.journal.dispose();
    const reopened = open(env.createJournal!);
    expect(reopened.search.value).toBe('');
    expect(reopened.grid.getAttribute('aria-rowcount')).toBe('257');
    expect(cards(reopened.root)[0]!.tabIndex).toBe(0);
  });
});

describe('textos sem contagem fixa de 12', () => {
  it('frases do menu não falam em doze e a Pokédex explica onde existe', () => {
    const phrases = new Set<string>();
    for (let i = 0; i < 100; i++) phrases.add(pickSplash(true, () => i / 100));
    for (const phrase of phrases) expect(phrase).not.toMatch(/\bdoze\b|\b12\b/i);
    const readme = readFileSync('README.md', 'utf8');
    expect(readme).not.toMatch(/12 espécies|12 mobs|Doze para registrar/i);
    expect(readme).toMatch(/Tema visual.*Aurora.*em qualquer mundo/i);
    const glossary = readFileSync('GLOSSARY.md', 'utf8');
    expect(glossary).toMatch(/Tema.*Aurora em qualquer.*Mundo/);
  });
});
