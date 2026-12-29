// Medidas de https://minecraft.wiki/w/Heads-up_display#Hotbar (Hotbar.png,
// 364×44 a 2×), #Crosshair (File:Crosshair.png, 15×15) e #Status_bars
// (File:Heart.svg, 9×9). Demais dimensões: sem fonte, em px de GUI do projeto.
type Palette = Record<string, string>;
type Art = { w: number; h: number; rows: string[]; colors: Palette };
type Brush = (x: number, y: number) => string;
const stone = {
  k: '#15151c', d: '#36363d', s: '#55555b', m: '#737378', a: '#858589',
  b: '#99999d', l: '#c8c8ca', w: '#ffffff', t: '#19182099', v: '#10121bbf',
};

function paint(w: number, h: number, source: Brush | string[], colors: Palette = {}): Art {
  const rows = typeof source === 'function'
    ? Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => source(x, y)).join(''))
    : source;
  return { w, h, rows, colors: { ...stone, ...colors } };
}

function bevel(w: number, h: number, x: number, y: number, light: string, dark: string, face: string) {
  if (x === w - 1 || y === h - 1) return dark;
  return x === 0 || y === 0 ? light : face;
}

function button(w: number, h: number, focus = false, disabled = false) {
  return paint(w, h, (x, y) => {
    if (!x || !y || x === w - 1 || y === h - 1) return focus ? 'w' : 'k';
    const texture = (x * 113 + y * 37 + x * y * 11) % 29;
    const face = texture < 3 ? 'b' : texture < 7 ? 'a' : 'm';
    return bevel(w - 2, h - 2, x - 1, y - 1, 'l', 'd', y === h - 3 ? 's' : face);
  }, disabled ? { l: '#515158', m: '#343439', a: '#39393e', b: '#3c3c41', s: '#29292d', d: '#242427' }
    : { m: '#747478', b: '#7f7f83', a: '#69696d' });
}

const heart = [
  '..kk.kk..',
  '.khhkhhk.',
  'khwhrhhdk',
  'khrrrrrdk',
  'krrrrrddk',
  '.krrrddk.',
  '..krddk..',
  '...kdk...',
  '....k....',
];
const fruit = [
  '....k.kk.',
  '...kgnnk.',
  '.kkknkkk.',
  'khwhahhdk',
  'khaaaaddk',
  'kaaaadddk',
  '.kaadddk.',
  '.kddkddk.',
  '..kk.kk..',
];
const vest = [
  '.kk...kk.',
  'kwlkkklwk',
  'kwwllwlak',
  'klwlllaak',
  'kklllaakk',
  '.klllaak.',
  '.klaaaak.',
  '.kaaaask.',
  '.kkkkkkk.',
];
const red = { h: '#ff8181', r: '#ef253f', d: '#ac1033' };
const pink = { h: '#fff2df', r: '#ffbabc', d: '#e47090' };
const gold = { h: '#ffdf74', a: '#ed8c32', d: '#b04a21', g: '#bded62', n: '#609839' };

// Vida e comida são duas camadas para preservar a borda durante o pisca.
function meter(rows: string[], colors?: Palette, half = false, flash = false) {
  return paint(9, 9, rows.map(row => [...row].map((c, x) => {
    if (c === '.') return c;
    if (!colors) return c === 'k' ? (flash ? 'w' : 'k') : 'd';
    return c === 'k' || (half && (rows === fruit ? x < 4 : x > 4)) ? '.' : c;
  }).join('')), colors ?? { d: '#61535b' });
}

function armor(level: number) {
  return paint(9, 9, vest.map(row => [...row].map((c, x) =>
    c === '.' || c === 'k' || x < level ? c : 'd').join('')), { d: '#575460' });
}

function xp(full: boolean) {
  return paint(182, 5, (x, y) => {
    if (!x || x === 181 || !y || y === 4) return 'k';
    return x % 10 === 0 ? 's' : 'klmd'[y];
  }, full ? { l: '#dcff79', m: '#87de28', d: '#429822', s: '#307722' }
    : { l: '#33313c', m: '#514d56', d: '#696471', s: '#24222c' });
}

