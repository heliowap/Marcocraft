import { afterEach, expect, it, vi } from 'vitest';
import { ITEMS, MOBS, itemDef } from '@marcocraft/shared';
import { COLS, TILE, buildAtlas } from '../packages/client/src/atlas';

afterEach(() => { vi.unstubAllGlobals(); });

/** Itens feitos para dividir o desenho: as Esferas com criatura e o `carneiro_lanoso`, que o jogo não entrega. */
const shares = (name: string) => name.startsWith('Esfera com') || name === 'carneiro_lanoso';

it('cada item que não é bloco tem o próprio tile', () => {
  const owners = new Map<number, string>();
  const clashes: string[] = [];
  for (const item of ITEMS) {
    const name = item?.desc ?? item?.name ?? '';
    if (!item || item.kind === 'block' || shares(name)) continue;
    const owner = owners.get(item.tile);
    if (owner) clashes.push(`${name} = ${owner}`);
    owners.set(item.tile, name);
  }
  expect(clashes).toEqual([]);
  expect(itemDef(1219)?.desc).toBe('Espada de Cristalita');
});

it('todo tile de item e de criatura é desenhado', () => {
  /** Retângulos pintados em cada canvas, menos o magenta de tile sem desenho. */
  const canvases: { painted: Set<string>; canvas: unknown }[] = [];
  vi.stubGlobal('document', { createElement: () => {
    const painted = new Set<string>();
    const state: Record<string, unknown> = {};
    const mark = (x: number, y: number) => { painted.add(`${Math.floor(x / TILE)},${Math.floor(y / TILE)}`); };
    const fill = (x: number, y: number) => { if (state.fillStyle !== '#ff00ff') mark(x, y); };
    const ctx = new Proxy(state, {
      get: (target, key: string) => key in target ? target[key]
        : key === 'fillRect' ? fill : key === 'moveTo' || key === 'strokeRect' || key === 'arc' ? mark
        : key === 'getImageData' || key === 'createImageData' ? () => ({ data: new Uint8ClampedArray(TILE * TILE * 4) }) : () => {},
    });
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    canvases.push({ painted, canvas });
    return canvas;
  } });
  const { canvas } = buildAtlas();
  const modern = canvases.find(c => c.canvas === canvas)!.painted;
  const legacy = canvases.find(c => c.canvas !== canvas && c.painted.size > 100)!.painted;
  const drawn = (tile: number) => tile < 256 ? legacy.has(`${tile % 16},${Math.floor(tile / 16)}`) : modern.has(`${tile % COLS},${Math.floor(tile / COLS)}`);
  // Equipamentos (1100 a 1106) e circuitos (1200 a 1204) são pintados por cima, em `gear-art.ts` e `circuit-art.ts`.
  const elsewhere = (tile: number) => tile >= 1100 && tile <= 1204;
  const items = ITEMS.filter(i => i && !elsewhere(i.tile) && !drawn(i.tile)).map(i => i!.desc ?? i!.name);
  const mobs = Object.values(MOBS).flatMap(m => m.bodyParts.filter(p => !drawn(p.tile)).map(p => `${m.name} ${p.tile}`));
  expect([items, mobs]).toEqual([[], []]);
});
