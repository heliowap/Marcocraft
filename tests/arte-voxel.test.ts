// Testes da infraestrutura de arte voxel autoral (redesenho de F2a):
// DSL de composição, compilação determinística, codec dos chunks lazy,
// validação com exceções documentadas e a fronteira lazy da arte.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SPECIES_BY_NO, buildSpeciesArtBoxes, compileSpeciesArt, createArtHelpers,
  decodeSpeciesArtEntry, encodeSpeciesArtEntry, generateSpeciesModel, speciesArtFromBoxes,
  speciesArtFromEntry, speciesModelMeta, validateModelCollection, validateSpeciesModel,
  type ArtBox, type SpeciesArt,
} from '@marcocraft/shared';
import { ART_B05 } from '../packages/client/src/species/models/art-b05.js';
import { ART_B05 as ART_SOURCE_B05 } from '../data/art/b05';
import batchModule from '../packages/client/src/species/models/b05.js';
import { defineModelBatch } from '../packages/client/src/species/batch.js';

const META = { plan: 'blob' as const, width: 1, height: 1, palette: ['#808080', '#606060', '#c0c0c0', '#101010'] as const, seed: 1 };

const fixture: SpeciesArt = {
  build(h) {
    h.box(0, 0.3, 0, 0.6, 0.4, 0.5, '#aa0000', 'body', { name: 'corpo' });
    h.pair(0.2, 0.1, 0, 0.1, 0.2, 0.1, '#bb0000', 'limb', { name: 'pernas' });
    h.chain(...h.at('corpo.back'), 0, 0.05, 0.1, 3, [0.12, 0.1, 0.08], ['#cc0000', '#dd0000'], 'tail', { name: 'cauda' });
    h.steps(-0.3, 0.5, 0, -0.08, 0.06, 0, 4, [0.1, 0.08, 0.06], 0.04, 0.3, '#ee0000', 'wing', { name: 'asa' });
  },
};

