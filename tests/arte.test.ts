import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createFont } from 'fonteditor-core';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { sprites, spriteSize, type SpriteName } from '../packages/client/src/ui/sprites';

test('dimensões e paletas dos sprites', () => {
  for (const name of Object.keys(sprites) as SpriteName[]) {
    const [w, h] = spriteSize(name);
    const { rows, colors } = sprites[name];
    expect(rows, name).toHaveLength(h);
    for (const row of rows) expect(row, name).toHaveLength(w);
    for (const c of new Set(rows.join(''))) {
      if (c !== '.') expect(colors[c], `${name}: ${c}`).toMatch(/^#[\da-f]{6}([\da-f]{2})?$/i);
    }
  }
});

test('Blocaria cobre os textos do cliente e os nomes compartilhados', () => {
  const ttf = readFileSync('packages/client/src/ui/fonts/blocaria.ttf');
  const font = createFont(ttf, { type: 'ttf' }).get();
  const codes = new Set(font.glyf.flatMap(g => g.unicode));
  const chars = new Set('—–…•·×÷°ªº«»“”‘’←↑→↓♥★✓✗⚠');
  for (let i = 32; i < 256; i++) if (i < 127 || i >= 160) chars.add(String.fromCodePoint(i));
  function visit(node: ts.Node) {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      for (const c of node.text) if (c >= ' ') chars.add(c);
    }
    ts.forEachChild(node, visit);
  }
  for (const dir of ['packages/client/src', 'packages/shared/src']) {
    for (const file of readdirSync(dir, { recursive: true })) {
      if (file.endsWith('.ts')) visit(ts.createSourceFile(file, readFileSync(join(dir, file), 'utf8'), ts.ScriptTarget.Latest));
    }
  }
  expect([...chars].filter(c => !codes.has(c.codePointAt(0)!))).toEqual([]);
});
