// Ícones 16×16 dos itens planos, em texto. Cada linha é uma fileira de pixels e cada letra, um tom.
// O contorno não é escrito: `drawing` o acrescenta em volta da silhueta, e por isso o miolo tem até 14×14 (só `#` pode passar disso).

/** Tons do mais claro ao mais escuro, pelas letras `abcd`, e outras cores por letra. `#` é a do contorno. */
type Ink = Readonly<Record<string, string>>;
/** Cor de cada pixel, fileira a fileira; `null` é transparente. */
export type Drawing = readonly (readonly (string | null)[])[];

const SIZE = 16;
const ramp = (outline: string, a: string, b: string, c: string, d = c): Ink => ({ '#': outline, a, b, c, d });

/** Põe o miolo no centro e o contorno nos vizinhos vazios de cada pixel. */
export function drawing(ink: Ink, art: string): Drawing {
  const rows = art.trim().split(/\s+/);
  const left = Math.floor((SIZE - rows[0].length) / 2), top = Math.floor((SIZE - rows.length) / 2);
  const outline = ink['#'];
  const at = (x: number, y: number) => ink[rows[y - top]?.[x - left]] ?? null;
  const filled = (x: number, y: number) => ![null, outline].includes(at(x, y));
  return Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x) =>
    at(x, y) ?? (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1) ? outline : null)));
}

const STEEL = ramp('#262c3a', '#f4f7f8', '#c5ced6', '#8f9bab', '#667184');
const CRYSTAL = ramp('#123f52', '#dcfffb', '#6fe9ec', '#2fb3c9', '#1f7f9e');
const LEATHER = ramp('#33190f', '#d08e58', '#a4643a', '#7a4527', '#5c311c');
const WOOD: Ink = { h: '#95602f', k: '#5f391c' };

// ---- ferramentas ---------------------------------------------------------------

const PICKAXE = `
...aaaaaa.....
..abbbbbbba...
...cccbbbbbh..
......ccbbhk..
........hkbba.
.......hkcbba.
......hk..cbba
.....hk...cbba
....hk.....cba
...hk......cba
..hk.......cba
.hk.........b.
hk............
k.............`;
const AXE = `
.....aab....hk
...aabbc...hk.
..abbbbc..hk..
.abbbbbbbhk...
.abbbbbbhkcc..
abbbbbchkbcc..
abbccchk.cc...
bcc..hk.......
....hk........
...hk.........
..hk..........
.hk...........
hk............`;
const SHOVEL = `
..........aa..
.........abbb.
........abbbbb
.......abbcbbc
......abbcbbc.
......bbcbbc..
.......hkbc...
......hk.c....
.....hk.......
....hk........
...hk.........
.hhk..........
.khk..........
..kk..........`;
const HOE = `
..aaaaaaa.....
.abbbbbbbbhk..
.abccccccbkb..
.abc....hk.cc.
.bbc...hk.....
..c...hk......
.....hk.......
....hk........
...hk.........
..hk..........
.hk...........
hk............
k.............`;
const SWORD = `
...........aab
..........aabc
.........aabc.
........aabc..
.......aabc...
......aabc....
.g...aabc.....
.gg.aabc......
..ggabc.......
...ggc........
..hkgg........
.hk..gg.......
hk....g.......
k.............`;

const MATERIALS: Ink[] = [
  { ...ramp('#38200f', '#e0b478', '#bd8a50', '#8d5f34'), ...WOOD, g: '#8d5f34' },
  { ...ramp('#25272f', '#c9ccd0', '#969ba3', '#686e7a'), ...WOOD, g: '#686e7a' },
  { ...ramp('#2a2f3d', '#ffffff', '#d5dce2', '#97a3b3'), ...WOOD, g: '#97a3b3' },
  { ...CRYSTAL, ...WOOD, g: '#2fb3c9' },
];
/** Na ordem de `TOOL_TILES`: cada ferramenta em madeira, pedra, ferro e cristalita. */
export const TOOL_ART: readonly Drawing[] = [PICKAXE, AXE, SHOVEL, HOE, SWORD]
  .flatMap(shape => MATERIALS.map(ink => drawing(ink, shape)));

// ---- armaduras -----------------------------------------------------------------