describe('DSL de composição da arte voxel', () => {
  it('compila de forma determinística: mesma entrada, mesmas caixas', () => {
    const a = buildSpeciesArtBoxes(fixture);
    const b = buildSpeciesArtBoxes(fixture);
    expect(a).toEqual(b);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const compiledA = compileSpeciesArt(fixture, META);
    const compiledB = compileSpeciesArt(fixture, META);
    expect(compiledA).toEqual(compiledB);
  });

  it('box produz uma caixa absoluta; pair espelha em X', () => {
    const h = createArtHelpers();
    h.box(0.1, 0.2, 0.3, 0.4, 0.5, 0.6, '#a1b2c3', 'body');
    h.pair(0.25, 0.1, 0, 0.1, 0.2, 0.1, '#010203', 'limb');
    expect(h.boxes).toHaveLength(3);
    expect(h.boxes[0]).toMatchObject({ x: 0.1, y: 0.2, z: 0.3, w: 0.4, h: 0.5, d: 0.6, color: '#a1b2c3', part: 'body' });
    expect(h.boxes[1]!.x).toBeCloseTo(0.25, 9);
    expect(h.boxes[2]!.x).toBeCloseTo(-0.25, 9);
    expect(h.boxes[2]).toMatchObject({ y: 0.1, z: 0, w: 0.1, h: 0.2, d: 0.1, part: 'limb' });
    expect(() => createArtHelpers().pair(0, 0, 0, 0.1, 0.1, 0.1, '#010203', 'limb')).toThrow(/pair/);
  });

  it('chain articula n segmentos com tamanhos e cores por segmento', () => {
    const h = createArtHelpers();
    h.chain(0, 0, 0, 0, 0.1, 0.2, 3, [0.2, 0.15], ['#111111', '#222222', '#333333'], 'tail', { name: 'c' });
    expect(h.boxes).toHaveLength(3);
    expect(h.boxes[0]).toMatchObject({ x: 0, y: 0, z: 0, w: 0.2, h: 0.2, d: 0.2, color: '#111111' });
    expect(h.boxes[1]).toMatchObject({ x: 0, y: 0.1, z: 0.2, w: 0.15, color: '#222222' });
    // Lista mais curta: o último tamanho/cor repete.
    expect(h.boxes[2]).toMatchObject({ x: 0, y: 0.2, z: 0.4, w: 0.15, color: '#333333' });
    // Tamanho uniforme: número único vale para todos.
    const h2 = createArtHelpers();
    h2.chain(1, 1, 1, 0.5, 0, 0, 2, 0.3, '#444444', 'body');
    expect(h2.boxes[0]).toMatchObject({ w: 0.3, h: 0.3, d: 0.3 });
    expect(h2.boxes[1]).toMatchObject({ x: 1.5, y: 1, z: 1 });
    // Entrada [w,h,d] por segmento.
    const h3 = createArtHelpers();
    h3.chain(0, 0, 0, 0, 0.1, 0, 2, [[0.1, 0.2, 0.3]], '#444444', 'body');
    expect(h3.boxes[1]).toMatchObject({ w: 0.1, h: 0.2, d: 0.3 });
  });

  it('steps empilha degraus inclinados com dimensões variáveis', () => {
    const h = createArtHelpers();
    h.steps(0, 0, 0, 0.05, 0.1, 0, 3, [0.3, 0.2], 0.04, 0.25, '#555555', 'wing');
    expect(h.boxes).toHaveLength(3);
    expect(h.boxes[0]).toMatchObject({ x: 0, y: 0, z: 0, w: 0.3, h: 0.04, d: 0.25 });
    expect(h.boxes[1]).toMatchObject({ x: 0.05, y: 0.1, w: 0.2 });
    // Último valor da lista repete nos degraus seguintes.
    expect(h.boxes[2]).toMatchObject({ x: 0.1, y: 0.2, w: 0.2 });
  });

  it('âncoras resolvem faces, centros e pontos de cadeia', () => {
    const h = createArtHelpers();
    h.box(0, 0.5, 0, 0.4, 0.4, 0.4, '#666666', 'body', { name: 'corpo' });
    expect(h.at('corpo')).toEqual([0, 0.5, 0]);
    expect(h.at('corpo.top')).toEqual([0, 0.7, 0]);
    expect(h.at('corpo.base')).toEqual([0, 0.3, 0]);
    expect(h.at('corpo.front')).toEqual([0, 0.5, -0.2]);
    expect(h.at('corpo.back')).toEqual([0, 0.5, 0.2]);
    expect(h.at('corpo.left')).toEqual([-0.2, 0.5, 0]);
    expect(h.at('corpo.right')).toEqual([0.2, 0.5, 0]);
    // Deslocamento opcional a partir da âncora.
    const moved = h.at('corpo.top', 0.1, 0.05, -0.02);
    expect(moved[0]).toBeCloseTo(0.1, 9);
    expect(moved[1]).toBeCloseTo(0.75, 9);
    expect(moved[2]).toBeCloseTo(-0.02, 9);
    h.chain(...h.at('corpo.back'), 0, 0, 0.1, 2, 0.1, '#777777', 'tail', { name: 'cauda' });
    expect(h.at('cauda.base')).toEqual([0, 0.5, 0.2]);
    expect(h.at('cauda.tip')[2]).toBeCloseTo(0.3, 9);
    expect(h.at('cauda.1')[2]).toBeCloseTo(0.3, 9);
    // O fixture usa âncora real sem números mágicos: a cauda nasce de corpo.back.
    const boxes = buildSpeciesArtBoxes(fixture);
    expect(boxes[3]!.z).toBeCloseTo(0.25, 9);
    expect(() => createArtHelpers().at('inexistente')).toThrow(/âncora desconhecida/);
  });

  it('floating exige justificativa (note) já na composição', () => {
    const h = createArtHelpers();
    expect(() => h.box(0, 1, 0, 0.1, 0.1, 0.1, '#888888', 'body', { floating: true })).toThrow(/justificativa/);
    expect(() => h.box(0, 1, 0, 0.1, 0.1, 0.1, '#888888', 'body', { floating: true, note: '  ' })).toThrow(/justificativa/);
    h.box(0, 1, 0, 0.1, 0.1, 0.1, '#888888', 'body', { floating: true, note: 'ímã suspenso' });
    expect(h.boxes[0]).toMatchObject({ floating: true, note: 'ímã suspenso' });
  });

  it('reprova cor inválida, dimensão não positiva e parte inválida', () => {
    expect(() => createArtHelpers().box(0, 0, 0, 0.1, 0.1, 0.1, 'rosa', 'body')).toThrow(/cor inválida/);
    expect(() => createArtHelpers().box(0, 0, 0, 0, 0.1, 0.1, '#101010', 'body')).toThrow(/dimensão/);
    expect(() => createArtHelpers().box(0, 0, 0, 0.1, 0.1, 0.1, '#101010', 'horn' as never)).toThrow(/parte inválida/);
    expect(() => buildSpeciesArtBoxes({ build() { /* vazio */ } })).toThrow(/não produziu caixas/);
  });

  it('compileSpeciesArt preenche o porte declarado como o procedural', () => {
    const meta = { ...META, width: 0.85, height: 1 };
    const boxes = compileSpeciesArt(fixture, meta);
    let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
    for (const b of boxes) {
      minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
      minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    }
    expect(maxY - minY).toBeCloseTo(1, 3);
    expect(maxX - minX).toBeCloseTo(0.85, 3);
    expect(Math.abs(minY)).toBeLessThan(0.03);
    expect(boxes.every(b => /^#[0-9a-f]{6}$/i.test(b.color))).toBe(true);
  });
});

describe('validação da arte autoral', () => {
  const compact = (boxes: ArtBox[]): SpeciesArt => speciesArtFromBoxes(boxes);

  it('reprova arte com caixas demais e de menos sem exceção', () => {
    const h = createArtHelpers();
    h.box(0, 0.5, 0, 1, 1, 1, '#909090', 'body');
    h.pair(0.1, 0.5, 0, 0.1, 0.1, 0.1, '#909090', 'head');
    const few = compileSpeciesArt(compact([...h.boxes]), META);
    const specFew = { ...META, boxes: few };
    expect(validateSpeciesModel(specFew, { complete: true }).join(' ')).toContain('quantidade de caixas');
    // Com a exceção documentada (minBoxes baixado pelo fluxo da arte) passa a
    // falhar só pela ausência de peças de corpo/cabeça conectadas — aqui válido.
    expect(validateSpeciesModel(specFew, { complete: true, minBoxes: 1 })).toEqual([]);

    const many: ArtBox[] = [];
    for (let i = 0; i < 31; i++) {
      many.push({ x: 0, y: (i + 0.5) / 31, z: 0, w: 0.1, h: 1 / 31, d: 0.1, color: '#909090', part: i === 0 ? 'head' : 'body' });
    }
    const specMany = { ...META, boxes: compileSpeciesArt(compact(many), META) };
    expect(validateSpeciesModel(specMany, { complete: true }).join(' ')).toContain('quantidade de caixas');
    expect(validateSpeciesModel(specMany, { complete: true, minBoxes: 1 }).join(' ')).toContain('quantidade de caixas');
  });

  it('validateModelCollection respeita minBoxes por entrada', () => {
    const ditto = SPECIES_BY_NO.get(132)!;
    const spec = generateSpeciesModel(speciesModelMeta(ditto), speciesArtFromEntry(ART_B05[132]!));
    const entries = [
      { kind: ditto.kind, spec, complete: true, minBoxes: 1 },
      { kind: ditto.kind, spec, complete: true },
    ];
    const result = validateModelCollection(entries, { complete: true });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]![0]).toBe(ditto.kind);
    expect(result.errors[0]![1].join(' ')).toContain('quantidade de caixas');
  });
});

