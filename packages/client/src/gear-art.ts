const outline = '#273044';
const wood = '#85543a';
const amber = '#fbd780';
const mint = '#c9fff1';

const icons: { tile: number; ink: Record<string, string>; rows: string[] }[] = [
  { tile: 1100, ink: { e: outline, w: wood, a: '#ce8a5a', c: '#3a928a', h: mint }, rows: [
    '.......eeee....', '.....eahhcce...', '....eaccccce...', '...eaccehce....', '..eacee.ehe....',
    '..eee..ewwe....', '......ewwe.....', '.....ewwe......', '....ewae.......', '...ewwe........',
    '..ewae.........', '.ewwe..........', '.eee...........',
  ] },
  { tile: 1101, ink: { e: outline, w: wood, a: '#cf8a60', c: '#8e9dae', h: '#eef0e2' }, rows: [
    '.......eeeee...', '......eahhhce..', '.....eawhcce...', '....eawhcce....', '...eawccce.....',
    '...eawceee.....', '....eewe.......', '.....ewwe......', '....ewwe.......', '...ewae........',
    '..ewwe.........', '.ewwe..........', '.eee...........',
  ] },
  { tile: 1102, ink: { e: outline, w: wood, a: '#ce8a5a', c: '#758b9d', h: '#e5eee6' }, rows: [
    '..........eee..', '.........ehhhe.', '........ehccce.', '.......ehcccce.', '......ehcceee..',
    '......ehce.....', '.......eee.....', '......ewwe.....', '.....ewwe......', '....ewae.......',
    '...ewwe........', '..ewae.........', '..eee..........',
  ] },
  { tile: 1103, ink: { e: outline, w: '#27545e', a: amber, c: '#64a6bd', h: mint }, rows: [
    '...........ee..', '..........ehce.', '.........ehcce.', '........ehcce..', '.......ehcce...',
    '......ehcce....', '.....ehcce.....', '....ehcce......', '...eaace.......', '..eawaaee......',
    '..ewwe.aaee....', '.eaae..eee.....', '.eee...........',
  ] },
  { tile: 1104, ink: { e: outline, w: wood, a: '#e36e4b', c: '#6b4a59', h: amber }, rows: [
    '......eeeee....', '.....eccchce...', '....eccahcace..', '...eccahacahce.', '...eecaccachce.',
    '....ecchaccee..', '.....eeeeeee...', '.....ewwe......', '....ewae.......', '...ewwe........',
    '..ewae.........', '.ewwe..........', '.eee...........',
  ] },
  { tile: 1105, ink: { e: outline, w: '#784555', a: '#d88f61', c: '#25858a', h: amber }, rows: [
    '......eeeee....', '.....echhhce...', '....ecchhhccee.', '...eaccahccaee.', '..eaaecacccae..',
    '..eaaeeccaaee..', '...eewweeee....', '....ewwae......', '....eweee......', '...eawwe.......',
    '..eawwe........', '..eeee.........',
  ] },
  { tile: 1106, ink: { e: outline, a: '#d88f61', c: '#4ea5a1', h: amber }, rows: [
    '...............', '.........eee...', '........ehhce..', '.......ehhcce..', '......eahcce...',
    '.....eahcce....', '....eahcce.....', '...eahcce......', '...eaace.......', '....eee........',
  ] },
];

/** Desenha ícones transparentes nos tiles de 16 px do atlas de 64 colunas. */
export function paintGear(ctx: CanvasRenderingContext2D): void {
  for (const { tile, ink, rows } of icons) {
    const x = (tile % 64) * 16;
    const y = Math.floor(tile / 64) * 16;
    const top = Math.floor((16 - rows.length) / 2);
    ctx.clearRect(x, y, 16, 16);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = ink[row[i]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x + i, y + top + j, 1, 1);
      }
    });
  }
}