const HELMET = `
....aaaaaa....
..aaabbbbbbc..
.aabbbbbbbbbc.
.abbbbbbbbbbc.
aabbbbbbbbbbcc
abbbbbbbbbbbbc
accccccccccccd
abbc######bbcd
abbc......bbcd
abbc......bbcd
abcc......bccd
.cc........dd.`;
const CHESTPLATE = `
.aab......bbc.
aabbb....bbbcc
aabbbaaaabbbcc
abbbbbbbbbbbcc
abbcbbbbbbcbbc
bbc#abbbbc#bcc
.cc#abbbbc#cc.
...aabbbbcc...
...abccccbc...
...abbbbbbc...
...abbbbbbc...
...abbbbbcc...
...ccccccdd...`;
const LEGGINGS = `
.aaaaaaaaaaab.
.cccccggccccd.
.abbbbbbbbbbc.
.abbbbbbbbbbc.
.abbbbccbbbbc.
.abbbc##abbbc.
.abbbc..abbbc.
.abbbc..abbbc.
.accbc..accbc.
.abbbc..abbbc.
.abbbc..abbbc.
.abbcc..abbcc.
.ccccd..ccccd.`;
const BOOTS = `
..aaab..aaab..
..cccd..cccd..
..abbc..abbc..
..abbc..abbc..
..abbc..abbc..
.aabbc..abbcc.
aabbbc..abbbcc
abbbbc..abbbbc
abbbbc..abbbbc
dddddd..dddddd`;
/** Capacete, peitoral, calças e botas; cada peça em couro, ferro e cristalita. */
const ARMOR = [HELMET, CHESTPLATE, LEGGINGS, BOOTS].flatMap((shape, piece) =>
  [{ ...LEATHER, g: '#e6c15c' }, { ...STEEL, g: '#f4f7f8' }, { ...CRYSTAL, g: '#dcfffb' }]
    .map((ink, material): [number, Drawing] => [200 + piece * 4 + material, drawing(ink, shape)]));

// ---- formas repetidas ----------------------------------------------------------

const INGOT = `
......aaaaaaa.
....aaabbbbbbc
..aaabbbbbbbcc
aaabbbbbbbbccd
abbbbbbbbbcccd
bccccccccccdd.
bccccccccccd..
ccccccccccd...`;
const GEM = `
....aaaaaa....
..aabbabbbcc..
.aabbaabbbbcc.
aabbbabbbbbbcc
bccccccccccccd
.bbcabbbbccdd.
..bbcabbbcdd..
...bbcabbcd...
....bcabcd....
.....bacd.....
......cd......`;
/** Frasco de tinta com rolha. */
const VIAL = `
.....kkkk.....
.....hkkk.....
....wwwwwx....
.....wwwx.....
.....wwwx.....
....wwwwwx....
...waaaaabx...
..waabbbbbcx..
..wabbbbbbcx..
..wabbbbbbcx..
..wabbbbbccx..
..xbbbbbcccx..
...xccccccx...`;
const FEATHER = `
..........aa..
........aabbb.
......aabbabc.
.....abbbabbc.
....abbbabbbc.
...abbbabbbc..
...abbabbbc...
..abbabbcc....
..ababcbc.....
..bacbbc......
..acccc.......
.a............
a.............`;
const POWDER = `
......aa......
.....aabb.....
....aabbbb....
...aabbabbc...
..aabbbbbbbc..
.aabbabbbbcbc.
aabbbbbbcbbbcc
abbcbbbbbbbccd
.cccccccccddd.`;
const BUCKET = `
.....######.....
...##......##...
..#..........#..
..#..........#..
..##aaaaaaaa##..
..aawwwwwwwwbb..
.#awwvvvwwwwwb#.
.#abwwwwwwwwbc#.
..aaabbbbbbccc..
..aabbbbbbbccd..
..aabbbbbbbccd..
...aabbbbbccd...
...aabbbbbccd...
...aabbbbbccd...
....cccccddd....`;
const STEAK = `
....ffffff....
..fffaaaaaff..
.ffaabbbbbbaf.
ffaabbbbbbbbaf
faabbooobbbbbf
fabbbo#obbabbf
fabbbooobabbbf
.fbbabbbbbbbcf
.ffbbabbbbbcff
..ffbbbbbccff.
...ffffcccff..
.....ffffff...`;
const FISH = `
.....ccc......
....aabbc...ca
..aabbbbbc.cab
.aabbbbbbbcab.
aawbbbbcbbbbb.
a#wbbcbbbcbbc.
abbbbbbbbbccb.
.effeeeeec.cab
..eeeeeec...ca
....ccc.......`;

