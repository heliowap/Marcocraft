#!/usr/bin/env node
// Compila e verifica a arte voxel autoral (data/art/bNN.ts).
//
// Uso:
//   node scripts/build-species-art.mjs            modo check: compila, valida e compara com os chunks em disco (exit 1 se divergir/errar)
//   node scripts/build-species-art.mjs --write    reescreve packages/client/src/species/models/art-bNN.ts
//
// O fluxo valida o modelo DEPOIS do round-trip de serialização (fonte →
// quantização ×100 → chunk → replay), garantindo que o que o cliente renderiza
// é exatamente o que foi validado. Roda com tsx, sem build nem nx.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = join(ROOT, 'data/art');
const OUT_DIR = join(ROOT, 'packages/client/src/species/models');

import { BATCHES } from './species-batches.mjs';

function renderChunk(nn, entries) {
  const lines = [
    `// GERADO por scripts/build-species-art.mjs a partir de data/art/b${nn}.ts.`,
    '// Não edite à mão: rode node scripts/build-species-art.mjs --write.',
    '// Caixas quantizadas ×100: [x,y,z,w,h,d,parte,cor,(nota?)] — parte 0..4 =',
    '// body/head/limb/tail/wing; +5 marca floating: true (com a justificativa no',
    '// 9º elemento); cor é o índice na tabela `c` da espécie.',
    "import type { SpeciesArtChunk } from '@marcocraft/shared';",
    '',
    `export const ART_B${nn}: SpeciesArtChunk = {`,
  ];
  for (const [no, entry] of entries) {
    const colors = entry.c.map(c => `'${c}'`).join(', ');
    const boxes = entry.b.map(row => `[${row.map(v => typeof v === 'string' ? JSON.stringify(v) : v).join(',')}]`).join(',');
    lines.push(`  ${no}: { c: [${colors}], b: [${boxes}] },`);
  }
  lines.push('};', '', `export default ART_B${nn};`, '');
  return lines.join('\n');
}

/**
 * Compila todas as fontes data/art/bNN.ts e valida cada espécie.
 * Retorna { ok, errors, chunks: Map<nn, {text, entries}>, stats }.
 */
export async function compileSpeciesArtwork() {
  const errors = [];
  const stats = { species: 0, boxes: 0, files: [] };
  const chunks = new Map();

  const { register } = await import('tsx/esm/api');
  const unregister = register();
  let catalog, model, art, sources;
  try {
    catalog = await import('../packages/shared/src/species/index.ts');
    model = await import('../packages/shared/src/species/model.ts');
    art = await import('../packages/shared/src/species/art.ts');
    sources = new Map();
    if (existsSync(ART_DIR)) {
      for (const file of readdirSync(ART_DIR).sort()) {
        const match = /^b(\d{2})\.ts$/.exec(file);
        if (!match) continue;
        const nn = match[1];
        const module = await import(pathToFileURL(join(ART_DIR, file)).href);
        const table = module[`ART_B${nn}`] ?? module.default;
        if (!table || typeof table !== 'object') {
          errors.push(`data/art/b${nn}.ts: exporte ART_B${nn} (Record<number, SpeciesArt>)`);
          continue;
        }
        sources.set(nn, table);
      }
    }
  } finally {
    unregister();
  }

  const seen = new Map();
  for (const [nn, table] of sources) {
    const batchIndex = Number(nn);
    const range = BATCHES[batchIndex - 1];
    if (!range) {
      errors.push(`data/art/b${nn}.ts: lote b${nn} não existe no catálogo`);
      continue;
    }
    const [first, last] = range;
    const entries = [];
    for (const key of Object.keys(table).sort((a, b) => Number(a) - Number(b))) {
      const no = Number(key);
      const label = `b${nn}#${no}`;
      if (!Number.isInteger(no) || no < first || no > last) {
        errors.push(`${label}: número fora da faixa do lote (${first}–${last})`);
        continue;
      }
      if (seen.has(no)) {
        errors.push(`${label}: espécie repetida (já em b${seen.get(no)})`);
        continue;
      }
      seen.set(no, nn);
      const species = catalog.speciesByNo(no);
      if (!species) { errors.push(`${label}: espécie não existe no catálogo`); continue; }
      if (species.legacy) { errors.push(`${label}: espécie legada não recebe arte autoral`); continue; }
      const descriptor = table[key];
      let boxes;
      try {
        boxes = art.buildSpeciesArtBoxes(descriptor);
      } catch (error) {
        errors.push(`${label}: ${error.message}`);
        continue;
      }
      // Round-trip de serialização: o validado é o que o runtime vai compilar.
      const entry = art.encodeSpeciesArtEntry(boxes);
      const replay = art.speciesArtFromEntry(entry);
      const meta = catalog.speciesModelMeta(species);
      let spec;
      try {
        spec = model.generateSpeciesModel(meta, replay);
      } catch (error) {
        errors.push(`${label}: ${error.message}`);
        continue;
      }
      const minBoxes = descriptor.allowFewerBoxes ? 1 : undefined;
      const problems = model.validateSpeciesModel(spec, { complete: true, minBoxes });
      for (const problem of problems) errors.push(`${label}: ${problem}`);
      if (descriptor.allowFewerBoxes && spec.boxes.length >= model.MODEL_BOX_MIN) {
        errors.push(`${label}: allowFewerBoxes desnecessária — modelo tem ${spec.boxes.length} caixas (>= ${model.MODEL_BOX_MIN})`);
      }
      stats.species++;
      stats.boxes += spec.boxes.length;
      entries.push([no, entry]);
    }
    chunks.set(nn, { entries, text: renderChunk(nn, entries) });
  }
  return { ok: errors.length === 0, errors, chunks, stats };
}

