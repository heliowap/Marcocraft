// Atlas de texturas 100% procedural do Marcocraft,
// tiles 16x16 com ruído e variação pixel-art. Nenhum arquivo externo.

import { CATALOG_BLOCKS, TOOL_TILES, mulberry } from '@marcocraft/shared';
import { ATLAS_SIZE, COLS, TILE } from './atlas-layout.js';
import { aurora } from './aurora.js';
import { paintCatalogTile } from './catalogAtlas.js';

export { ATLAS_SIZE, COLS, TILE } from './atlas-layout.js';

type Ctx = CanvasRenderingContext2D;

type Painter = (ctx: Ctx, ox: number, oy: number, rand: () => number) => void;

function fill(ctx: Ctx, ox: number, oy: number, c: string): void {
  ctx.fillStyle = c;
  ctx.fillRect(ox, oy, TILE, TILE);
}
function px(ctx: Ctx, ox: number, oy: number, x: number, y: number, c: string): void {
  ctx.fillStyle = c;
  ctx.fillRect(ox + x, oy + y, 1, 1);
}
function noiseFill(ctx: Ctx, ox: number, oy: number, rand: () => number, base: string, alt: string, prob = 0.3): void {
  fill(ctx, ox, oy, base);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    if (rand() < prob) px(ctx, ox, oy, x, y, alt);
  }
}
function speckle(ctx: Ctx, ox: number, oy: number, rand: () => number, colors: string[], n: number): void {
  for (let i = 0; i < n; i++) px(ctx, ox, oy, (rand() * 16) | 0, (rand() * 16) | 0, colors[(rand() * colors.length) | 0]);
}
function dither(ctx: Ctx, ox: number, oy: number, rand: () => number, a: string, b: string, c?: string): void {
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const r = rand();
    px(ctx, ox, oy, x, y, r < 0.6 ? a : r < 0.9 && c ? b : c ?? b);
  }
}

const stone = (base = '#7d7d7d', alt = '#6b6b6b', hi = '#8f8f8f'): Painter => (ctx, ox, oy, r) => {
  noiseFill(ctx, ox, oy, r, base, alt);
  speckle(ctx, ox, oy, r, [hi], 10);
};
const dirt = (base = '#7a5230', alt = '#684626'): Painter => (ctx, ox, oy, r) => {
  noiseFill(ctx, ox, oy, r, base, alt, 0.35);
  speckle(ctx, ox, oy, r, ['#8d6238', '#5e3f22'], 14);
};
const planks = (base: string, dark: string): Painter => (ctx, ox, oy, r) => {
  fill(ctx, ox, oy, base);
  for (let y = 3; y < TILE; y += 4) { ctx.fillStyle = dark; ctx.fillRect(ox, oy + y, TILE, 1); }
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if (r() < 0.06) px(ctx, ox, oy, x, y, dark);
};
const logSide = (bark: string, hi: string): Painter => (ctx, ox, oy, r) => {
  for (let x = 0; x < TILE; x++) {
    const c = r() < 0.3 ? hi : bark;
    ctx.fillStyle = c;
    ctx.fillRect(ox + x, oy, 1, TILE);
    if (r() < 0.15) { ctx.fillStyle = '#00000033'; ctx.fillRect(ox + x, oy + ((r() * 12) | 0), 1, 4); }
  }
};
const logTop = (ring: string, core: string): Painter => (ctx, ox, oy) => {
  fill(ctx, ox, oy, ring);
  for (let d = 2; d < 8; d += 2) {
    ctx.strokeStyle = core;
    ctx.strokeRect(ox + d, oy + d, TILE - 2 * d, TILE - 2 * d);
  }
};
const leaves = (a: string, b: string, c: string): Painter => (ctx, ox, oy, r) => {
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const v = r();
    if (v < 0.5) px(ctx, ox, oy, x, y, a);
    else if (v < 0.8) px(ctx, ox, oy, x, y, b);
    else if (v < 0.94) px(ctx, ox, oy, x, y, c);
    // 6% furos (alpha)
  }
};
const ore = (spot: string, shine: string): Painter => (ctx, ox, oy, r) => {
  stone()(ctx, ox, oy, r);
  for (let i = 0; i < 5; i++) {
    const x = 1 + ((r() * 13) | 0), y = 1 + ((r() * 13) | 0);
    ctx.fillStyle = spot; ctx.fillRect(ox + x, oy + y, 3, 3);
    px(ctx, ox, oy, x + 1, y + 1, shine);
  }
};
const metalBlock = (a: string, b: string, c: string): Painter => (ctx, ox, oy, r) => {
  fill(ctx, ox, oy, a);
  ctx.fillStyle = b; ctx.fillRect(ox, oy, TILE, 2); ctx.fillRect(ox, oy, 2, TILE);
  ctx.fillStyle = c; ctx.fillRect(ox, oy + TILE - 2, TILE, 2); ctx.fillRect(ox + TILE - 2, oy, 2, TILE);
  speckle(ctx, ox, oy, r, [b], 6);
};
const plant = (stem: string, leafC?: string, flower?: string): Painter => (ctx, ox, oy, r) => {
  // fundo transparente
  ctx.clearRect(ox, oy, TILE, TILE);
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 4 + ((r() * 2) | 0);
    ctx.fillStyle = stem;
    ctx.fillRect(ox + x, oy + 4 + ((r() * 4) | 0), 1, 12);
    if (leafC && r() < 0.9) px(ctx, ox, oy, x + 1, oy + 8 + ((r() * 4) | 0), leafC);
  }
  if (flower) {
    const x = 6, y = 4;
    ctx.fillStyle = flower;
    ctx.fillRect(ox + x - 1, oy + y - 1, 3, 3);
    px(ctx, ox, oy, x, y, '#fff8');
  }
};
const cross = (a: string, b?: string, c?: string): Painter => plant(a, b, c);

// ---- pintores especiais ----------------------------------------------------
const painters: Painter[] = new Array(256);

function def(i: number, p: Painter): void { painters[i] = p; }

function sprite(colors: string[], rows: string[], top = 2): Painter {
  return (ctx, ox, oy) => {
    ctx.clearRect(ox, oy, TILE, TILE);
    const left = Math.floor((TILE - rows[0].length) / 2);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = colors[Number(row[x]) - 1];
        if (color) px(ctx, ox, oy, left + x, top + y, color);
      }
    });
  };
}