// ---- esferas -------------------------------------------------------------------

const CAPSULE = `
.....tttt.....
...thhttttu...
..thhhttttuu..
.thhttttttuuu.
.thttttttttuu.
ttttt####uuuuu
#####yyyy#####
bbbb#yyyy#bbbd
bbbbb####bbbdd
.bbbbbbbbbbdd.
.bbbbbbbbbddd.
..bbbbbbbddd..
...bbbbdddd...
.....dddd.....`;
/** Esfera vazia e com criatura: fecho de cristal e anel de cobre. Iguais nos dois Temas. */
const CAPSULES: [number, Drawing][] = [
  [216, drawing({ '#': '#242635', b: '#86502f', d: '#643a26', t: '#46c6bf', u: '#2f979d', h: '#cafff0', y: '#f4d878' }, CAPSULE)],
  [217, drawing({ '#': '#242635', b: '#754081', d: '#562f66', t: '#f59a4e', u: '#cf733f', h: '#ffedb6', y: '#faf9ff' }, CAPSULE)],
  // Esfera Mestra: ardósia e folha de ouro sobre verde-musgo.
  [218, drawing({ '#': '#1d2a2b', b: '#d9a93c', d: '#a87a24', t: '#3f7f5a', u: '#2b5c42', h: '#bfe6b4', y: '#f6f0d2' }, CAPSULE)],
  [219, drawing({ '#': '#1d2a2b', b: '#d9a93c', d: '#a87a24', t: '#2f4f78', u: '#203757', h: '#a9d4ee', y: '#ffd977' }, CAPSULE)],
];

// ---- um por tile ---------------------------------------------------------------