/**
 * Forma canônica do módulo lazy do lote (packages/client/src/species/models/bNN.ts).
 * Com chunk de arte gerado, o módulo importa ART_BNN de './art-bNN.js' e o
 * passa como 4º argumento de defineModelBatch; sem chunk, volta à forma pura.
 */
export function renderModelBatchModule(index, first, last, gen, hasArt) {
  const id = String(index).padStart(2, '0');
  const nn = id;
  const range = `#${String(first).padStart(4, '0')} a #${String(last).padStart(4, '0')}`;
  const lines = [
    `// Lote B${id} (${gen}) — modelos voxel das espécies novas ${range}.`,
    '// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.',
  ];
  if (hasArt) {
    lines.push(
      `// Espécies com arte autoral (art-b${nn}.ts, gerado de data/art/b${nn}.ts) compilam o`,
      '// descritor; as demais usam o plano procedural como fallback.',
    );
  }
  lines.push("import { defineModelBatch } from '../batch.js';");
  if (hasArt) lines.push(`import { ART_B${nn} } from './art-b${nn}.js';`);
  lines.push('', `export default defineModelBatch(${index}, ${first}, ${last}${hasArt ? `, ART_B${nn}` : ''});`, '');
  return lines.join('\n');
}

/**
 * Modo check: compara os chunks gerados com o disco.
 * Modo write: reescreve (ou remove, quando a fonte some) os arquivos art-bNN.ts.
 * Nos dois modos sincroniza o wiring dos módulos lazy bNN.ts: lote com chunk
 * passa ART_BNN ao defineModelBatch; lote sem chunk volta à forma sem arte.
 */
export async function checkSpeciesArtChunks({ write = false } = {}) {
  const built = await compileSpeciesArtwork();
  const errors = [...built.errors];
  const written = [];
  const diverged = [];
  for (const [nn, chunk] of built.chunks) {
    const file = join(OUT_DIR, `art-b${nn}.ts`);
    const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (write) {
      if (!chunk.entries.length) {
        if (current !== null) { rmSync(file); written.push(`art-b${nn}.ts (removido, fonte vazia)`); }
        continue;
      }
      if (current !== chunk.text) {
        mkdirSync(OUT_DIR, { recursive: true });
        writeFileSync(file, chunk.text);
        written.push(`art-b${nn}.ts`);
      }
    } else if (current !== chunk.text) {
      diverged.push(`art-b${nn}.ts`);
      errors.push(`art-b${nn}.ts diverge da fonte: rode node scripts/build-species-art.mjs --write`);
    }
    if (chunk.entries.length) {
      const bytes = Buffer.byteLength(chunk.text);
      const gzip = gzipSync(chunk.text).length;
      built.stats.files.push({ file: `art-b${nn}.ts`, species: chunk.entries.length, bytes, gzip });
    }
  }
  // Chunks órfãos: arquivo gerado sem fonte correspondente em data/art.
  const orphanBatches = new Set();
  if (existsSync(OUT_DIR)) {
    for (const file of readdirSync(OUT_DIR)) {
      const match = /^art-b(\d{2})\.ts$/.exec(file);
      if (match && !built.chunks.has(match[1])) {
        orphanBatches.add(match[1]);
        errors.push(`art-b${match[1]}.ts existe sem fonte data/art/b${match[1]}.ts`);
      }
    }
  }
  // Wiring dos módulos lazy: cada lote passa a arte ao defineModelBatch quando
  // existe chunk (gerado ou órfão já no disco) e volta à forma pura sem ele.
  for (let i = 0; i < BATCHES.length; i++) {
    const [first, last, gen] = BATCHES[i];
    const nn = String(i + 1).padStart(2, '0');
    const chunk = built.chunks.get(nn);
    const hasArt = (chunk ? chunk.entries.length > 0 : false) || orphanBatches.has(nn);
    const expected = renderModelBatchModule(i + 1, first, last, gen, hasArt);
    const file = join(OUT_DIR, `b${nn}.ts`);
    const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (current === expected) continue;
    if (write) {
      mkdirSync(OUT_DIR, { recursive: true });
      writeFileSync(file, expected);
      written.push(`b${nn}.ts (wiring${hasArt ? ' com arte' : ' sem arte'})`);
    } else {
      diverged.push(`b${nn}.ts`);
      errors.push(`b${nn}.ts: wiring diverge do esperado (${hasArt ? 'com' : 'sem'} arte): rode node scripts/build-species-art.mjs --write`);
    }
  }
  return { ok: errors.length === 0, errors, written, diverged, stats: built.stats };
}

const invokedAsScript = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedAsScript) {
  const write = process.argv.includes('--write');
  const result = await checkSpeciesArtChunks({ write });
  const report = {
    mode: write ? 'write' : 'check',
    species: result.stats.species,
    boxes: result.stats.boxes,
    files: result.stats.files,
    totalBytes: result.stats.files.reduce((n, f) => n + f.bytes, 0),
    totalGzip: result.stats.files.reduce((n, f) => n + f.gzip, 0),
    written: result.written,
    errors: result.errors,
  };
  console.log(JSON.stringify(report, null, 2));
  if (!result.ok) {
    for (const error of result.errors) console.error(`erro: ${error}`);
    process.exit(1);
  }
}
