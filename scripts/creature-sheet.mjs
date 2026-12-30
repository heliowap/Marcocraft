// Folha de contato dos modelos do Tema Pokémon: node scripts/creature-sheet.mjs saida.png packages/client/src/pokemon/arquivo.ts [Nome ...]
// Cada criatura aparece de frente virada, de lado e por trás.
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { resolve } from 'node:path';
import { build } from 'esbuild';

const [out, file, ...only] = process.argv.slice(2);
const { outputFiles } = await build({ bundle: true, write: false, format: 'esm', stdin: { resolveDir: resolve('.'), loader: 'ts',
  contents: `export { assemble, rasterize } from './packages/client/src/creature-parts.ts'; export * from ${JSON.stringify(resolve(file))};` } });
const { assemble, rasterize, models } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
const names = Object.keys(models).filter(n => !only.length || only.includes(n));
const CELL = 190, VIEWS = [[.6, .25], [1.45, .12], [3.7, .3]], COLUMNS = Math.min(3, names.length);
const width = COLUMNS * CELL * VIEWS.length, height = Math.ceil(names.length / COLUMNS) * (CELL + 6);
const image = Buffer.alloc((width * 4 + 1) * height);
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  image.writeUInt32BE(y % (CELL + 6) >= CELL ? 0x222222ff : Math.floor(x / CELL / VIEWS.length) % 2 ? 0xa9c3d6ff : 0xc4d8c0ff, y * (width * 4 + 1) + 1 + x * 4);
}
names.forEach((name, i) => VIEWS.forEach(([turn, tilt], v) => {
  const pixels = rasterize(assemble(models[name]), CELL, turn, tilt);
  const left = (i % COLUMNS * VIEWS.length + v) * CELL, top = Math.floor(i / COLUMNS) * (CELL + 6);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    const p = (y * CELL + x) * 4;
    if (pixels[p + 3]) image.set(pixels.subarray(p, p + 4), (top + y) * (width * 4 + 1) + 1 + (left + x) * 4);
  }
}));
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), size = Buffer.alloc(4), sum = Buffer.alloc(4);
  size.writeUInt32BE(data.length); sum.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, sum]);
};
const header = Buffer.alloc(13);
header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header.set([8, 6, 0, 0, 0], 8);
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(image)), chunk('IEND', Buffer.alloc(0))]));
console.log(names.map((n, i) => `${Math.floor(i / COLUMNS) + 1}.${i % COLUMNS + 1} ${n}`).join(' | '));