export const ITEM_ART: ReadonlyMap<number, Drawing> = new Map<number, Drawing>([
  ...ARMOR,
  ...CAPSULES,
  // Carvão
  [130, drawing(ramp('#0d0e13', '#7c8292', '#4a4e5b', '#30333d', '#1f212a'), `
.....aaab.....
...aabbbbcc...
..aabbbcbbcc..
.aabbbccabbcd.
.abbbccabbbcd.
aabbccabbbccdd
abbbcabbbbccdd
bbbccbbbbcccdd
cbccccbbccabdd
.cccdccccabcd.
.ddcccddccccd.
...ddddddddd..`)],
  // Cobre Bruto: pedra bruta com veios
  [131, drawing({ ...ramp('#3a1c14', '#ffc89a', '#e08a54', '#b05c35', '#7b3c26'), g: '#5fae93' }, `
....aaab......
..aaabbbbaa...
.aabbbcaabbb..
.abbbccabbbbc.
aabbccabbbggcc
abbcccbbbggbcd
bbccabbbbbbccd
bccaabbbbbccdd
.ccabbggbccdd.
.dccbbbbccdd..
..ddcccccdd...
....ddddd.....`)],
  // Cristalita
  [132, drawing(CRYSTAL, GEM)],
  // Pó de Lume
  [133, drawing(ramp('#5b2c12', '#fffbc4', '#ffd84a', '#f39a27', '#c4601f'), POWDER)],
  [134, drawing(STEEL, INGOT)],
  [135, drawing(ramp('#4f2f0c', '#fff6b0', '#fbd042', '#d6962a', '#a0651d'), INGOT)],
  [136, drawing(ramp('#44200f', '#ffc79c', '#e58750', '#b45a33', '#813c24'), INGOT)],
  // Graveto
  [137, drawing(ramp('#331b0d', '#c08a52', '#97643a', '#6d4325'), `
...........ab.
..........abc.
.........abc..
........abc...
.ab....abc....
..bb..abc.....
...bcabc......
....abc.......
...abc........
..abc.........
.abc..........
abc...........
bc............`)],
  // Osso
  [138, drawing(ramp('#4b4335', '#fffdf0', '#ebe3c9', '#c3b693'), `
.........aa...
........abba..
........abbbaa
........abbbbb
.......abbbbbc
......abbc.cc.
.....abbc.....
....abbc......
.aaabbc.......
abbbbc........
abbbbc........
.cbbbc........
..abbc........
...cc.........`)],
  // Pluma
  [139, drawing(ramp('#474a58', '#ffffff', '#e2e5ea', '#b0b7c4'), FEATHER)],
  // Sementes
  [140, drawing(ramp('#2f3a14', '#dbe88a', '#a5bd4a', '#6e8a30'), `
..aa..........
.abbc.....aa..
.abbbc...abbc.
.cbbbc..abbbc.
..cbc...abbc..
....aa..ccc...
...abbc.......
...abbbc..aa..
...cbbbc.abbc.
....ccc.abbbc.
.aa.....abbbc.
abbc.....ccc..
abbbc.........
.ccc..........`)],
  // Cana-doce
  [141, drawing({ ...ramp('#1f3d17', '#c2ec83', '#86c651', '#4f9238', '#35702c') }, `
...ab.....ab..
...bc..aa.bc..
.aabc.abb.bc..
abbdd..cc.dd..
.ccab..ab.ab..
...bc..bc.bc..
...bc..bc.bcaa
...dd..bc.ddbb
...ab..dd.abc.
...bc..ab.bc..
...bc..bc.bc..
...dd..bc.dd..
...ab..bc.ab..
...bc..bc.bc..`)],
  // Trigo: feixe amarrado
  [142, drawing({ ...ramp('#54330d', '#fff0a0', '#ecc24a', '#bd862b', '#8f5d1f'), r: '#a8432f' }, `
.ab...ab...ab.
abbc.abbc.abbc
abbc.abbc.abbc
abbc.abbc.abbc
.bbccabbcabbc.
.cbc.abbc.bcc.
..bbc.bc.abc..
...abcbcabc...
....abbbbc....
....rrrrrr....
....abbcbc....
...abcbcabc...
..abc.bc.abc..
..bc..bc..bc..`)],
  // Fibra de Vuvu: tufo de lã
  [144, drawing(ramp('#524b48', '#ffffff', '#efeae0', '#cfc6ba', '#a99e94'), `
....aaa.aa....
..aaabbabbaa..
.aabbcbbbcbba.
.abbbbcccbbbc.
aabcbbbabbbbcc
abbbccaabbcbbc
abcbbabbbbbcbc
bbbcbbbccbbbcd
.cbbbccbabbcc.
.bccabbbbccbd.
..dccbbccbdd..
....dddddd....`)],
  // Couro: pele esticada
  [145, drawing(LEATHER, `
aa..aaaaaa..ab
abbaabbbbbabbc
.bbbbbbbbbbbc.
..abbbbbbbbc..
..abbbbbcbbc..
.aabbbbbbbbbc.
.abbbbbbbbbbc.
.abbcbbbbbbbc.
..abbbbbbbbc..
..abbbbbbbcc..
.abbbbbbbbbcc.
abbccbbbbccbbc
bcc..cbbc..ccd
......cd......`)],
  // Fio de Tecenho: carretel
  [146, drawing({ ...ramp('#3b3b4c', '#ffffff', '#dfe2ee', '#a9afc6'), h: '#c18a50', k: '#85552f' }, `
..hhhhhhhhhk..
..khhhhhhhkk..
...aabbbbbc...
...cccccccc...
...aabbbbbc...
...aabbbbbc...
...cccccccc...
...aabbbbbc...
...aabbbbbc...
...ccccccccaa.
...aabbbbbc.ba
..hhhhhhhhhk.b
..khhhhhhhkkab
...........bb.`)],
  // Pó de Trovão
  [147, drawing(ramp('#1c1d28', '#b9bdd0', '#7b8096', '#545869', '#3a3d4b'), POWDER)],
  ...([
    [148, ramp('#2c1650', '#cfa4ff', '#8f50e6', '#5f2bb0')],
    [149, ramp('#5a3208', '#fff2a0', '#f6bd2c', '#cc821c')],
    [150, ramp('#2f3564', '#f2f4ff', '#b3baf4', '#7f86cf')],
  ] as [number, Ink][]).map(([tile, ink]): [number, Drawing] =>
    [tile, drawing({ ...ink, h: '#d9a467', k: '#9a6a3c', w: '#eefaff', x: '#a7bccb' }, VIAL)]),
  // Escama de Lambari
  [151, drawing(ramp('#2a3f55', '#f4ffff', '#b9dfe8', '#7fb1c8', '#568aa8'), `
.aaaa...aaaa.
aabbbb#aabbbb
abaabb#abaabb
abbbbc#abbbbc
abbbbc#abbbbc
abbbcc#abbbcc
.bbcc###bbcc.
..cc#aa##cc..
...aabbbb....
...abaabb....
...abbbbc....
...abbbbc....
...abbbcc....
....bccc.....`)],
  // Pena de Pirrê
  [152, drawing(ramp('#17375c', '#c8f1ff', '#63b4ea', '#3179bd'), FEATHER)],
  // Papel
  [153, drawing({ ...ramp('#5b5140', '#ffffff', '#f3ecd8', '#d3c8a8'), i: '#8f8a86' }, `
..aaaaaaaa....
..abbbbbbca...
..abbbbbbcba..
..abiiiibccc..
..abbbbbbbbc..
..abiiiiiibc..
..abbbbbbbbc..
..abiiiiiibc..
..abbbbbbbbc..
..abiiiiiibc..
..abbbbbbbbc..
..abiiibbbbc..
..abbbbbbbbc..
..cccccccccc..`)],
  // Livro
  [154, drawing({ ...ramp('#33101a', '#e8705f', '#b83c40', '#842634'), p: '#fbf4dc', q: '#cdbf98', g: '#f3cc5c' }, `
...aaaaaaaaab.
..aabbbbbbbbc.
.cabbbbbbbbbc.
.cabbggggbbbc.
.cabbgbbgbbbc.
.cabbggggbbbc.
.cabbbbbbbbbc.
.cabbbbbbbbbc.
.cabbbbbbbbbc.
.cabbbbbbbbbc.
.cccccccccccc.
.cppppppppppc.
.cqqqqqqqqqq..
..ccccccccccc.`)],
  // Gelo Eterno: aglomerado de cristais
  [155, drawing(ramp('#234f83', '#ffffff', '#c3ecff', '#7fc3f0', '#4f93d2'), `
......a.......
.....abc......
.....abc...a..
..a..abcc.abc.
.abc.abcc.abcd
.abccabcc.abcd
.abccabccabbcd
..abcabccabcd.
..abcabccabcd.
...bcabcabcd..
...bbabcbccd..
....cabccdd...
.....cccd.....`)],
  // Isqueiro: tampa aberta e chama
  [156, drawing({ ...STEEL, y: '#fff3a0', o: '#ffae35', r: '#e8582a' }, `
.........o....
........oo....
........oyo...
.......royyo..
.aab...royyo..
.abbc..rooor..
.abbc...cc....
.abbc.aabbcc..
.abbcdaccccd..
..cccaabbbcc..
.....abbbbcd..
.....abbbbcd..
.....abbbbcd..
.....cccccdd..`)],
  // Carne crua e assada
  [160, drawing({ ...ramp('#4d121d', '#f58a82', '#d84a50', '#a72d3d'), f: '#ffdccb', o: '#fff6e4' }, STEAK)],
  [161, drawing({ ...ramp('#2e160c', '#c07a45', '#8c4d29', '#5f301a'), f: '#d79a58', o: '#f4e2c0' }, STEAK)],
  // Pão
  [162, drawing(ramp('#472409', '#ffdc93', '#dd9f4c', '#b06f2e', '#83491d'), `
.........aaa..
.......aabbbb.
.....aabbabbbc
....abbbacbbbc
...abbabbcbbbc
..abbbacbbbbcd
.aabbbbcbbbccd
.abbabbbbbccd.
abbbacbbbccd..
abbbbcbbccd...
abbbbbbccd....
.bbbbccdd.....
..cccddd......`)],
  // Maçã-aurora
  [163, drawing({ ...ramp('#5d2a10', '#fff7b5', '#ffce3d', '#f08c32', '#cc5a33'), s: '#7a4a26', l: '#8fd45a', m: '#4c9440' }, `
.......s.ll...
......s.lllm..
......slmmm...
..aaabsbbbb...
.aabbbbbbbbcc.
aaabbbbbbbbbcc
aabbbbbbbbbbcd
abbbbbbbbbbccd
abbbbbbbbbbccd
bbbbbbbbbbcccd
.bbbbbbbbcccd.
.cbbbbbbcccdd.
..cccccccddd..
...ddd.ddd....`)],
  // Fruta-do-vale: cacho de duas bagas
  [164, drawing({ ...ramp('#3f0f38', '#ffb8dd', '#dd5c9f', '#a83480', '#7a2166'), s: '#6c8a35', l: '#a5da62', m: '#538f3c' }, `
.......lll....
.....sllmmm...
....ssm..s....
....s.....s...
...s......s...
.aaab....aab..
aabbbc..aabbc.
aabbbbcaabbbbc
abbbbccabbbbcc
abbbbcdabbbbcd
bbbbccdbbbbccd
.bcccd.bcccdd.
..ddd...ddd...`)],
  // Ovo de Pinpim
  [165, drawing({ ...ramp('#5d4630', '#ffffff', '#fbeecf', '#e0c79a', '#bd9b6c'), s: '#d99a55' }, `
.....aaa......
....aabbb.....
...aabbbbb....
...abbbbsbc...
..aabbbbbbbc..
..absbbbbbbc..
.aabbbbbbbbcc.
.abbbbbsbbbcc.
.abbbbbbbbscd.
.abbsbbbbbccd.
.bbbbbbbbbccd.
..bbbbsbbccd..
..cbbbbbccdd..
....cccddd....`)],
  // Leite de Buvana: jarra
  [166, drawing({ ...ramp('#38445e', '#ffffff', '#f3f4ee', '#d5dae0', '#a9b4c4'), w: '#bfe0ee', x: '#7fa9c4' }, `
.wwwwwwwx.....
wwbbbbbbxx....
.waaaaabx.....
..waabbx.xxx..
..waabbxxx.xx.
.waabbbcx...x.
waabbbbbcx..x.
waabbbbbcx..x.
waabbbbbcx.xx.
waabbbbbcxxx..
waabbbbccx....
waabbbbccx....
wbbbbbcccx....
.xxxxxxxx.....`)],
  // Lambari cru e assado
  [167, drawing({ ...ramp('#472016', '#ffc38a', '#f08a45', '#bf5630'), e: '#ffeacb', f: '#fff7e6', w: '#fff7e6' }, FISH)],
  [168, drawing({ ...ramp('#2e180b', '#e5b36c', '#b67a3c', '#6d3f1e'), e: '#d49a55', f: '#edc588', w: '#f4e2c0' }, FISH)],
  // Tesoura
  [196, drawing({ ...STEEL, r: '#d8574a', s: '#97303a' }, `
.a..........a.
.ab........ab.
.abc......abc.
..abc....abc..
..abc....abc..
...abc..abc...
....abcabc....
.....abbc.....
.....acbc.....
..rrrrccrrrr..
.rr.rs..rr.rs.
.r...s..r...s.
.rs.ss..rs.ss.
..sss....sss..`)],
  // Bússola
  [220, drawing({ ...ramp('#3d2412', '#ffe9a0', '#e0ab46', '#a8712b'), w: '#f7f5e8', x: '#cfd3d2', r: '#e0413a', n: '#4b5f86' }, `
....aaaaaa....
..aaabbbbbbb..
.aabwwwwwwbbb.
.abwwwwwwrwbb.
abwwwwwwrrwwbc
abwwwwwrrwwwbc
abwwwwrrwwwxbc
abwwwnnwwwwxbc
abwwnnwwwwxxbc
abwwnwwwwxxxbc
.bbnwwwwxxxbc.
.bbbwxxxxxbcc.
..bbbbbbbccc..
....cccccc....`)],
  // Mapa
  [221, drawing({ ...ramp('#4e3517', '#fff3c8', '#ecd59a', '#c4a263'), g: '#7fae5a', v: '#578a49', w: '#6bb3d6', r: '#d5402f' }, `
aaaaaaaaaaaaaa
abbbbbbbbbbbbc
.bwwwwwggggbb.
.awwwwgggvgbc.
.awwwggvggrbc.
.awwwgggrgrbc.
.awwggvggrwbc.
.awgggggrwrbc.
.awggvgwwwwbc.
.awwggwwwwwbc.
.awwwwwwwwwbc.
.bbbbbbbbbbbc.
abbbbbbbbbbbbc
cccccccccccccc`)],
  // Baldes
  [222, drawing({ ...STEEL, w: '#4c5567', v: '#363d4d' }, BUCKET)],
  [223, drawing({ ...STEEL, w: '#3f83e8', v: '#9fd4ff' }, BUCKET)],
  [224, drawing({ ...STEEL, w: '#f0691f', v: '#ffdc58' }, BUCKET)],
  // Laço
  [225, drawing(ramp('#38200f', '#f0cd8c', '#c79655', '#8f6233'), `
....aabbbb....
..aabbccbbbb..
.aabc....cbbb.
.abc......cbb.
aab........bbc
abb........bbc
abb.......bbc.
.abb.....bbbc.
.cabbbaabbbc..
...ccbbbbc....
.....abbab....
.....cbc.abb..
..........cbb.
...........cb.`)],
]);