function panel(w: number, h: number, tab?: 'top' | 'bottom', active = false) {
  return paint(w, h, (x, y) => {
    const dx = Math.min(x, w - x - 1);
    const dy = tab === 'bottom' ? h - y - 1 : tab ? y : Math.min(y, h - y - 1);
    if (dx + dy < 2) return '.';
    if (!dx || !dy || dx + dy === 2) return 'k';
    if (dx >= 3 && dy >= 3) return 'l';
    return (dx <= dy ? x < w / 2 : y < h / 2) ? 'w' : 's';
  }, tab && !active ? { l: '#939398', w: '#bdbdc2', s: '#49494f' } : {});
}

function book(focus: boolean) {
  const bg = button(20, 18, focus);
  const rows = [
    '.kkkkkk..kkkkkk.', 'kgwwwllkkwwwllgk', 'kgwwwwwklwwwwlgk', 'kgwwwwwklwwwwlgk',
    'kgwggwwklwggwlgk', 'kgwgggwklwwwwlgk', 'kgwwwwwklwggwlgk', 'kglllllklwwwwlgk',
    'kggggglkllllllgk', 'kddddggkkggddddk', '.kkkkkgrrgkkkkk.', '......krrk......',
  ];
  return paint(20, 18, (x, y) => {
    const c = rows[y - 3]?.[x - 2];
    return c && c !== '.' ? c : bg.rows[y][x];
  }, { ...bg.colors, g: '#489359', r: '#e44230' });
}

function arrow(full: boolean) {
  const w = full ? 24 : 22, h = full ? 16 : 15;
  function inside(x: number, y: number) {
    const d = Math.abs(y - 7);
    return x >= 0 && (x < w - 8 ? d <= 2 : x < w - d);
  }
  return paint(w, h, (x, y) => {
    if (inside(x, y)) return full ? 'w' : 'a';
    return full && inside(x, y - 1) ? 's' : '.';
  });
}

const flame = [
  '.......r......', '......rr......', '.....ror......', '.....roor.....',
  '..r.rooyor....', '..rrooyyor.r..', '.rooooyyoorr..', '.rooyyyyooyor.',
  'rooyyywyoyyor.', 'royyywwyyyyyor', 'royywwwywyyyor', '.roywwwwwyyor.',
  '..rooywwyyor..', '...rroooorr...',
];
function fire(full: boolean) {
  return paint(14, 14, flame, full
    ? { r: '#bd4018', o: '#ff8b1e', y: '#ffdf43', w: '#fffacc' }
    : { r: '#696970', o: '#88888d', y: '#99999e', w: '#b0b0b4' });
}

