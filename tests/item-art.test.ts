import { afterEach, expect, it, vi } from 'vitest';
import { ITEMS } from '@marcocraft/shared';
import { COLS, TILE } from '../packages/client/src/atlas-layout';
import { drawing } from '../packages/client/src/item-art';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** Canvas só com retângulos e cópias. Guarda a cor de cada pixel; um caminho traçado não deixa nada. */
function fakeCanvas() {
  const pixels = new Map<string, string>();
  const each = (x: number, y: number, w: number, h: number, use: (key: string, dx: number, dy: number) => void) => {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) use(`${x + dx},${y + dy}`, dx, dy);
  };
  const state = {
    fillStyle: '',
    fillRect: (x: number, y: number, w: number, h: number) => each(x, y, w, h, key => pixels.set(key, state.fillStyle)),
    clearRect: (x: number, y: number, w: number, h: number) => each(x, y, w, h, key => pixels.delete(key)),
    drawImage: (from: { pixels: typeof pixels }, sx: number, sy: number, w: number, h: number, x: number, y: number) =>
      each(x, y, w, h, (key, dx, dy) => { const c = from.pixels.get(`${sx + dx},${sy + dy}`); if (c) pixels.set(key, c); }),
  };
  const ctx = new Proxy(state, { get: (target, key) => key in target ? target[key as keyof typeof state]
    : key === 'createImageData' || key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(TILE * TILE * 4) }) : () => {} });
  return { width: 0, height: 0, pixels, getContext: () => ctx };
}

/** Pixels de cada item plano, em posições do tile. */
async function flatItems(theme: string) {
  vi.stubGlobal('localStorage', { getItem: () => theme });
  vi.stubGlobal('document', { createElement: fakeCanvas });
  const { buildAtlas } = await import('../packages/client/src/atlas');
  const { canvas } = buildAtlas();
  const { pixels } = canvas as unknown as ReturnType<typeof fakeCanvas>;
  return ITEMS.flatMap(item => {
    if (!item || item.kind === 'block') return [];
    const cells = new Map<string, string>();
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const color = pixels.get(`${item.tile % COLS * TILE + x},${Math.floor(item.tile / COLS) * TILE + y}`);
      if (color) cells.set(`${x},${y}`, color);
    }
    return [{ name: item.desc ?? item.name, cells }];
  });
}

/** Tamanho do menor grupo de pixels que se tocam, também na diagonal. */
function smallestPiece(cells: ReadonlyMap<string, string>): number {
  const left = new Set(cells.keys());
  let smallest = Infinity;
  for (const start of left) {
    const stack = [start];
    left.delete(start);
    let size = 0;
    for (let key = stack.pop(); key; key = stack.pop()) {
      size++;
      const [x, y] = key.split(',').map(Number);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (left.delete(`${x + i},${y + j}`)) stack.push(`${x + i},${y + j}`);
    }
    smallest = Math.min(smallest, size);
  }
  return smallest;
}

it.each(['classic', 'aurora'])('S-88: todo item plano do Tema %s tem pixels opacos e ocupa o tile', async theme => {
  const items = await flatItems(theme);
  expect(items.length).toBeGreaterThan(70);
  for (const { name, cells } of items) {
    expect([...cells.values()].filter(c => !/^#[0-9a-f]{6}$/.test(c)), name).toEqual([]);
    expect(cells.size, name).toBeGreaterThanOrEqual(40);
  }
});

it.each(['classic', 'aurora'])('S-88: no Tema %s o desenho usa a área toda, tem contorno escuro e ao menos 3 tons, sem pixels soltos', async theme => {
  const light = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
  for (const { name, cells } of await flatItems(theme)) {
    // As faíscas dos pós do Aurora têm contorno próprio, separado do monte.
    expect(smallestPiece(cells), name).toBeGreaterThanOrEqual(12);
    const span = (axis: number) => { const at = [...cells.keys()].map(key => Number(key.split(',')[axis])); return Math.max(...at) - Math.min(...at) + 1; };
    expect(Math.max(span(0), span(1)), name).toBeGreaterThanOrEqual(15);
    expect(new Set(cells.values()).size, name).toBeGreaterThanOrEqual(4);
    const edge = [...cells].filter(([key]) => {
      const [x, y] = key.split(',').map(Number);
      return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !cells.has(`${x + i},${y + j}`));
    });
    // O cinza dos slots é 139.
    expect(Math.max(...edge.map(([, color]) => light(color))), name).toBeLessThan(110);
  }
});

it('o contorno envolve o miolo e não a si mesmo', () => {
  const art = drawing({ '#': '#000000', a: '#ffffff' }, `
#.
aa`);
  const row = (y: number) => art[y].map(c => c === null ? '.' : c === '#000000' ? '#' : 'a').join('');
  expect([6, 7, 8, 9].map(row)).toEqual(['................', '.......##.......', '......#aa#......', '.......##.......']);
});