// ---- ferramentas especiais, iguais nos dois Temas -------------------------------

const GEAR_WOOD = { w: '#a56b48', k: '#6b412f' };
const NIGHT = '#273044', amber = '#fbd780', mint = '#c9fff1';

export const GEAR_ART: ReadonlyMap<number, Drawing> = new Map([
  // Picareta de Veio
  [1100, drawing({ '#': NIGHT, ...GEAR_WOOD, a: '#ce8a5a', c: '#3a928a', d: '#286b6e', h: mint }, `
...ahhhhc.....
.aahcccccca...
...dddccccaw..
......ddcaaw..
........aachc.
.......wkdcchc
......wk..dchc
.....wa...dcch
....wk.....dch
...wk......dca
..wa.......daa
.wk.........a.
wk............
k.............`)],
  // Machado de Cunha
  [1101, drawing({ '#': NIGHT, ...GEAR_WOOD, a: '#cf8a60', c: '#8e9dae', d: '#66758a', h: '#eef0e2' }, `
....hhhc...wk.
..hhcccca.wk..
.hccccccawkc..
hhccccdawkaa..
hcccccawkac...
hccccdwkad....
.hccdwk.......
..hdwa........
...wk.........
..wk..........
.wa...........
wk............
k.............`)],
  // Pá de Fenda
  [1102, drawing({ '#': NIGHT, ...GEAR_WOOD, a: '#ce8a5a', c: '#758b9d', d: '#566a7e', h: '#e5eee6' }, `
..........hh..
.........hhhc.
........hhc#cc
.......hhc#ccc
......hhc#ccd.
......hccccd..
.......acdd...
......aaa.....
.....wk.......
....wk........
...wa.........
.wwk..........
.kwk..........
..kk..........`)],
  // Lâmina de Maré
  [1103, drawing({ '#': NIGHT, w: '#27545e', a: amber, b: '#d39a55', c: '#64a6bd', d: '#417f9b', h: mint }, `
...........hhc
..........hhcd
.........hhcd.
........hhcd..
.......hhcd...
.aa...hhcd....
.baa.hhcd.....
..aahhcd......
...aacd.......
...waaa.......
..wwbaaa......
.ww..bab......
aaw...........
ab............`)],
  // Malho de Brasa
  [1104, drawing({ '#': NIGHT, ...GEAR_WOOD, a: '#e36e4b', c: '#6b4a59', d: '#4c3547', h: amber }, `
.......cccc...
.....cchaacc..
....chaccahhc.
....cacchhacac
...ccaahhhaacc
...ccaahhhaacd
....caccahhacd
....cchaccacd.
.....ccaacdd..
....wkdddd....
...wa.........
..wk..........
.wk...........
wk............`)],
  // Propulsor de Centelhas
  [1105, drawing({ '#': NIGHT, w: '#96566a', k: '#5f3547', a: '#d88f61', b: '#a9643f', c: '#25858a', h: amber, y: '#fff3c4' }, `
.....ccccc....
....chhhhhc...
...cchyyhhccaa
..acchyhhccaaa
.aaacchhcccaab
aaaccccchccab.
aaaccchhccaab.
.aabcccccaab..
..bbwwkbbab...
....waak......
...wwkkk......
..waak........
.wwwk.........
.kkkk.........`)],
  // Cápsula de Centelha
  [1106, drawing({ '#': NIGHT, a: '#d88f61', b: '#a9643f', c: '#4ea5a1', d: '#357a80', h: amber }, `
.........hhc..
........hhccc.
.......hhhcccd
......hhhcccdd
.....ahhcccdd.
....aaahccdd..
...aahaabdd...
..aahhaabb....
.aahhcaab.....
.ahhcccbb.....
.hhcccdd......
.hcccdd.......
..ccdd........`)],
]);