describe('codec compacto dos chunks de arte', () => {
  it('round-trip preserva caixas quantizadas em centésimos', () => {
    const boxes: ArtBox[] = [
      { x: 0, y: 0.28, z: 0.02, w: 0.62, h: 0.34, d: 0.5, color: '#D0A8D8', part: 'body' },
      { x: -0.36, y: 0.15, z: 0.04, w: 0.22, h: 0.22, d: 0.3, color: '#d0a8d8', part: 'body' },
      { x: 0.5, y: 0.9, z: -0.1, w: 0.05, h: 0.05, d: 0.05, color: '#181818', part: 'head', floating: true, note: 'ímã suspenso' },
    ];
    const entry = encodeSpeciesArtEntry(boxes);
    // Cores deduplicadas (case-insensitive) e normalizadas em minúsculas.
    expect(entry.c).toEqual(['#d0a8d8', '#181818']);
    expect(entry.b[0]).toEqual([0, 28, 2, 62, 34, 50, 0, 0]);
    // floating soma 5 ao índice da parte e carrega a nota no 9º elemento.
    expect(entry.b[2]).toEqual([50, 90, -10, 5, 5, 5, 6, 1, 'ímã suspenso']);
    const decoded = decodeSpeciesArtEntry(entry);
    expect(decoded[0]).toMatchObject({ x: 0, y: 0.28, z: 0.02, w: 0.62, part: 'body', color: '#d0a8d8' });
    expect(decoded[1]).not.toMatchObject({ floating: true });
    expect(decoded[2]).toMatchObject({ floating: true, note: 'ímã suspenso', part: 'head' });
    // Reexecução do descritor reproduz as mesmas caixas.
    const replayed = buildSpeciesArtBoxes(speciesArtFromEntry(entry));
    expect(replayed.map(b => ({ ...b, note: b.note ?? undefined }))).toEqual(
      decoded.map(b => ({ ...b, note: b.note ?? undefined })),
    );
  });

  it('o modelo em runtime (chunk lazy) é idêntico ao validado pelo compilador', () => {
    const ditto = SPECIES_BY_NO.get(132)!;
    const models = batchModule.load();
    for (const [no, entry] of Object.entries(ART_B05)) {
      const species = SPECIES_BY_NO.get(Number(no))!;
      const fromChunk = generateSpeciesModel(speciesModelMeta(species), speciesArtFromEntry(entry));
      expect(models[species.kind]).toEqual(fromChunk);
    }
    expect(models[ditto.kind]!.boxes).toHaveLength(8);
    expect(validateSpeciesModel(models[ditto.kind]!, { complete: true, minBoxes: 1 })).toEqual([]);
    // Fonte autoral compila a mesma quantidade de caixas e tem a exceção documentada.
    expect(ART_SOURCE_B05[132]!.allowFewerBoxes).toBeTruthy();
    expect(buildSpeciesArtBoxes(ART_SOURCE_B05[132]!)).toHaveLength(8);
    // A exceção permanece necessária: menos de 10 caixas.
    expect(validateSpeciesModel(models[ditto.kind]!, { complete: true }).join(' ')).toContain('quantidade de caixas');
    // O lote de teste tem arte só para Ditto: o fallback não depende de
    // quais espécies ainda estão sem arte no catálogo real.
    const mixed = defineModelBatch(5, 132, 150, { 132: ART_B05[132]! }).load();
    const mewtwo = SPECIES_BY_NO.get(150)!;
    expect(mixed[mewtwo.kind]).toEqual(generateSpeciesModel(speciesModelMeta(mewtwo)));
  });
});

