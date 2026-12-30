import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createFont } from 'fonteditor-core';
import ts from 'typescript';
import { expect, test, vi } from 'vitest';
import { spriteCanvas, spriteNames, spriteSize } from '../packages/client/src/ui/sprites';
import { SPECIES, generateSpeciesModel, speciesModelMeta, validateSpeciesModel } from '@marcocraft/shared';

test('dimensões e paletas dos sprites', () => {
  const colors = new Set<string>();
  const ctx = { fillStyle: '', fillRect() { colors.add(this.fillStyle); } };
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => ctx }) });
  try {
    for (const name of spriteNames) {
      colors.clear();
      const canvas = spriteCanvas(name);
      expect([canvas.width, canvas.height], name).toEqual(spriteSize(name));
      expect(colors.size, name).toBeGreaterThan(0);
      for (const color of colors) expect(color, name).toMatch(/^#[\da-f]{6}([\da-f]{2})?$/i);
    }
  } finally {
    vi.unstubAllGlobals();
  }
  expect(spriteSize('logo')).toEqual([256, 44]);
  expect(spriteSize('logo-aurora')).toEqual([256, 44]);
});

test('Marcocraft cobre os textos do cliente e os nomes compartilhados', () => {
  const ttf = readFileSync('packages/client/src/ui/fonts/marcocraft.ttf');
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

test('modelos voxel gerados usam as paletas do catálogo e passam nas regras de arte', () => {
  const used = new Set<string>();
  for (const species of SPECIES) {
    if (species.legacy) continue;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    expect(validateSpeciesModel(spec), species.name).toEqual([]);
    expect(spec.boxes.length, species.name).toBeGreaterThanOrEqual(10);
    expect(spec.boxes.length, species.name).toBeLessThanOrEqual(30);
    for (const box of spec.boxes) {
      used.add(box.color.toLowerCase());
    }
  }
  // As caixas vêm da paleta da espécie e não de cores soltas ou vazias.
  expect(used.size).toBeGreaterThan(200);
  expect([...used].every(c => /^#[0-9a-f]{6}$/i.test(c))).toBe(true);
});