function icon(pattern: string, size = 16, active = false) {
  const rows = pattern.split(' ');
  if (rows.length >= size || rows.some(row => row.length !== rows[0].length || row.length >= size || /[^.#]/.test(row))) {
    throw new Error(`Máscara inválida: ${pattern}`);
  }
  const left = Math.floor((size - rows[0].length) / 2);
  const top = Math.floor((size - rows.length) / 2);
  const ink = (x: number, y: number) => rows[y - top]?.[x - left] === '#';
  const touch = size === 22;
  return paint(size, size, (x, y) => {
    if (ink(x, y)) return touch ? 'w' : 's';
    if (ink(x - 1, y - 1)) return touch ? 'k' : 'l';
    if (!touch) return '.';
    if (!x || !y || x === 21 || y === 21) return active ? 'w' : 'v';
    return bevel(20, 20, x - 1, y - 1, 'p', 'v', active ? 'g' : 't');
  }, { p: '#ffffff66', g: '#217853da' });
}
const touch = (pattern: string) => icon(pattern, 22);
const crouch = '############# ############# ............. .....###..... .....###..... ##...###...## .##..###..##. ..##.###.##.. ...#######... ....#####.... .....###..... ......#......';
const up = '......#...... .....###..... ....#####.... ...#######... ..#########.. .###########. #############';
function direction(turns: number) {
  let rows = up.split(' ');
  for (let i = 0; i < turns; ++i) {
    rows = [...rows[0]].map((_, x) => rows.map(row => row[x]).reverse().join(''));
  }
  return touch(rows.join(' '));
}
function ping(n: number) {
  return paint(10, 8, (x, y) => {
    if (!n) return x === y + 1 || x === 8 - y ? 'r' : '.';
    const i = Math.floor(x / 2);
    if (y < 6 - Math.floor(i * 1.5)) return '.';
    return x % 2 || y === 7 ? 'k' : i < n ? 'g' : 's';
  }, { r: '#ff5858', g: '#8cf568' });
}

// Dez placas unidas por travessas de cobre. Cada metade usa um material.
const letters: Record<string, string> = {
  M: '##...## ###.### ####### ##.#.## ##...## ##...## ##...## ##...##',
  A: '..###.. .#####. ##...## ##...## ####### ####### ##...## ##...##',
  R: '######. ####### ##...## ##...## ######. #####.. ##.###. ##..###',
  C: '.#####. ####### ##...## ##..... ##..... ##...## ####### .#####.',
  O: '.#####. ####### ##...## ##...## ##...## ##...## ####### .#####.',
  F: '####### ####### ##..... ######. ######. ##..... ##..... ##.....',
  T: '####### ####### ..###.. ..###.. ..###.. ..###.. ..###.. ..###..',
};

function logo(aurora: boolean) {
  const word = [...'MARCOCRAFT'].map(c => letters[c].split(' '));
  const heights = [3, 5, 3, 1, 0, 0, 2, 4, 5, 3];
  return paint(256, 44, (x, y) => {
    const rail = y >= 8 && y <= 34 ? 'khddk'[y - 8] ?? 'khddk'[y - 30] ?? '.' : '.';
    const i = Math.floor((x - 3) / 25);
    if (!word[i]) return rail;
    const u = (x - 3) % 25, v = y - heights[i];
    const dx = Math.min(u, 24 - u), dy = Math.min(v, 38 - v);
    if (dy < 0 || dx + dy < 3) return rail;
    if (!dx || !dy || dx + dy === 3) return 'k';
    if (v >= 36 || u === 23) return 'd';
    if (u === 1 || v === 1 || dx + dy === 4) return i < 5 ? 'h' : 'p';
    if (u >= 11 && u <= 13 && (v >= 3 && v <= 5 || v >= 32 && v <= 34)) {
      return v === 3 || v === 32 ? 'w' : u === 13 ? 'd' : 'h';
    }
    const ink = (a: number, b: number) => word[i][Math.floor((b - 6) / 3)]?.[Math.floor((a - 2) / 3)] === '#';
    if (ink(u, v)) {
      if (!ink(u, v - 1) || !ink(u - 1, v)) return 'w';
      return !ink(u, v + 1) ? 's' : 'l';
    }
    if (ink(u, v - 1) || ink(u, v - 2) || ink(u - 1, v)) return 'k';
    const grain = (Math.floor(x / 5) * 11 + v * 13 + i) % 17;
    return i < 5 ? grain < 4 ? 'b' : 'a' : grain < 3 ? 'm' : 'c';
  }, aurora ? {
    k: '#101431', d: '#252755', a: '#21506c', b: '#32668a', h: '#71dff7',
    c: '#503879', m: '#67458a', p: '#b080e4', w: '#f2ffff', l: '#a8fff1', s: '#50ceb6',
  } : {
    k: '#2b171b', d: '#542725', a: '#804424', b: '#995d31', h: '#eea553',
    c: '#aa452d', m: '#bc5434', p: '#f78b59', w: '#fffbe1', l: '#ffe8a6', s: '#edb75d',
  });
}

const sprites = {
  hotbar: paint(182, 22, (x, y) => {
    if (!x || !y || x === 181 || y === 21) return 'k';
    return bevel(20, 20, (x - 1) % 20, y - 1, 'b', 'd', 't');
  }),
  'hotbar-selecao': paint(24, 24, (x, y) => {
    const d = Math.min(x, y, 23 - x, 23 - y);
    return d === 0 ? 'k' : d === 1 ? 'w' : d === 2 ? 'l' : '.';
  }),
  // Braços de 9 px dentro de 15×15: HUD_example.png (wiki), escala 4.
  crosshair: paint(15, 15, (x, y) => (x === 7 && y >= 3 && y <= 11) || (y === 7 && x >= 3 && x <= 11) ? 'w' : '.'),
  'ataque-fundo': paint(16, 4, (x, y) => bevel(16, 4, x, y, 'k', 'k', 's')),
  'ataque-cheio': paint(16, 4, (x, y) => bevel(16, 4, x, y, 'k', 'k', 'w')),
  'ataque-pronto': paint(16, 16, [
    '............wwww', '...........wwwww', '..........wwwllw', '.........wwwllw.',
    '........wwwllw..', '.......wwwllw...', '......wwwllw....', '...w.wwwllw.....',
    '...wwwwllw......', '....wwllw.......', '....lwww........', '...ll..ww.......',
    '..ll....w.......', '.ll.............', 'www.............', 'ww..............',
  ]),
  'coracao-fundo': meter(heart), coracao: meter(heart, red), 'coracao-meio': meter(heart, red, true),
  'coracao-piscando': meter(heart, undefined, false, true),
  'coracao-perdido': meter(heart, pink), 'coracao-perdido-meio': meter(heart, pink, true),
  'comida-fundo': meter(fruit), comida: meter(fruit, gold), 'comida-meia': meter(fruit, gold, true),
  'armadura-vazia': armor(0), 'armadura-meia': armor(5), armadura: armor(9),
  bolha: paint(9, 9, [
    '...bbb...', '.bbwwwbb.', '.bwwtttb.', 'bwttttttb', 'bwttttttb',
    'bbtttttwb', '.bttttwb.', '.bbwwbbb.', '...bbb...',
  ], { b: '#64c5ff', t: '#2793fe66' }),
  'bolha-estourando': paint(9, 9, [
    '....w....', '.w.....b.', '..b......', '......w..', 'wb.....bw',
    '...b.....', '......b..', '.b.....w.', '....w....',
  ], { b: '#64c5ff' }),
  'xp-fundo': xp(false), 'xp-cheio': xp(true),
  botao: button(200, 20), 'botao-foco': button(200, 20, true), 'botao-desativado': button(200, 20, false, true),
  'slider-alca': button(8, 20), 'slider-alca-foco': button(8, 20, true),
  slot: paint(18, 18, (x, y) => bevel(18, 18, x, y, 'd', 'w', 'a')),
  painel: panel(16, 16),
  'seta-fabricacao': arrow(false), 'seta-progresso': arrow(true),
  'chama-vazia': fire(false), chama: fire(true),
  'livro-receitas': book(false), 'livro-receitas-foco': book(true),
  capacete: icon('..#######.. .#########. ########### ########### ########### ###.....### ##.......## ##.......##'),
  peitoral: icon('..##.....##.. .####...####. ############# ############# ####.###.#### ...#######... ...#######... ...#######... ...#######... ...#######...'),
  calca: icon('########## ########## ########## ########## ####..#### ####..#### ####..#### ####..#### ####..#### ####..#### ####..####'),
  bota: icon('..###..###.. ..###..###.. ..###..###.. ..###..###.. .####..####. #####..##### #####..#####'),
  escudo: icon('########### ########### ########### ########### ########### ########### ########### .#########. .#########. ..#######.. ...#####... ....###.... .....#.....'),
  'aba-criativo-cima-ativa': panel(26, 32, 'top', true), 'aba-criativo-cima-inativa': panel(26, 32, 'top'),
  'aba-criativo-baixo-ativa': panel(26, 32, 'bottom', true), 'aba-criativo-baixo-inativa': panel(26, 32, 'bottom'),
  rolagem: button(12, 15), 'rolagem-inativa': button(12, 15, false, true),
  'ping-0': ping(0), 'ping-1': ping(1), 'ping-2': ping(2), 'ping-3': ping(3), 'ping-4': ping(4), 'ping-5': ping(5),
  lixeira: icon('....####.... ############ ############ .#........#. .#.##..##.#. .#.##..##.#. .#.##..##.#. .#.##..##.#. .#.##..##.#. .#........#. .##########.'),
  cadeado: icon('...####... ..##..##.. .##....##. .##....##. ########## ########## ####..#### ####..#### ####..#### ########## ##########'),
  pular: touch('......#...... .....###..... ....#####.... ...#######... ..##.###.##.. .##..###..##. ##...###...## .....###..... .....###..... ............. ############# #############'),
  agachar: touch(crouch), 'agachar-ativo': icon(crouch, 22, true),
  correr: touch('##....##..... ###...###.... .###...###... ..###...###.. ...###...###. ....###...### ...###...###. ..###...###.. .###...###... ###...###.... ##....##.....'),
  'voar-subir': touch(`${up} ............. ${up}`),
  'voar-descer': touch(`${up} ............. ${up}`.split(' ').reverse().join(' ')),
  atacar: touch('.........#### ........##### .......###### ......######. .....######.. ....######... .#.######.... .#######..... ..#####...... ...####...... ..##..##..... ###.......... ##...........'),
  usar: touch('....##...... ...####..... ...####..... ...####..... ...####.##.. ...########. ##.######### ############ .########### ..########## ...########. ....#######.'),
  inventario: touch('###..###..### ###..###..### ###..###..###'),
  pausa: touch(Array(12).fill('####..####').join(' ')),
  chat: touch('############## ############## ##..........## ##.########.## ##..........## ##.######...## ##..........## ############## ######........ ####.......... ##............'),
  montar: touch('.........#..# ........##### .......###### .......##..## .......##.... #.....###.... ############. ############. #.##########. ..##.....##.. ..##.....##.. ..##.....##..'),
  registrar: touch('....#####.... ...#######... ############# ##.........## ##...###...## ##..##.##..## ##..#...#..## ##..##.##..## ##...###...## ##.........## #############'),
  perspectiva: touch('....####.... ############ ############ ####....#### ###..##..### ###.####.### ###..##..### ####....#### ############ ############'),
  'seta-frente': direction(0), 'seta-tras': direction(2), 'seta-esq': direction(3), 'seta-dir': direction(1),
  'fundo-menu': paint(16, 16, [
    'abbbaaaacccaaaba', 'aabbaabbcccaabbb', 'aaaaaabbcaaaabba', 'ccaaaaaaaabbbaaa',
    'cccaabbaabbbbaac', 'acaaabbaaabaaaac', 'aaaaaaaaccaaabba', 'aabbbaaacccaabba',
    'aabbaabbbccaacaa', 'caaaabbbbaaaccaa', 'ccaaaaabaaaacccc', 'aaaccaaabbaaaacc',
    'baacccaaabbaaabb', 'baaaccbaaaaabbbb', 'aabbbaaaaccaaaba', 'aabbaaaccccaabaa',
  ], { a: '#242127', b: '#29262c', c: '#201d23' }),
  separador: paint(32, 2, (_, y) => y ? 's' : 'k'),
  logo: logo(false), 'logo-aurora': logo(true),
};

export type SpriteName = keyof typeof sprites;
export const spriteNames = Object.keys(sprites) as readonly SpriteName[];
const canvases = new Map<SpriteName, HTMLCanvasElement>();
const urls = new Map<SpriteName, string>();

/** Largura e altura em px de GUI. Não exige DOM nem instalação. */
export function spriteSize(name: SpriteName): [number, number] {
  const { w, h } = sprites[name];
  return [w, h];
}

/** Canvas compartilhado em escala 1:1; use como origem, sem alterar. */
export function spriteCanvas(name: SpriteName): HTMLCanvasElement {
  const cached = canvases.get(name);
  if (cached) return cached;
  const { w, h, rows, colors } = sprites[name];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (rows.length !== h || rows.some(row => row.length !== w)) throw Error(`Dimensões inválidas: ${name}`);
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    if (!colors[c]) throw Error(`Cor ausente em ${name}: ${c}`);
    ctx.fillStyle = colors[c];
    ctx.fillRect(x, y, 1, 1);
  }));
  canvases.set(name, canvas);
  return canvas;
}

export function spriteUrl(name: SpriteName): string {
  let url = urls.get(name);
  if (!url) {
    url = spriteCanvas(name).toDataURL();
    urls.set(name, url);
  }
  return url;
}

/** Com o DOM disponível, instala --spr-<nome> no elemento raiz. Idempotente. */
export function installSprites(): void {
  for (const name of spriteNames) {
    document.documentElement.style.setProperty(`--spr-${name}`, `url("${spriteUrl(name)}")`);
  }
}