describe('fronteira lazy da arte autoral', () => {
  it('nenhum import estático de art-bNN fora dos módulos lazy de lote', () => {
    const forbidden = [
      'packages/client/src/entities.ts',
      'packages/client/src/species/loader.ts',
      'packages/client/src/species/registry.ts',
      'packages/client/src/species/portrait.ts',
      'packages/client/src/species/models/index.ts',
    ];
    for (const file of forbidden) {
      const src = readFileSync(file, 'utf8');
      expect(src, file).not.toMatch(/art-b\d+/);
    }
    // O índice de lotes continua só com import() dinâmico.
    const indexSrc = readFileSync('packages/client/src/species/models/index.ts', 'utf8');
    expect(indexSrc).not.toMatch(/import\s+\w+\s+from/);
    // O chunk só é referenciado estaticamente pelo módulo lazy do próprio lote.
    const b05 = readFileSync('packages/client/src/species/models/b05.ts', 'utf8');
    expect(b05).toContain("from './art-b05.js'");
    // E a fonte autoral não entra em nenhum módulo do cliente (o cabeçalho
    // gerado só a menciona em comentário; o proibido é importar dela).
    for (const file of readdirSync('packages/client/src/species/models')) {
      if (!file.endsWith('.ts')) continue;
      const src = readFileSync(`packages/client/src/species/models/${file}`, 'utf8');
      expect(src, file).not.toMatch(/import[^'\n]*['"][^'"]*data\/art/);
    }
    // O chunk existe e é compacto: só dados posicionais, sem funções nem imagens.
    const chunk = readFileSync('packages/client/src/species/models/art-b05.ts', 'utf8');
    expect(chunk).not.toMatch(/build\s*\(|=>|function/);
    expect(chunk).not.toMatch(/data:image|base64/);
    expect(existsSync('data/art/b05.ts')).toBe(true);
  });
});

describe('compilador/verificador scripts/build-species-art.mjs', () => {
  it('modo check passa com o repositório sincronizado', () => {
    const stdout = execFileSync(process.execPath, ['scripts/build-species-art.mjs'], { encoding: 'utf8' });
    const report = JSON.parse(stdout) as {
      species: number; boxes: number; errors: string[]; files: { file: string; species: number }[];
    };
    expect(report.errors).toEqual([]);
    expect(report.species).toBeGreaterThanOrEqual(1);
    expect(report.boxes).toBeGreaterThanOrEqual(8);
    const b05 = report.files.find(f => f.file === 'art-b05.ts');
    expect(b05?.species).toBe(Object.keys(ART_SOURCE_B05).length);
  }, 60_000);

  it('generate-species.mjs --check inclui a verificação da arte', () => {
    const stdout = execFileSync(process.execPath, ['scripts/generate-species.mjs', '--check'], { encoding: 'utf8' });
    expect(stdout).toContain('arte autoral');
  }, 60_000);
});

describe('folha de contato cega (--blind)', () => {
  it('não vaza nome, número nem kind das espécies e omite a referência', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'folha-cega-'));
    try {
      const out = join(tmp, 'blind.svg');
      execFileSync(process.execPath, [
        'scripts/contact-sheet.mjs', '--kinds', '1132,1130,1151', '--blind', '--refs', '--out', out,
      ], { encoding: 'utf8' });
      const svg = readFileSync(out, 'utf8');
      for (const vazamento of ['Ditto', 'Gyarados', 'Mew', '#0132', '#0130', '#0151', 'kind 1132', 'kind 1130', 'data:image']) {
        expect(svg, vazamento).not.toContain(vazamento);
      }
      expect(svg).toContain('amostra ');
      expect(svg).toContain('Folha cega para teste de reconhecimento');
      // Determinismo: mesma seleção, mesmos rótulos.
      const out2 = join(tmp, 'blind2.svg');
      execFileSync(process.execPath, [
        'scripts/contact-sheet.mjs', '--kinds', '1132,1130,1151', '--blind', '--out', out2,
      ], { encoding: 'utf8' });
      expect(readFileSync(out2, 'utf8')).toBe(svg);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 60_000);
});
