#!/usr/bin/env node
// Mede orçamento dos modelos voxel (F2a):
//  - bytes iniciais e por geração (raw/gzip/brotli) dos assets do build Vite;
//  - carga sintética das 1013 espécies em Chromium/SwiftShader: draw calls,
//    triângulos, frame p95 (render + finish) e heap para várias densidades.
//
// Uso:
//   npm run build -w @marcocraft/client
//   node scripts/bench-models.mjs --out /tmp/opencode/bench-modelos.json
//
// O build precisa existir em packages/client/dist.

import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'packages/client/dist');
const args = process.argv.slice(2);
const outArg = args.includes('--out') ? args[args.indexOf('--out') + 1] : '/tmp/opencode/bench-modelos.json';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('build ausente: rode npm run build -w @marcocraft/client antes');
  process.exit(1);
}

function sizes(path) {
  const raw = readFileSync(path);
  return {
    raw: raw.length,
    gzip: gzipSync(raw, { level: 9 }).length,
    brotli: brotliCompressSync(raw).length,
  };
}

const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const entryMatch = html.match(/<script[^>]+src="\/?(assets\/[^"]+\.js)"/);
if (!entryMatch) throw new Error('entrada JS não encontrada em dist/index.html');
const entryName = entryMatch[1].split('/').pop();
const assetsDir = join(DIST, 'assets');
const assetNames = readdirSync(assetsDir);
const entryPath = join(assetsDir, entryName);
const cssNames = assetNames.filter(name => name.endsWith('.css'));
const fontNames = assetNames.filter(name => /\.(ttf|woff2?)$/i.test(name));
const modelChunks = assetNames.filter(name => /^b\d{2}-.*\.js$/.test(name)).sort();
const sharedBatchChunk = assetNames.find(name => /^batch-.*\.js$/.test(name)) ?? null;
const initialNames = [entryName, ...cssNames, ...fontNames];
const initial = initialNames.reduce((acc, name) => {
  const size = sizes(join(assetsDir, name));
  acc.raw += size.raw; acc.gzip += size.gzip; acc.brotli += size.brotli;
  acc.files.push({ name, ...size });
  return acc;
}, { raw: 0, gzip: 0, brotli: 0, files: [] });

const chunkSizes = modelChunks.map(name => ({ name, ...sizes(join(assetsDir, name)) }));
const batchSize = sharedBatchChunk ? sizes(join(assetsDir, sharedBatchChunk)) : { raw: 0, gzip: 0, brotli: 0 };
const generation = chunkSizes.reduce((acc, s) => ({
  minRaw: Math.min(acc.minRaw, s.raw), maxRaw: Math.max(acc.maxRaw, s.raw),
  maxGzip: Math.max(acc.maxGzip, s.gzip), maxBrotli: Math.max(acc.maxBrotli, s.brotli),
}), { minRaw: Infinity, maxRaw: 0, maxGzip: 0, maxBrotli: 0 });
const maxGeneration = {
  raw: generation.maxRaw + batchSize.raw,
  gzip: generation.maxGzip + batchSize.gzip,
  brotli: generation.maxBrotli + batchSize.brotli,
};
function argNumber(name, fallback) {
  const index = args.indexOf(name);
  const value = index >= 0 ? Number(args[index + 1]) : NaN;
  return Number.isFinite(value) ? value : fallback;
}
const budget = {
  initialRaw: argNumber('--max-initial-kb', 1450) * 1024,
  initialGzip: argNumber('--max-initial-gzip-kb', 400) * 1024,
  generationRaw: argNumber('--max-generation-kb', 24) * 1024,
};

const bundle = {
  initial,
  modelChunks: {
    count: chunkSizes.length,
    minRaw: Number.isFinite(generation.minRaw) ? generation.minRaw : 0,
    maxRaw: generation.maxRaw,
    sharedBatch: sharedBatchChunk ? { name: sharedBatchChunk, ...batchSize } : null,
    maxGeneration,
  },
  budget,
  withinBudget: {
    initialRaw: initial.raw <= budget.initialRaw,
    initialGzip: initial.gzip <= budget.initialGzip,
    generationRaw: maxGeneration.raw <= budget.generationRaw,
  },
};

// Carga sintética no navegador (Vite dev serve o harness; Chromium com SwiftShader).
const { createServer } = await import('vite');
const { chromium } = await import('@playwright/test');
const vite = await createServer({
  root: join(ROOT, 'packages/client'),
  logLevel: 'silent',
  server: { host: '127.0.0.1', port: 4187, strictPort: false },
});
let browser;
let runtime;
try {
  await vite.listen();
  const url = vite.httpServer.address();
  const port = typeof url === 'object' && url ? url.port : 4187;
  const base = `http://127.0.0.1:${port}`;
  browser = await chromium.launch({
    args: [
      '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
      '--enable-precise-memory-info',
    ],
  });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.route(`${base}/__bench`, route => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><html><body style="margin:0"><canvas id="bench" width="800" height="600"></canvas></body></html>',
  }));
  await page.goto(`${base}/__bench`);
  runtime = await page.evaluate(async () => {
    const mod = await import('/src/species/bench.ts');
    return mod.runModelBenchmark();
  });
} finally {
  await browser?.close().catch(() => {});
  await vite.close();
}

const report = {
  measuredAt: new Date().toISOString(),
  node: process.version,
  bundle,
  runtime,
};
mkdirSync(dirname(resolve(outArg)), { recursive: true });
writeFileSync(resolve(outArg), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (!bundle.withinBudget.initialRaw || !bundle.withinBudget.initialGzip || !bundle.withinBudget.generationRaw) process.exitCode = 1;