// ---- Tema Aurora ---------------------------------------------------------------

/** Achados e instrumentos da expedição: no Tema Aurora, tomam o lugar dos de `ITEM_ART`. */
export const AURORA_ITEM_ART: ReadonlyMap<number, Drawing> = new Map([
  // Cristalita
  [132, drawing(ramp('#284c67', '#d1ffe1', '#71d8c2', '#468da5'), `
......a.......
.....aab......
.....aabb.....
....aabbbc....
....aabbbc....
...aaabbbcc...
...aabbbbcc...
...aabbbbcc...
.b.abbbbccc.b.
ab.abbbbcc.abc
abbcbbbbcc.abc
.abccbbcc.abc.
..bcc.ccc.bc..
......cc......`)],
  // Pó de Lume
  [133, drawing(ramp('#7a5369', '#ffe8a0', '#e9a26c', '#c07a66'), `
..........a...
..a......aaa..
.aaa......a...
..a...b.......
.....bab......
.....bab..b...
...bbaabbbab..
..bbaaabbaab..
.bbaaaaabaabb.
.baaaaaaaaabb.
bbaaabaaaabbbb
bbbabbbaabbbbc
.cbbbbbbbbbcc.
...cccccccc...`)],
  // Pó de Trovão
  [147, drawing(ramp('#403759', '#fff0ff', '#d9b0ff', '#956aca'), `
.........a....
.........a....
.......aaaaa..
..a......a....
.aba.....a....
..a..b........
....bab...b...
..bbbabb.bab..
.bbaabbbbbabb.
bbaabbcbbaabbc
baabbccbaabbcc
bbbbccbbbbbccc
.cbbbbbbbcccc.
...ccccccc....`)],
  // Escama de Lambari
  [151, drawing(ramp('#315575', '#e1fff3', '#8dded0', '#57a3b9'), `
........bbbbb.
......bbaaabbb
....bbaaaabbbc
...baaaabbbbcc
..baaaabbbbbcc
..baaabbbbbbc.
.baaabbcbbbcc.
.baabbcbbbcc..
.babbcbbbccc..
bbbbcbbbcc....
bbbcbbccc.....
bbcccccc......
bccc..........
cc............`)],
  // Gelo Eterno
  [155, drawing(ramp('#385b86', '#effff8', '#a1eced', '#619dc4'), `
......a.......
.....aab......
....aaabb.....
....aabbc.....
.a..aabbc..a..
aab.aabbc.abb.
aabbaaabbcabbc
.abbaaabbcbbc.
.aabbaabbbbcc.
..abbaabbbcc..
...abbabbcc...
....bbabcc....
.....bbcc.....
......bc......`)],
  // Bússola
  [220, drawing({ '#': '#473653', c: '#b77963', g: '#f0c794', t: '#5daeb3', w: '#defff0' }, `
......gg......
...ggggggcc...
..gg######cc..
.gg#ttwwtt#cc.
.g#tttwwttt#c.
.g#ttwwwwtt#c.
gg#wwwggwww#cc
gg#wwwggwww#cc
.g#ttwwwwtt#c.
.g#tttwwttt#c.
.gg#ttwwtt#cc.
..gg######cc..
...gccccccc...
......cc......`)],
  // Mapa
  [221, drawing({ '#': '#634a62', c: '#be8f80', p: '#eed1a5', t: '#579b9b', y: '#ffd177' }, `
cc..........cc
cpccccccccccpc
cppppppppppppc
.cpppptttpppc.
.cppttttttppc.
.cpttttyytppc.
.cptttyyyytpc.
.cpttttyyttpc.
.cppttttttppc.
.cpppttttpppc.
.cppppttppppc.
cppppppppppppc
cpccccccccccpc
cc..........cc`)],
  // Laço
  [225, drawing({ '#': '#5a3f63', b: '#edb49d', c: '#ac768d', m: '#9ae5c6' }, `
.........bb...
........bb....
...bbbbbbc....
..bbccccbbc...
.bbc....cbbc..
.bc......cbc..
bbc......cbbc.
bbc......cbbc.
.bc......cbc..
.bbc....cbbc..
..bbccccbbc...
...cbbbbbmm...
......c..mmm..
..........mm..`)],
]);