function paintAuroraTiles(): void {
  const mistRock = stone('#57647f', '#485872', '#758398');
  const loam = stone('#69516a', '#5b435d', '#886583');
  const moss = ['#347e77', '#40a18d', '#71bea0'];
  const frost = ['#bed9e2', '#e1f0eb', '#f2faf0'];
  const granular = (base: string, shade: string, accents: string[]): Painter => (c, x, y, r) => {
    noiseFill(c, x, y, r, base, shade, 0.35);
    speckle(c, x, y, r, accents, 16);
  };
  const ledge = (colors: string[]): Painter => (c, x, y, r) => {
    loam(c, x, y, r);
    for (let col = 0; col < TILE; col++) {
      const height = 3 + Math.floor(r() * 4);
      for (let row = 0; row < height; row++) {
        const color = row === height - 1 ? colors[0] : colors[r() < 0.26 ? 2 : 1];
        px(c, x, y, col, row, color);
      }
    }
  };
  const current = (base: string, shade: string, crest: string): Painter => (c, x, y, r) => {
    noiseFill(c, x, y, r, base, shade, 0.23);
    c.fillStyle = crest;
    for (let i = 0; i < 6; i++) {
      c.fillRect(x + Math.floor(r() * 11), y + i * 2 + Math.floor(r() * 2), 2 + Math.floor(r() * 4), 1);
    }
  };
  const crystals = (shadow: string, base: string, shine: string): Painter => (c, x, y, r) => {
    mistRock(c, x, y, r);
    for (let i = 0; i < 4; i++) {
      const col = 2 + (i % 2) * 7 + Math.floor(r() * 3);
      const row = 3 + Math.floor(i / 2) * 7 + Math.floor(r() * 2);
      c.fillStyle = shadow;
      c.fillRect(x + col - 1, y + row, 4, 4);
      c.fillStyle = base;
      c.fillRect(x + col, y + row, 2, 3);
      px(c, x, y, col, row, shine);
      px(c, x, y, col + 1, row - 1, base);
    }
  };
  const bloom = (petal: string, gleam: string): Painter => sprite(
    ['#245f69', '#56b495', petal, gleam],
    ['...4.....', '..343....', '.33433...', '..333....', '...1...4.', '...1..343', '.2.1...1.', '.221.2.1.', '..21.221.', '...1..21.', '...1...1.', '...1...1.'],
    4,
  );

  def(1, mistRock);
  def(2, loam);
  def(3, granular(moss[1], moss[0], [moss[2], '#a3cc91']));
  def(4, ledge(moss));
  def(5, granular('#d7bf9d', '#c5a78f', ['#ebd4ad', '#b99891']));
  def(6, granular('#807d93', '#686982', ['#a39ca9', '#535975']));
  def(7, granular('#a87d87', '#936777', ['#ba95a1']));
  def(8, granular(frost[1], frost[0], [frost[2]]));
  def(9, ledge(frost));
  def(10, current('#79aabd', '#6493ae', '#acd9dd'));
  def(11, stone('#2d2946', '#211f36', '#47415e'));
  def(12, logTop('#9a786d', '#695467'));
  def(13, logSide('#624e66', '#7d626e'));
  def(14, logTop('#887788', '#605368'));
  def(15, logSide('#51455e', '#69596f'));
  def(16, logTop('#bd9990', '#855e77'));
  def(17, logSide('#795473', '#a77987'));
  def(18, leaves('#426d70', '#5d9f8f', '#93c0a0'));
  def(19, leaves('#285873', '#387e88', '#64a49b'));
  def(20, leaves('#805a92', '#a879a6', '#cf99be'));
  def(21, planks('#a7837b', '#725c68'));
  def(22, planks('#817282', '#5b526e'));
  def(23, planks('#b48999', '#805d78'));
  def(26, granular('#57647f', '#485872', ['#4b9987', '#7db092']));
  def(27, crystals('#30334d', '#3f425c', '#707183'));
  def(28, crystals('#804659', '#cb7b6c', '#efa58b'));
  def(29, crystals('#777380', '#b2adb2', '#deced4'));
  def(30, crystals('#8c624c', '#d6a762', '#fbe8a0'));
  def(31, crystals('#416280', '#64cbb9', '#baf5d5'));
  def(36, metalBlock('#54acaa', '#a2e9c9', '#397b8c'));
  def(39, granular('#d4b26e', '#b68b60', ['#ffdfa1', '#f9efba']));
  def(40, current('#226c84', '#1d5b79', '#3c9fa5'));
  def(41, current('#bc4c52', '#8d3d5b', '#f69b64'));
  def(42, sprite(['#275e72', '#489c91', '#9bd1a6'], ['..3.....3..', '..2.3...2..', '3.2.2...2.3', '2.2.2.3.2.2', '2.2.2.2.2.2', '.1212.2121.', '.1111.1111.', '..111.111..', '...11.11...'], 7));
  def(43, bloom('#b282d8', '#f6d0ff'));
  def(44, bloom('#f0ae70', '#fff2a6'));
  def(45, bloom('#83cfe6', '#e1fff7'));
  def(79, current('#266880', '#1c5675', '#37959e'));
  def(80, granular('#26233b', '#1d1c31', ['#674476', '#45355d']));
  def(81, granular('#653a58', '#543149', ['#825166', '#ad676c']));
  def(82, granular('#795563', '#624658', ['#3a2b48', '#ac7880']));
  def(83, granular('#bb675b', '#aa5364', ['#ffb977', '#ffe2a3']));
  def(84, (c, x, y, r) => {
    c.clearRect(x, y, TILE, TILE);
    const colors = ['#634a9bbb', '#658eccdd', '#8edde0ee'];
    for (let row = 0; row < TILE; row++) {
      for (let col = 0; col < TILE; col++) {
        const wave = (row + Math.round(3 * Math.sin(col * Math.PI / 8))) & 7;
        if (wave < colors.length) px(c, x, y, col, row, colors[wave]);
      }
    }
    speckle(c, x, y, r, ['#d1fff0'], 7);
  });

  // Achados e instrumentos da expedição.
  def(132, sprite(['#284c67', '#468da5', '#71d8c2', '#d1ffe1'], ['....1....', '...131...', '..13421..', '..13421..', '.1343221.', '113432211', '123432221', '.1323221.', '.132221..', '..1221...', '...11....']));
  def(133, sprite(['#7a5369', '#e9a26c', '#ffe8a0'], ['.......3.', '...3..323', '..232..3.', '.22322...', '12333221.', '12232211.', '.122211..', '..1111...', '.2......2'], 4));
  def(147, sprite(['#403759', '#956aca', '#d9b0ff', '#fff0ff'], ['......4..', '.....434.', '..2...4..', '..23.....', '.23231.3.', '123432131', '122322321', '.1222321.', '.112221..', '..1111...'], 3));
  def(151, sprite(['#315575', '#57a3b9', '#8dded0', '#e1fff3'], ['.....11..', '....1331.', '...133421', '..133421.', '.133421..', '134421...', '134221...', '.1221....', '..11.....'], 3));
  def(155, sprite(['#385b86', '#619dc4', '#a1eced', '#effff8'], ['....4....', '...343...', '..13421..', '.1334321.', '113333211', '.1343321.', '113433211', '.1233221.', '..12221..', '...121...', '....1....']));
  def(220, sprite(['#473653', '#b77963', '#f0c794', '#5daeb3', '#defff0'], ['....333....', '...32123...', '..2115112..', '.211454112.', '32145454123', '31554545513', '32145454123', '.211454112.', '..2115112..', '...32123...', '....333....']));
  def(221, sprite(['#634a62', '#be8f80', '#eed1a5', '#579b9b', '#ffd177'], ['111.....111', '12311111321', '12333333321', '12334433321', '12344544321', '12334444321', '12333443321', '12333333321', '12311111321', '111.....111'], 3));
  def(225, sprite(['#5a3f63', '#ac768d', '#edb49d', '#9ae5c6'], ['......33..', '.....31...', '....31....', '..23122...', '.23...32..', '13.....31.', '13.....31.', '.23...32..', '..23122...', '....2244..', '......224.', '........22']));
}

