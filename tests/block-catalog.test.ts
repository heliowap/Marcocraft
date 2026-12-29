import { expect, it } from 'vitest';
import { B, CATALOG_BLOCKS, blockDef, isCollidable, isOpaque, itemDef, mulberry } from '@marcocraft/shared';
import { ATLAS_SIZE, COLS, TILE, tileUV } from '../packages/client/src/atlas';
import { paintCatalogTile } from '../packages/client/src/catalogAtlas';

it('registra 636 variantes em nove grupos, com IDs, nomes e tiles próprios', () => {
  expect(CATALOG_BLOCKS).toHaveLength(636);
  expect(new Set(CATALOG_BLOCKS.map(b => b.group))).toEqual(new Set([
    'stone', 'wood', 'ceramic', 'textile', 'glass', 'light', 'mineral', 'nature', 'utility',
  ]));
  expect(new Set(CATALOG_BLOCKS.map(b => b.id)).size).toBe(636);
  expect(new Set(CATALOG_BLOCKS.map(b => b.name)).size).toBe(636);
  expect(new Set(CATALOG_BLOCKS.map(b => b.itemName)).size).toBe(636);
  expect(blockDef(B.TORCH).tiles).toEqual([38]);
  expect(blockDef(B.LEAVES_TRAU).tiles).toEqual([18]);

  for (const block of CATALOG_BLOCKS) {
    expect(block.id).toBeGreaterThanOrEqual(90);
    expect(block.id).toBeLessThan(900);
    expect(blockDef(block.id)).toBe(block);
    expect(block.tiles).toEqual([block.id + 166]);
    expect(itemDef(block.sourceId)).toBeDefined();
    expect(itemDef(block.id)?.tile).toBe(block.tiles[0]);
  }
});

it('mantém as propriedades jogáveis de luz, bancadas, escadas e vitrais', () => {
  const bench = CATALOG_BLOCKS.find(b => b.variant === 'bancada')!;
  expect(bench.interact).toBe('workbench');
  expect(isCollidable(bench.id)).toBe(true);
  const ladder = CATALOG_BLOCKS.find(b => b.variant === 'escada')!;
  expect(ladder.climbable).toBe(true);
  expect(ladder.render).toBe('cross');
  expect(isCollidable(ladder.id)).toBe(false);
  for (const glass of CATALOG_BLOCKS.filter(b => b.group === 'glass')) {
    expect(glass.render).toBe('translucent');
    expect(isCollidable(glass.id)).toBe(true);
    expect(isOpaque(glass.id)).toBe(false);
  }
  expect(CATALOG_BLOCKS.filter(b => b.group === 'light').every(b => b.light >= 10 && b.light <= 15)).toBe(true);
  expect(CATALOG_BLOCKS.filter(b => b.group === 'nature').every(b => !b.replaceable)).toBe(true);
});

it('mapeia os tiles antigos e novos no atlas de 64 colunas', () => {
  expect(ATLAS_SIZE).toBe(1024);
  expect(COLS).toBe(64);
  expect(tileUV(40)).toEqual([40, 0]);
  expect(tileUV(255)).toEqual([63, 3]);
  expect(tileUV(256)).toEqual([0, 4]);
  for (const block of CATALOG_BLOCKS) {
    const [u, v] = tileUV(block.tiles[0]);
    expect(u + v * COLS).toBe(block.tiles[0]);
    expect((u + 1) * TILE).toBeLessThanOrEqual(ATLAS_SIZE);
    expect((v + 1) * TILE).toBeLessThanOrEqual(ATLAS_SIZE);
  }
});

it('desenha cada acabamento dentro do tile com a mesma arte para a mesma seed', () => {
  const sample = new Map(CATALOG_BLOCKS.map(block => [block.paint.pattern, block]));
  for (const block of sample.values()) {
    const draw = () => {
      const ops: unknown[][] = [];
      const check = (x: number, y: number, w: number, h: number) => {
        if (x < 8 || y < 4 || x + w > 8 + TILE || y + h > 4 + TILE) throw new Error(`Tile excedido: ${block.name}`);
      };
      const ctx = {
        fillStyle: '', globalAlpha: 1,
        fillRect(x: number, y: number, w: number, h: number) {
          check(x, y, w, h);
          ops.push([x, y, w, h, this.fillStyle, this.globalAlpha]);
        },
        clearRect(x: number, y: number, w: number, h: number) {
          check(x, y, w, h);
          ops.push([x, y, w, h]);
        },
      };
      paintCatalogTile(ctx as unknown as CanvasRenderingContext2D, 8, 4, block.paint, mulberry(block.id));
      expect(ctx.globalAlpha).toBe(1);
      return ops;
    };
    const first = draw();
    expect(first.length).toBeGreaterThan(0);
    expect(draw()).toEqual(first);
  }
});
