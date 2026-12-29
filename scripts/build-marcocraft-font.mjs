import { mkdirSync, writeFileSync } from 'node:fs';
import { createFont } from 'fonteditor-core';
import { glyphs } from './marcocraft.mjs';

const px = 128;
function glyph(char, lines) {
  const rows = lines.map(line => line.replace('/', ''));
  const width = rows.at(-1).length; // só o til passa dela, sobre o espaço até a próxima letra
  const top = rows.length - Number(lines.at(-1).startsWith('/'));
  const contours = [];
  for (const [i, row] of rows.entries()) {
    if (row.length < width || row.length > width + 1 || /[^.#]/.test(row)) throw Error(`Linha inválida em ${char}: ${row}`);
    // Um retângulo horário por sequência contínua da linha.
    for (const run of row.matchAll(/#+/g)) {
      const left = run.index, right = left + run[0].length, y = top - i;
      contours.push([[left, y], [right, y], [right, y - 1], [left, y - 1]]
        .map(([x, y]) => ({ x: x * px, y: y * px, onCurve: true })));
    }
  }
  const code = char?.codePointAt(0);
  const points = contours.flat();
  return {
    name: code ? `u${code.toString(16).padStart(4, '0')}` : '.notdef',
    unicode: code ? [code] : [], contours, advanceWidth: (width + 1) * px, leftSideBearing: 0,
    xMin: 0, xMax: Math.max(0, ...points.map(p => p.x)),
    yMin: Math.min(0, ...points.map(p => p.y)), yMax: Math.max(0, ...points.map(p => p.y)),
  };
}

const font = createFont();
const data = font.get();
data.name = {
  fontFamily: 'Marcocraft', fontSubFamily: 'Regular', fullName: 'Marcocraft Regular',
  uniqueSubFamily: 'Marcocraft Regular 1.0', postScriptName: 'Marcocraft-Regular', version: 'Version 1.0',
};
const date = Date.UTC(2026, 0, 1);
Object.assign(data.head, { unitsPerEm: 8 * px, created: date, modified: date });
Object.assign(data.hhea, { ascent: 7 * px, descent: -px, lineGap: 0 });
Object.assign(data['OS/2'], {
  sTypoAscender: 7 * px, sTypoDescender: -px, sTypoLineGap: 0,
  usWinAscent: 11 * px, usWinDescent: px, sxHeight: 5 * px, sCapHeight: 7 * px,
});
data.glyf = [glyph(null, ['####', '#..#', '#..#', '#..#', '#..#', '####']),
  ...Array.from(glyphs, ([char, lines]) => glyph(char, lines))];
font.set(data);
const dir = new URL('../packages/client/src/ui/fonts/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('marcocraft.ttf', dir), font.write({ type: 'ttf' }));