/** Canvas lido de volta fica na memória comum: na GPU, cada leitura espera todos os quadros pendentes e congela a página. */
export const IN_MEMORY: CanvasRenderingContext2DSettings = { willReadFrequently: true };

export function buildAtlas(): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE; canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d', IN_MEMORY)!;
  const rand = mulberry(424242);

  // 0: vazio
  def(0, (c, x, y) => c.clearRect(x, y, TILE, TILE));
  def(1, stone());
  def(2, dirt());
  // grama topo
  def(3, (c, x, y, r) => { noiseFill(c, x, y, r, '#5f9b3f', '#558b38', 0.4); speckle(c, x, y, r, ['#6ba84a', '#4c7f30'], 20); });
  // grama lado
  def(4, (c, x, y, r) => {
    dirt()(c, x, y, r);
    for (let xx = 0; xx < TILE; xx++) {
      const h = 2 + ((r() * 3) | 0);
      for (let yy = 0; yy < h; yy++) px(c, x, y, xx, yy, r() < 0.7 ? '#5f9b3f' : '#4c7f30');
    }
  });
  def(5, (c, x, y, r) => noiseFill(c, x, y, r, '#dbd2a0', '#c9c090', 0.4));
  def(6, (c, x, y, r) => { noiseFill(c, x, y, r, '#8a8578', '#777265', 0.4); speckle(c, x, y, r, ['#6a655a', '#9a958a'], 16); });
  def(7, (c, x, y, r) => noiseFill(c, x, y, r, '#9e7f5c', '#8a6f4e', 0.35));
  def(8, (c, x, y, r) => noiseFill(c, x, y, r, '#eef4f6', '#dde8ec', 0.25));
  // grama nevada lado
  def(9, (c, x, y, r) => { dirt()(c, x, y, r); for (let xx = 0; xx < TILE; xx++) for (let yy = 0; yy < 3; yy++) px(c, x, y, xx, yy, '#eef4f6'); });
  def(10, (c, x, y, r) => { noiseFill(c, x, y, r, '#a8c8e0', '#93b8d8', 0.25); speckle(c, x, y, r, ['#c8e0f0'], 8); });
  def(11, (c, x, y, r) => { noiseFill(c, x, y, r, '#2e2e2e', '#1e1e1e', 0.4); speckle(c, x, y, r, ['#444'], 10); });
  def(12, logTop('#5a4020', '#7a5c34'));
  def(13, logSide('#4a3a22', '#5d4a2e'));
  def(14, logTop('#4a3420', '#6a4c2c'));
  def(15, logSide('#3a2c1c', '#4c3a26'));
  def(16, logTop('#5c4a2e', '#7d6644'));
  def(17, logSide('#4c3e28', '#5e5036'));
  def(18, leaves('#2f7a28', '#3a8a30', '#245e1e'));
  def(19, leaves('#2a5e3a', '#35704a', '#1f4a2c'));
  def(20, leaves('#3a7a4a', '#48925c', '#2a5e3a'));
  def(21, planks('#a07a48', '#8a6538'));
  def(22, planks('#8a6a44', '#745536'));
  def(23, planks('#9a8060', '#826b4e'));
  def(24, (c, x, y, r) => {
    noiseFill(c, x, y, r, '#7a7a7a', '#5e5e5e', 0.35);
    // pedras do pedregulho
    for (let i = 0; i < 6; i++) {
      const px0 = (r() * 12) | 0, py0 = (r() * 12) | 0;
      c.fillStyle = r() < 0.5 ? '#8a8a8a' : '#6a6a6a';
      c.fillRect(x + px0, y + py0, 4, 4);
      c.strokeStyle = '#4a4a4a'; c.strokeRect(x + px0, y + py0, 4, 4);
    }
  });
  def(25, (c, x, y, r) => {
    stone()(c, x, y, r);
    c.fillStyle = '#555';
    for (let yy = 0; yy < TILE; yy += 5) c.fillRect(x, y + yy, TILE, 1);
    for (let xx = 0; xx < TILE; xx += 5) c.fillRect(x + xx, y, 1, TILE);
  });
  def(26, (c, x, y, r) => { stone()(c, x, y, r); speckle(c, x, y, r, ['#4a7a3a', '#3a6a2e'], 22); });
  def(27, ore('#2a2a2a', '#3a3a3a'));
  def(28, ore('#c8783a', '#e09050'));
  def(29, ore('#b8a080', '#d0bfa0'));
  def(30, ore('#e8c84a', '#f8e070'));
  def(31, ore('#7adfe8', '#a8f0f8'));
  def(32, metalBlock('#c8c8c8', '#e8e8e8', '#9a9a9a'));
  def(33, metalBlock('#e8c84a', '#f8e878', '#b89838'));
  def(34, metalBlock('#c8783a', '#e09858', '#9a5828'));
  def(35, metalBlock('#2a2a2a', '#3a3a3a', '#1a1a1a'));
  def(36, metalBlock('#5adfe8', '#8af0f8', '#3aa8b8'));
  def(37, (c, x, y, r) => {
    c.clearRect(x, y, TILE, TILE);
    c.strokeStyle = '#cfe8f0'; c.strokeRect(x, y, TILE - 1, TILE - 1);
    for (let i = 0; i < 4; i++) px(c, x, y, 3 + i * 3, 3 + i * 3, '#ffffffaa');
  });
  def(38, (c, x, y) => {
    c.clearRect(x, y, TILE, TILE);
    c.fillStyle = '#6a4a28'; c.fillRect(x + 7, y + 6, 2, 10);
    c.fillStyle = '#f8d838'; c.fillRect(x + 6, y + 2, 4, 5);
    c.fillStyle = '#f8f0a8'; c.fillRect(x + 7, y + 3, 2, 2);
  });
  def(39, (c, x, y, r) => { noiseFill(c, x, y, r, '#e8e0a8', '#d8d090', 0.3); speckle(c, x, y, r, ['#f8f0c8'], 12); });
  // água (40) e lava (41) animadas por duas linhas no atlas
  def(40, (c, x, y, r) => {
    noiseFill(c, x, y, r, '#3050c8', '#2a48b8', 0.25);
    for (let i = 0; i < 5; i++) { c.fillStyle = '#4a70e0'; c.fillRect(x + ((r() * 14) | 0), y + ((r() * 16) | 0), 3, 1); }
  });
  def(41, (c, x, y, r) => {
    noiseFill(c, x, y, r, '#e06010', '#c85010', 0.35);
    speckle(c, x, y, r, ['#f8a020', '#f8d040'], 12);
  });
  def(42, cross('#4a8a2e', '#5a9a3a'));
  def(43, cross('#3a8a30', '#4a9a40', '#8a5ae0'));
  def(44, cross('#3a8a30', '#4a9a40', '#f0c830'));
  def(45, cross('#3a8a30', '#4a9a40', '#d8d8f8'));
  def(46, (c, x, y, r) => { noiseFill(c, x, y, r, '#4a8a3a', '#3e7a30', 0.3); c.fillStyle = '#2a5e20'; c.fillRect(x + 7, y, 2, TILE); });
  def(47, cross('#5a9a3e', '#6aaa4a'));
  def(48, (c, x, y, r) => { dirt('#6a4a2a', '#5a3e22')(c, x, y, r); for (let xx = 0; xx < TILE; xx += 4) { c.fillStyle = '#4a3218'; c.fillRect(x + xx, y, 2, TILE); } });
  def(49, (c, x, y, r) => { dirt('#3a2c1a', '#2e2414')(c, x, y, r); for (let xx = 0; xx < TILE; xx += 4) { c.fillStyle = '#241a0e'; c.fillRect(x + xx, y, 2, TILE); } });
  // trigo estágios 50-57
  for (let s = 0; s < 8; s++) {
    def(50 + s, (c, x, y, r) => {
      c.clearRect(x, y, TILE, TILE);
      const h = 4 + s;
      const green = s < 5 ? '#4a8a2e' : '#c8a838';
      for (let i = 0; i < 5; i++) {
        const xx = 1 + i * 3 + ((r() * 2) | 0);
        c.fillStyle = green;
        c.fillRect(x + xx, y + TILE - h, 1, h);
        if (s > 3) { c.fillStyle = '#e0c860'; c.fillRect(x + xx - 1, y + TILE - h, 3, 2); }
      }
    });
  }
  def(58, planks('#8a6a3a', '#6a5230'));
  def(59, (c, x, y, r) => { planks('#8a6a3a', '#5a4528')(c, x, y, r); c.fillStyle = '#4a3a20'; c.fillRect(x + 3, y + 3, 4, 4); c.fillRect(x + 9, y + 3, 4, 4); });
  def(60, (c, x, y, r) => { stone('#6a6a6a', '#5a5a5a')(c, x, y, r); c.fillStyle = '#4a4a4a'; c.fillRect(x + 3, y + 3, 10, 10); });
  def(61, (c, x, y, r) => {
    stone('#6a6a6a', '#585858')(c, x, y, r);
    c.fillStyle = '#2a2a2a'; c.fillRect(x + 4, y + 4, 8, 8);
    c.fillStyle = '#000'; c.fillRect(x + 6, y + 6, 4, 4);
  });
  def(62, (c, x, y, r) => {
    stone('#6a6a6a', '#585858')(c, x, y, r);
    c.fillStyle = '#3a2a10'; c.fillRect(x + 4, y + 4, 8, 8);
    c.fillStyle = '#f8a030'; c.fillRect(x + 6, y + 6, 4, 4);
    px(c, x, y, 7, 7, '#f8e080');
  });
  def(63, planks('#7a5a30', '#5e4626'));
  def(64, (c, x, y, r) => { planks('#7a5a30', '#5e4626')(c, x, y, r); c.fillStyle = '#3a2a14'; c.fillRect(x + 1, y + 6, 14, 4); c.fillStyle = '#c8a838'; c.fillRect(x + 7, y + 6, 2, 4); });
  def(65, (c, x, y, r) => {
    c.clearRect(x, y, TILE, TILE);
    c.fillStyle = '#a03030'; c.fillRect(x + 1, y + 8, 14, 5);
    c.fillStyle = '#e8e0d0'; c.fillRect(x + 1, y + 5, 5, 4);
    c.fillStyle = '#6a4a28'; c.fillRect(x, y + 13, TILE, 3);
  });
  def(66, (c, x, y, r) => { planks('#6a5230', '#523e22')(c, x, y, r); c.fillStyle = '#c8a838'; c.fillRect(x + 11, y + 7, 2, 3); });
  def(67, (c, x, y, r) => { planks('#6a5230', '#523e22')(c, x, y, r); c.fillStyle = '#3a2e18'; c.fillRect(x + 3, y + 3, 10, 3); });
  def(68, (c, x, y, r) => { planks('#6a5230', '#523e22')(c, x, y, r); c.fillStyle = '#c8a838'; c.fillRect(x + 2, y + 7, 2, 3); });
  def(69, (c, x, y) => {
    c.clearRect(x, y, TILE, TILE);
    c.fillStyle = '#7a5a30';
    c.fillRect(x + 3, y, 2, TILE); c.fillRect(x + 11, y, 2, TILE);
    for (let yy = 2; yy < TILE; yy += 4) c.fillRect(x + 3, y + yy, 10, 2);
  });
  def(70, (c, x, y, r) => planks('#8a6a44', '#6a5236')(c, x, y, r));
  def(71, cross('#4a8a2e', '#6aaa4a'));
  def(72, cross('#2a6a3a', '#3a7a4a'));
  def(73, cross('#3a8a4a', '#4a9a5a'));
  def(74, (c, x, y, r) => noiseFill(c, x, y, r, '#e8e4da', '#d8d2c4', 0.3));
  def(75, (c, x, y, r) => {
    planks('#8a6a44', '#6a5236')(c, x, y, r);
    for (let yy = 3; yy < TILE; yy += 5) {
      c.fillStyle = '#3a2e18'; c.fillRect(x + 1, y + yy, 14, 1);
      for (let xx = 1; xx < TILE - 1; xx += 2) px(c, x, y, xx, yy - 2, ['#a03838', '#3878a0', '#78a038', '#a07838'][(xx / 2) | 0]);
    }
  });
  def(76, (c, x, y, r) => { noiseFill(c, x, y, r, '#d07820', '#b86818', 0.3); c.fillStyle = '#8a5010'; c.fillRect(x, y, TILE, 3); });
  def(77, (c, x, y, r) => {
    noiseFill(c, x, y, r, '#d07820', '#b86818', 0.3);
    for (let xx = 2; xx < TILE; xx += 4) { c.fillStyle = '#9a5810'; c.fillRect(x + xx, y, 2, TILE); }
  });
  def(78, dirt('#5a4028', '#4a3420'));
  // água fluxo e lava fluxo (mesmas texturas com variação)
  def(79, (c, x, y, r) => noiseFill(c, x, y, r, '#2a48b0', '#2440a0', 0.3));

  // nether
  def(80, (c, x, y, r) => { // obsidiana: quase preta com veios roxos
    noiseFill(c, x, y, r, '#17101f', '#0e0a14', 0.4);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#2e1a45'; c.fillRect(x + ((r() * 13) | 0), y + ((r() * 13) | 0), 3, 1); }
    speckle(c, x, y, r, ['#3a2258'], 6);
  });
  def(81, (c, x, y, r) => { // netherrocha: vermelho sujo
    noiseFill(c, x, y, r, '#6e2a22', '#5c211b', 0.45);
    speckle(c, x, y, r, ['#7d3a2e', '#4a1812'], 18);
  });
  def(82, (c, x, y, r) => { // areia de alma: marrom acinzentado com "rostos"
    noiseFill(c, x, y, r, '#5a4a3c', '#4a3a2e', 0.4);
    for (let i = 0; i < 3; i++) {
      const fx = 2 + i * 5, fy = 4 + ((r() * 6) | 0);
      c.fillStyle = '#2e2018'; c.fillRect(x + fx, y + fy, 2, 3);
      px(c, x, y, fx + 1, fy, '#8a7460');
    }
  });
  def(83, (c, x, y, r) => { // pedraluz: amarelo luminoso
    noiseFill(c, x, y, r, '#e8c44a', '#d8a830', 0.35);
    speckle(c, x, y, r, ['#f8e078', '#b88820'], 20);
  });
  def(84, (c, x, y, r) => { // portal: roxo translúcido com espiral
    c.clearRect(x, y, TILE, TILE);
    for (let yy = 0; yy < TILE; yy++) for (let xx = 0; xx < TILE; xx++) {
      const v = Math.sin((xx + yy * 2 + r() * 3) * 0.6);
      if (v > -0.2) px(c, x, y, xx, yy, v > 0.6 ? '#a060f0' : '#7030c8');
    }
    speckle(c, x, y, r, ['#d0a0ff'], 6);
  });
  def(156, (c, x, y, r) => { // isqueiro
    c.clearRect(x, y, TILE, TILE);
    c.fillStyle = '#8a8a8a'; c.fillRect(x + 5, y + 8, 7, 6);
    c.fillStyle = '#5a5a5a'; c.fillRect(x + 5, y + 8, 7, 2);
    c.fillStyle = '#c8c8c8'; c.fillRect(x + 6, y + 4, 4, 4);
    c.fillStyle = '#f8a020'; c.fillRect(x + 8, y + 2, 2, 3);
    px(c, x, y, 8, 1, '#f8d040');
  });

  // ---- ícones de itens (130+) --------------------------------------------------
  const icon = (bg: string | null, draw: (c: Ctx, x: number, y: number, r: () => number) => void): Painter =>
    (c, x, y, r) => { if (bg) fill(c, x, y, bg); else c.clearRect(x, y, TILE, TILE); draw(c, x, y, r); };
  const gem = (a: string, b: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = a;
    c.beginPath(); c.moveTo(x + 8, y + 2); c.lineTo(x + 13, y + 8); c.lineTo(x + 8, y + 14); c.lineTo(x + 3, y + 8); c.fill();
    c.fillStyle = b; c.fillRect(x + 7, y + 6, 2, 3);
  });
  const ingot = (a: string, b: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = a; c.fillRect(x + 3, y + 6, 10, 6);
    c.fillStyle = b; c.fillRect(x + 3, y + 6, 10, 2); c.fillRect(x + 3, y + 6, 2, 6);
    c.fillStyle = '#00000033'; c.fillRect(x + 3, y + 10, 10, 2); c.fillRect(x + 11, y + 6, 2, 6);
  });
  const lump = (a: string): Painter => icon(null, (c, x, y, r) => {
    for (let i = 0; i < 5; i++) { c.fillStyle = a; c.fillRect(x + 3 + ((r() * 8) | 0), y + 5 + ((r() * 6) | 0), 4, 4); }
  });
  const stickI = (): Painter => icon(null, (c, x, y) => {
    c.fillStyle = '#7a5a30';
    for (let i = 0; i < 8; i++) c.fillRect(x + 4 + i, y + 12 - i, 2, 2);
  });
  const toolI = (handle: string, head: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = handle;
    for (let i = 0; i < 8; i++) c.fillRect(x + 4 + i, y + 12 - i, 2, 2);
    c.fillStyle = head; c.fillRect(x + 8, y + 2, 6, 3); c.fillRect(x + 10, y + 5, 3, 3);
  });
  const swordI = (blade: string, guard: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = blade;
    for (let i = 0; i < 9; i++) c.fillRect(x + 3 + i, y + 11 - i, 2, 2);
    c.fillStyle = guard; c.fillRect(x + 3, y + 11, 4, 2);
    c.fillStyle = '#5a3a20'; c.fillRect(x + 1, y + 12, 3, 3);
  });
  const axeI = (handle: string, head: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = handle;
    for (let i = 0; i < 8; i++) c.fillRect(x + 4 + i, y + 12 - i, 2, 2);
    c.fillStyle = head; c.fillRect(x + 8, y + 2, 5, 5); c.fillRect(x + 6, y + 4, 4, 2);
  });
  const shovelI = (handle: string, head: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = handle;
    for (let i = 0; i < 8; i++) c.fillRect(x + 4 + i, y + 12 - i, 2, 2);
    c.fillStyle = head; c.fillRect(x + 9, y + 1, 5, 6); c.fillRect(x + 10, y + 7, 3, 2);
  });
  const hoeI = (handle: string, head: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = handle;
    for (let i = 0; i < 8; i++) c.fillRect(x + 4 + i, y + 12 - i, 2, 2);
    c.fillStyle = head; c.fillRect(x + 9, y + 1, 5, 3); c.fillRect(x + 12, y + 4, 2, 4);
  });
  const pickI = (handle: string, head: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = handle;
    for (let i = 0; i < 8; i++) c.fillRect(x + 4 + i, y + 12 - i, 2, 2);
    c.fillStyle = head; c.fillRect(x + 5, y + 2, 9, 3); c.fillRect(x + 5, y + 5, 2, 2); c.fillRect(x + 12, y + 5, 2, 2);
  });
  const armorI = (a: string): Painter => icon(null, (c, x, y) => {
    c.fillStyle = a; c.fillRect(x + 3, y + 4, 10, 8);
    c.fillStyle = '#00000033'; c.fillRect(x + 3, y + 10, 10, 2);
  });

  def(130, lump('#2a2a2a'));
  def(131, ingot('#c8783a', '#e09858'));
  def(132, gem('#5adfe8', '#a8f0f8'));
  def(133, icon(null, (c, x, y, r) => { for (let i = 0; i < 12; i++) px(c, x, y, 3 + ((r() * 10) | 0), 4 + ((r() * 8) | 0), '#e8d838'); }));
  def(134, ingot('#c8c8c8', '#e8e8e8'));
  def(135, ingot('#e8c84a', '#f8e878'));
  def(136, ingot('#c8783a', '#e09858'));
  def(137, stickI());
  def(138, icon(null, (c, x, y) => { c.fillStyle = '#e8e0d0'; c.fillRect(x + 4, y + 6, 8, 3); c.fillRect(x + 3, y + 5, 3, 3); c.fillRect(x + 10, y + 5, 3, 3); }));
  def(139, icon(null, (c, x, y, r) => { c.fillStyle = '#e8e4da'; for (let i = 0; i < 8; i++) c.fillRect(x + 3 + i, y + 4 + i, 5 - i / 2, 1); }));
  def(140, icon(null, (c, x, y, r) => { for (let i = 0; i < 6; i++) { c.fillStyle = '#c8a838'; c.fillRect(x + 4 + i * 2, y + 8 + ((r() * 4) | 0), 1, 3); } }));
  def(141, icon(null, (c, x, y) => { c.fillStyle = '#6aaa4a'; c.fillRect(x + 5, y + 1, 3, 14); c.fillStyle = '#4a8a30'; for (let yy = 3; yy < 14; yy += 4) c.fillRect(x + 5, y + yy, 3, 1); }));
  def(142, icon(null, (c, x, y) => { c.fillStyle = '#d0b040'; c.fillRect(x + 4, y + 2, 2, 10); c.fillRect(x + 7, y + 2, 2, 10); c.fillRect(x + 10, y + 2, 2, 10); }));
  def(143, (c, x, y, r) => planks('#6a5230', '#523e22')(c, x, y, r));
  def(144, icon(null, (c, x, y, r) => { c.fillStyle = '#e8e4da'; c.fillRect(x + 3, y + 3, 10, 10); speckle(c, x, y, r, ['#d8d2c4'], 14); }));
  def(145, icon(null, (c, x, y) => { c.fillStyle = '#8a5a30'; c.fillRect(x + 3, y + 3, 10, 10); c.fillStyle = '#6a4424'; c.fillRect(x + 5, y + 5, 6, 6); }));
  def(146, icon(null, (c, x, y) => { c.strokeStyle = '#e8e4da'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 8, y + 8, 3 + i * 2, 0, Math.PI * 2); c.stroke(); } }));
  def(147, icon(null, (c, x, y, r) => { for (let i = 0; i < 10; i++) px(c, x, y, 3 + ((r() * 10) | 0), 3 + ((r() * 10) | 0), '#888'); c.fillStyle = '#aaa'; c.fillRect(x + 5, y + 5, 6, 6); }));
  def(148, gem('#7a4ae0', '#a070f0'));
  def(149, gem('#e0b028', '#f0d058'));
  def(150, gem('#a8a8e8', '#d0d0f8'));
  def(151, icon(null, (c, x, y) => { c.fillStyle = '#c8d8e0'; for (let i = 0; i < 3; i++) c.fillRect(x + 4 + i * 3, y + 6 + i, 2, 2); }));
  def(152, icon(null, (c, x, y, r) => { c.fillStyle = '#8ab8d8'; for (let i = 0; i < 8; i++) c.fillRect(x + 3 + i, y + 4 + i, 5 - i / 2, 1); }));
  def(153, icon(null, (c, x, y) => { c.fillStyle = '#f0ead8'; c.fillRect(x + 3, y + 2, 10, 12); c.fillStyle = '#c0b8a0'; for (let yy = 4; yy < 12; yy += 3) c.fillRect(x + 5, y + yy, 6, 1); }));
  def(154, icon(null, (c, x, y) => { c.fillStyle = '#8a2828'; c.fillRect(x + 3, y + 2, 10, 12); c.fillStyle = '#f0ead8'; c.fillRect(x + 5, y + 4, 6, 8); }));
  def(155, gem('#a8e0f8', '#d0f0ff'));
  // comida
  def(160, icon(null, (c, x, y) => { c.fillStyle = '#b05048'; c.fillRect(x + 4, y + 5, 8, 7); c.fillStyle = '#8a3830'; c.fillRect(x + 4, y + 9, 8, 3); }));
  def(161, icon(null, (c, x, y) => { c.fillStyle = '#8a5a30'; c.fillRect(x + 4, y + 5, 8, 7); c.fillStyle = '#5a3a1c'; c.fillRect(x + 4, y + 9, 8, 3); }));
  def(162, icon(null, (c, x, y) => { c.fillStyle = '#c89850'; c.fillRect(x + 3, y + 5, 10, 7); c.fillStyle = '#a87838'; c.fillRect(x + 3, y + 9, 10, 3); }));
  def(163, icon(null, (c, x, y) => { c.fillStyle = '#f0c838'; c.fillRect(x + 5, y + 6, 7, 7); c.fillStyle = '#f8e078'; c.fillRect(x + 6, y + 7, 3, 3); c.fillStyle = '#4a8a2e'; c.fillRect(x + 7, y + 3, 2, 3); }));
  def(164, icon(null, (c, x, y) => { c.fillStyle = '#a84878'; c.fillRect(x + 5, y + 6, 7, 7); c.fillStyle = '#d06898'; c.fillRect(x + 6, y + 7, 3, 3); c.fillStyle = '#4a8a2e'; c.fillRect(x + 7, y + 3, 2, 3); }));
  def(165, icon(null, (c, x, y) => { c.fillStyle = '#f0e8d8'; c.fillRect(x + 5, y + 5, 7, 8); c.fillStyle = '#d8d0c0'; c.fillRect(x + 6, y + 10, 5, 3); }));
  def(166, icon(null, (c, x, y) => { c.fillStyle = '#8a8a8a'; c.fillRect(x + 4, y + 3, 8, 11); c.fillStyle = '#f8f8f0'; c.fillRect(x + 5, y + 5, 6, 8); }));
  def(167, icon(null, (c, x, y) => { c.fillStyle = '#e07838'; c.fillRect(x + 3, y + 7, 10, 3); c.fillRect(x + 12, y + 5, 2, 7); c.fillStyle = '#000'; c.fillRect(x + 4, y + 7, 1, 1); }));
  def(168, icon(null, (c, x, y) => { c.fillStyle = '#c8a060'; c.fillRect(x + 3, y + 7, 10, 3); c.fillRect(x + 12, y + 5, 2, 7); c.fillStyle = '#000'; c.fillRect(x + 4, y + 7, 1, 1); }));

  // ferramentas, na ordem de TOOL_TILES; pintadas no fim, porque ficam depois dos 256 tiles antigos
  // madeira, pedra, ferro, cristalita; a pedra precisa aparecer nos slots das Janelas, #8b8b8b, e na Barra rápida, escura
  const matColors = ['#a07a48', '#b2b2b2', '#d8d8d8', '#5adfe8'];
  const tools = [pickI, axeI, shovelI, hoeI, (handle: string, blade: string) => swordI(blade, handle)]
    .flatMap(shape => matColors.map(color => shape('#6a4a28', color)));
  def(196, icon(null, (c, x, y) => {
    c.strokeStyle = '#c8c8c8';
    c.beginPath(); c.moveTo(x + 3, y + 3); c.lineTo(x + 8, y + 10); c.stroke();
    c.beginPath(); c.moveTo(x + 13, y + 3); c.lineTo(x + 8, y + 10); c.stroke();
    c.strokeStyle = '#6a4a28'; c.strokeRect(x + 6, y + 10, 4, 4);
  }));

  // armadura ícones: tiles 200-215 (couro 0, ferro 1, cristalita 2 por peça)
  const armorC = ['#8a5a30', '#c8c8c8', '#5adfe8'];
  const helmet = (a: string): Painter => icon(null, (c, x, y) => { c.fillStyle = a; c.fillRect(x + 4, y + 3, 8, 5); c.fillRect(x + 4, y + 8, 2, 3); c.fillRect(x + 10, y + 8, 2, 3); });
  const chest = (a: string): Painter => icon(null, (c, x, y) => { c.fillStyle = a; c.fillRect(x + 3, y + 4, 10, 9); c.fillStyle = '#00000022'; c.fillRect(x + 3, y + 4, 10, 2); });
  const legs = (a: string): Painter => icon(null, (c, x, y) => { c.fillStyle = a; c.fillRect(x + 3, y + 4, 10, 4); c.fillRect(x + 3, y + 8, 4, 6); c.fillRect(x + 9, y + 8, 4, 6); });
  const boots = (a: string): Painter => icon(null, (c, x, y) => { c.fillStyle = a; c.fillRect(x + 3, y + 8, 5, 5); c.fillRect(x + 9, y + 8, 5, 5); });
  for (let m = 0; m < 3; m++) {
    def(200 + m, helmet(armorC[m]));
    def(204 + m, chest(armorC[m]));
    def(208 + m, legs(armorC[m]));
    def(212 + m, boots(armorC[m]));
  }

  // especiais
  def(220, icon(null, (c, x, y) => {
    c.fillStyle = '#c8c8c8'; c.beginPath(); c.arc(x + 8, y + 8, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#d83030'; c.beginPath(); c.moveTo(x + 8, y + 8); c.lineTo(x + 8, y + 3); c.lineTo(x + 10, y + 8); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 8, y + 8); c.lineTo(x + 8, y + 13); c.lineTo(x + 6, y + 8); c.fill();
  }));
  def(221, icon(null, (c, x, y) => {
    c.fillStyle = '#d8c898'; c.fillRect(x + 2, y + 2, 12, 12);
    c.fillStyle = '#8a8a5a'; c.fillRect(x + 4, y + 4, 4, 4);
    c.fillStyle = '#4a8ab8'; c.fillRect(x + 8, y + 8, 4, 4);
    c.fillStyle = '#5a9a4a'; c.fillRect(x + 5, y + 9, 3, 3);
  }));
  def(222, icon(null, (c, x, y) => { c.fillStyle = '#8a8a8a'; c.fillRect(x + 4, y + 4, 8, 9); c.fillStyle = '#555'; c.fillRect(x + 5, y + 5, 6, 4); c.strokeStyle = '#aaa'; c.strokeRect(x + 3, y + 2, 10, 3); }));
  def(223, icon(null, (c, x, y) => { c.fillStyle = '#8a8a8a'; c.fillRect(x + 4, y + 4, 8, 9); c.fillStyle = '#3050c8'; c.fillRect(x + 5, y + 5, 6, 5); }));
  def(224, icon(null, (c, x, y) => { c.fillStyle = '#8a8a8a'; c.fillRect(x + 4, y + 4, 8, 9); c.fillStyle = '#e06010'; c.fillRect(x + 5, y + 5, 6, 5); }));
  def(225, icon(null, (c, x, y) => { c.strokeStyle = '#8a6a44'; c.beginPath(); c.arc(x + 8, y + 9, 4, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(x + 8, y + 5); c.lineTo(x + 8, y + 2); c.stroke(); }));

  // ---- texturas de mobs (226-255) ------------------------------------------
  const mobTex = (a: string, b: string, c2?: string): Painter => (ctx, ox, oy, r) => {
    noiseFill(ctx, ox, oy, r, a, b, 0.35);
    if (c2) speckle(ctx, ox, oy, r, [c2], 8);
  };
  def(226, mobTex('#c8c8b8', '#b8b8a8'));        // ossarco osso
  def(227, mobTex('#e8e4da', '#d8d4ca'));        // ossarco cabeça
  def(228, mobTex('#5a7a5a', '#4a6a4a', '#3a5a3a')); // esquálido pele
  def(229, mobTex('#6a8a6a', '#5a7a5a', '#2a4a3a')); // esquálido cabeça
  def(230, mobTex('#4a5a4a', '#3a4a3a'));        // esquálido pernas
  def(232, mobTex('#e8e4da', '#d8d2c4'));        // vuvu lã
  def(233, mobTex('#5a4a3a', '#4a3e32'));        // vuvu cabeça/patas
  def(234, mobTex('#7a5a42', '#6a4e38'));        // buvana corpo
  def(235, mobTex('#5e4838', '#4e3c2e', '#e8d8c8')); // buvana cabeça c/ mancha
  def(236, mobTex('#c8b898', '#b8a888'));        // chifres/bico/pernas
  def(237, mobTex('#f0d848', '#e0c838'));        // pinpim corpo
  def(238, mobTex('#e85838', '#d04828'));        // pinpim cabeça
  def(239, mobTex('#e098a8', '#d08898'));        // fofão corpo
  def(240, mobTex('#c87888', '#b86878'));        // fofão cabeça
  def(241, mobTex('#a85868', '#984858'));        // focinho
  def(242, mobTex('#e08030', '#d07028', '#f0a050')); // lambari
  def(243, mobTex('#f0b050', '#e0a040'));        // barbatana
  def(244, mobTex('#58a8d8', '#4898c8'));        // pirrê corpo
  def(245, mobTex('#3878a8', '#286898'));        // pirrê cabeça/asas
  def(246, mobTex('#8a7a68', '#7a6a58'));        // luvar corpo
  def(247, mobTex('#9a8a78', '#8a7a68'));        // luvar cabeça
  def(248, mobTex('#6a5a48', '#5a4a38'));        // luvar focinho
  def(249, mobTex('#e8e8f0', '#d8d8e0'));        // gelurso corpo
  def(250, mobTex('#d0d0d8', '#c0c0c8'));        // gelurso partes
  def(251, mobTex('#9a9a9a', '#8a8a8a', '#7a7a7a')); // surrão corpo (cinza)
  def(252, mobTex('#8a8a8a', '#6a6a6a', '#b0b0b0')); // surrão cabeça
  def(253, mobTex('#5a4a58', '#4a3a48'));        // tecenho corpo
  def(254, mobTex('#6a5a68', '#5a4a58', '#c83030')); // tecenho cabeça c/ olhos
  def(255, mobTex('#8a6848', '#7a5838'));        // madeira p/ player

  // Esferas facetadas com fecho de cristal e anel de cobre.
  const capsule = ['....1111....','..11233211..','.1234433321.','123433333321',
    '123331133321','111115511111','122215512221','122221122221',
    '122222222221','.1222222221.','..11222211..','....1111....'];
  def(216, sprite(['#242635','#86502f','#46c6bf','#cafff0','#f4d878'], capsule));
  def(217, sprite(['#242635','#754081','#f59a4e','#ffedb6','#faf9ff'], capsule));
  if (aurora) paintAuroraTiles();

  // Mantém os pixels do atlas original, inclusive os limites dos desenhos antigos.
  const legacy = document.createElement('canvas');
  const legacyCols = 16;
  legacy.width = legacy.height = legacyCols * TILE;
  const legacyCtx = legacy.getContext('2d', IN_MEMORY)!;
  for (let i = 0; i < painters.length; i++) {
    const ox = (i % legacyCols) * TILE, oy = Math.floor(i / legacyCols) * TILE;
    const p = painters[i];
    if (p) p(legacyCtx, ox, oy, mulberry(i * 777 + 1));
    else fill(legacyCtx, ox, oy, '#ff00ff');
  }
  for (let i = 0; i < painters.length; i++) {
    const [u, v] = tileUV(i);
    ctx.drawImage(legacy, (i % legacyCols) * TILE, Math.floor(i / legacyCols) * TILE, TILE, TILE,
      u * TILE, v * TILE, TILE, TILE);
  }
  for (const block of CATALOG_BLOCKS) {
    const tile = block.tiles[0];
    const [u, v] = tileUV(tile);
    paintCatalogTile(ctx, u * TILE, v * TILE, block.paint, mulberry(tile * 777 + 1));
  }
  tools.forEach((paint, i) => {
    const [u, v] = tileUV(TOOL_TILES + i);
    paint(ctx, u * TILE, v * TILE, mulberry(i * 777 + 1));
  });
  return { canvas, ctx };
}

export function tileUV(i: number): [number, number] {
  return [i % COLS, Math.floor(i / COLS)];
}

let atlasCanvasRef: HTMLCanvasElement | null = null;
const tileUrls = new Map<number, string>();
export function setAtlasCanvas(c: HTMLCanvasElement): void {
  atlasCanvasRef = c;
  tileUrls.clear();
}

/** Compartilha o PNG entre slots e redesenhos da mochila até trocar o atlas. */
export function tileUrl(tile: number): string {
  let url = tileUrls.get(tile);
  if (!url) {
    url = tileCanvas(tile).toDataURL();
    if (atlasCanvasRef) tileUrls.set(tile, url);
  }
  return url;
}

/** Canvas 16×16 com um tile do atlas (para itens/mobs). */
export function tileCanvas(tile: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = TILE; c.height = TILE;
  const ctx = c.getContext('2d', IN_MEMORY)!;
  if (atlasCanvasRef) {
    const [u, v] = tileUV(tile);
    ctx.drawImage(atlasCanvasRef, u * TILE, v * TILE, TILE, TILE, 0, 0, TILE, TILE);
  }
  return c;
}
