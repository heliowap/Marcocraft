#!/usr/bin/env node
// Folha de contato dos modelos voxel (F2a): renderiza um lote ou faixa em
// imagem (SVG; PNG opcional via Playwright) com vistas fixas frente/lado/costas,
// escala comum a todas as espécies e exceções justificadas.
//
// Uso:
//   node scripts/contact-sheet.mjs --batch 1 --out /tmp/opencode/folha-b01.svg --aprovador "Arte"
//   node scripts/contact-sheet.mjs --from 25 --to 31 --out folha.svg
//   node scripts/contact-sheet.mjs --batch 1 --out folha.png        (usa Chromium/Playwright)
//   node scripts/contact-sheet.mjs --kinds 1132 --refs --out folha.png  (arte oficial/ícone ao lado das vistas)
//   --art-kinds 1130 usa arte autoral só nos kinds indicados; aceita lista vazia.
//
// Sem --refs não lê imagens locais: os dados vêm do catálogo compartilhado
// (JSON/TSV já compilados em packages/shared/src/species). Com --refs a célula
// ganha a referência visual embutida como data URI transitório — as imagens
// nunca são versionadas, só atravessam o SVG/PNG de saída.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const BATCHES = [
  [1, 31], [32, 61], [62, 91], [92, 121], [122, 151], [152, 185], [186, 218], [219, 251],
  [252, 285], [286, 319], [320, 353], [354, 386], [387, 422], [423, 458], [459, 493],
  [494, 525], [526, 556], [557, 587], [588, 618], [619, 649], [650, 685], [686, 721],
  [722, 751], [752, 780], [781, 809], [810, 841], [842, 873], [874, 905], [906, 935],
  [936, 965], [966, 995], [996, 1025],
];

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i];
  if (!key.startsWith('--')) continue;
  const next = process.argv[i + 1];
  if (next === undefined || next.startsWith('--')) args.set(key.slice(2), 'true');
  else { args.set(key.slice(2), next); i++; }
}

const parseList = value => String(value ?? '').split(',').map(v => v.trim()).filter(Boolean);
const views = parseList(args.get('views') ?? 'front,side,back');
for (const view of views) {
  if (!['front', 'side', 'back'].includes(view)) throw new Error(`vista inválida: ${view}`);
}
if (!views.length) throw new Error('informe ao menos uma vista');

let from = 1, to = 1025;
let batchLabel = 'faixa';
if (args.has('batch')) {
  const index = Number(args.get('batch'));
  if (!Number.isInteger(index) || index < 1 || index > BATCHES.length) throw new Error('--batch deve ser 1..32');
  [from, to] = BATCHES[index - 1];
  batchLabel = `B${String(index).padStart(2, '0')}`;
} else {
  if (args.has('from')) from = Number(args.get('from'));
  if (args.has('to')) to = Number(args.get('to'));
  if (!Number.isInteger(from) || !Number.isInteger(to) || from > to || from < 1 || to > 1025) {
    throw new Error('--from/--to devem ser números de Pokédex entre 1 e 1025');
  }
  batchLabel = `#${from}-#${to}`;
}

const explicitKinds = parseList(args.get('kinds')).map(Number).filter(Number.isFinite);
const artKinds = args.has('art-kinds') ? new Set(parseList(args.get('art-kinds')).map(Number)) : null;
const columns = Math.max(2, Math.min(10, Number(args.get('columns') ?? 6)));
const approver = args.get('aprovador') ?? 'revisão de arte do lote (informar --aprovador)';
const outPath = resolve(args.get('out') ?? `folha-contato-${batchLabel.replace(/[^\w-]+/g, '')}.svg`);
const useRefs = args.has('refs');
// --blind: folha cega para teste de reconhecimento — sem nomes/kind/plano,
// rótulos de amostra embaralhados por seed determinística; vence as referências.
const blind = args.has('blind');
const showRefs = !blind;
const refSize = Math.max(32, Math.min(256, Number(args.get('refsize') ?? 86)));

// Carrega os módulos TypeScript do projeto com o mesmo loader dos testes/servidor.
const { register } = await import('tsx/esm/api');
const unregister = register();
let catalog, model, art;
const artTables = new Map();
try {
  catalog = await import('../packages/shared/src/species/index.ts');
  model = await import('../packages/shared/src/species/model.ts');
  art = await import('../packages/shared/src/species/art.ts');
  // Arte autoral disponível (data/art/bNN.ts): a folha mostra o modelo autoral
  // quando existe; as demais espécies seguem no procedural.
  const artDir = join(ROOT, 'data/art');
  if (existsSync(artDir)) {
    const { readdirSync } = await import('node:fs');
    const { pathToFileURL } = await import('node:url');
    for (const file of readdirSync(artDir).sort()) {
      if (!/^b\d{2}\.ts$/.test(file)) continue;
      const module = await import(pathToFileURL(join(artDir, file)).href);
      const table = module[`ART_B${file.slice(1, 3)}`] ?? module.default;
      if (table && typeof table === 'object') {
        for (const [key, value] of Object.entries(table)) artTables.set(Number(key), value);
      }
    }
  }
} finally {
  unregister();
}

const speciesList = explicitKinds.length
  ? explicitKinds.map(kind => catalog.speciesByKind(kind)).filter(Boolean)
  : catalog.SPECIES.filter(s => s.no >= from && s.no <= to);
if (!speciesList.length) throw new Error('nenhuma espécie na seleção');

const entries = speciesList.map(species => {
  const legacy = species.legacy;
  const meta = catalog.speciesModelMeta(species);
  const authored = !artKinds || artKinds.has(species.kind) ? artTables.get(species.no) : undefined;
  const spec = legacy ? null : model.generateSpeciesModel(meta, authored);
  const minBoxes = authored?.allowFewerBoxes ? 1 : undefined;
  const errors = spec ? model.validateSpeciesModel(spec, { complete: true, minBoxes }) : [];
  const floating = spec ? spec.boxes
    .map((box, index) => ({ box, index }))
    .filter(({ box }) => box.floating)
    .map(({ box, index }) => `#${index}: ${box.part ?? 'body'}`) : [];
  const loose = spec ? model.floatingExceptions(spec.boxes) : [];
  return { species, legacy, spec, errors, floating, loose, authored: !!authored };
});

// Referência visual por espécie (somente --refs): arte oficial da ficha
// (/tmp/opencode/refs/<slug>.jpg) ou o ícone do catálogo (data/pokemon/icons).
// Incorporada como data URI transitório no SVG/PNG — nunca versionada.
function refDataUri(species) {
  if (!useRefs || blind) return null; // blind vence --refs: a referência entrega a resposta
  const jpg = join('/tmp/opencode/refs', `${species.slug}.jpg`);
  let file = null;
  if (existsSync(jpg)) file = jpg;
  else {
    try {
      const db = JSON.parse(readFileSync(join(ROOT, 'data/pokemon/pokemondb.json'), 'utf8'));
      const row = db.species.find(s => s.no === species.no);
      const rel = row?.image_file ?? `icons/${species.slug}.png`;
      const candidate = join(ROOT, 'data/pokemon', rel);
      if (existsSync(candidate)) file = candidate;
    } catch { /* catálogo ilegível: célula segue sem referência */ }
  }
  if (!file) return null;
  const mime = extname(file).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${readFileSync(file).toString('base64')}`;
}

// Escala comum: maior dimensão entre todos os modelos novos da seleção.
let globalSpan = 1;
for (const entry of entries) {
  if (!entry.spec) continue;
  const b = model.modelBounds(entry.spec.boxes);
  globalSpan = Math.max(globalSpan, b.width, b.height, b.depth);
}

const VIEW_PX = 86;
const LABEL_H = 62;
const GAP = 10;
const PAD = 24;
const HEADER_H = 74;
const FOOTER_H = 70;
const CELL_W = VIEW_PX * views.length + GAP * (views.length - 1) + 16 + (useRefs && showRefs ? refSize + GAP : 0);
const CELL_H = Math.max(VIEW_PX, useRefs && showRefs ? refSize : 0) + LABEL_H + 16;
const rows = Math.ceil(entries.length / columns);
const WIDTH = Math.max(860, PAD * 2 + columns * CELL_W + (columns - 1) * 16);
const HEIGHT = HEADER_H + rows * (CELL_H + 16) + FOOTER_H + PAD;

const esc = value => String(value).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const pxPerBlock = VIEW_PX / globalSpan;

function viewRects(spec, view) {
  const bounds = model.modelBounds(spec.boxes);
  const midY = (bounds.minY + bounds.maxY) / 2;
  let sorted;
  let project;
  if (view === 'front') {
    sorted = [...spec.boxes].sort((a, b) => b.z - a.z); // fundo (+Z) primeiro; frente em -Z
    project = box => ({ u: box.x, v: box.y, du: box.w, dv: box.h });
  } else if (view === 'back') {
    sorted = [...spec.boxes].sort((a, b) => a.z - b.z);
    project = box => ({ u: -box.x, v: box.y, du: box.w, dv: box.h });
  } else {
    sorted = [...spec.boxes].sort((a, b) => b.x - a.x); // lado visto de -X
    project = box => ({ u: box.z, v: box.y, du: box.d, dv: box.h });
  }
  const cx = view === 'side' ? 0 : 0;
  return sorted.map(box => {
    const p = project(box);
    const x = VIEW_PX / 2 + (p.u - cx) * pxPerBlock - (p.du * pxPerBlock) / 2;
    const y = VIEW_PX / 2 - (p.v - midY) * pxPerBlock - (p.dv * pxPerBlock) / 2;
    return {
      x, y,
      w: Math.max(1, p.du * pxPerBlock),
      h: Math.max(1, p.dv * pxPerBlock),
      color: box.color,
      part: box.part ?? 'body',
    };
  });
}

// Rótulos neutros da folha cega: letras A..Z, AA.. embaralhadas por seed
// fixa derivada dos kinds, para o revisor não inferir pela ordem da Pokédex.
function sampleLabels(count) {
  const letters = [];
  for (let i = 0; i < count; i++) {
    const first = Math.floor(i / 26);
    letters.push((first ? String.fromCharCode(65 + first - 1) : '') + String.fromCharCode(65 + (i % 26)));
  }
  let seed = 0x9e3779b9;
  for (const entry of entries) seed = (Math.imul(seed ^ (entry.species.kind + 31), 0x85ebca6b) >>> 0);
  const rng = () => {
    seed = (seed + 0x9e3779b9) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), 0x85ebca6b);
    t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35);
    t ^= t >>> 16;
    return (t >>> 0) / 4294967296;
  };
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}
const blindLabels = blind ? sampleLabels(entries.length) : [];

function renderCell(entry, index) {
  const col = index % columns, row = Math.floor(index / columns);
  const x = PAD + col * (CELL_W + 16);
  const y = HEADER_H + row * (CELL_H + 16);
  const { species, legacy, spec, errors, floating, loose, authored } = entry;
  const palette = species.palette ?? [];
  const parts = [];
  parts.push(`<g transform="translate(${x},${y})">`);
  parts.push(`<rect x="0" y="0" width="${CELL_W}" height="${CELL_H}" rx="6" fill="#141720" stroke="#2b3142"/>`);
  if (legacy) {
    parts.push(`<text x="${CELL_W / 2}" y="34" text-anchor="middle" fill="#d9c48a" font-size="11">Legado preservado</text>`);
    parts.push(`<text x="${CELL_W / 2}" y="50" text-anchor="middle" fill="#8e97a8" font-size="9">arte manual em entities.ts / mobs.ts</text>`);
  } else {
    views.forEach((view, v) => {
      const vx = 8 + v * VIEW_PX + v * GAP;
      parts.push(`<g transform="translate(${vx},8)">`);
      parts.push(`<rect x="0" y="0" width="${VIEW_PX}" height="${VIEW_PX}" rx="3" fill="#0d1018" stroke="#252b3a"/>`);
      parts.push(`<clipPath id="clip-${index}-${v}"><rect x="0" y="0" width="${VIEW_PX}" height="${VIEW_PX}" rx="3"/></clipPath>`);
      parts.push(`<g clip-path="url(#clip-${index}-${v})">`);
      for (const r of viewRects(spec, view)) {
        parts.push(`<rect x="${r.x.toFixed(2)}" y="${r.y.toFixed(2)}" width="${r.w.toFixed(2)}" height="${r.h.toFixed(2)}" fill="${esc(r.color)}" stroke="#00000055" stroke-width="0.5"/>`);
      }
      parts.push(`</g>`);
      parts.push(`<text x="4" y="${VIEW_PX - 4}" fill="#6d778c" font-size="7">${view === 'front' ? 'frente' : view === 'side' ? 'lado' : 'costas'}</text>`);
      parts.push(`</g>`);
    });
    if (useRefs && showRefs) {
      const rx = 8 + views.length * VIEW_PX + views.length * GAP;
      const paneH = Math.max(VIEW_PX, refSize);
      parts.push(`<g transform="translate(${rx},8)">`);
      parts.push(`<rect x="0" y="0" width="${refSize}" height="${paneH}" rx="3" fill="#0d1018" stroke="#252b3a"/>`);
      const uri = refDataUri(species);
      if (uri) {
        parts.push(`<clipPath id="clip-${index}-ref"><rect x="0" y="0" width="${refSize}" height="${paneH}" rx="3"/></clipPath>`);
        parts.push(`<image href="${uri}" x="0" y="${Math.max(0, (paneH - refSize) / 2)}" width="${refSize}" height="${refSize}" preserveAspectRatio="xMidYMid meet" style="image-rendering:pixelated" clip-path="url(#clip-${index}-ref)"/>`);
      } else {
        parts.push(`<text x="${refSize / 2}" y="${paneH / 2}" text-anchor="middle" fill="#55607a" font-size="8">sem ref</text>`);
      }
      parts.push(`<text x="4" y="${paneH - 4}" fill="#6d778c" font-size="7">ref</text>`);
      parts.push(`</g>`);
    }
  }
  const labelY = Math.max(VIEW_PX, useRefs && showRefs ? refSize : 0) + 20;
  if (blind) {
    parts.push(`<text x="8" y="${labelY}" fill="#eef2f8" font-size="10" font-weight="bold">amostra ${blindLabels[index]}</text>`);
    parts.push(`<text x="8" y="${labelY + 12}" fill="#9aa4b8" font-size="8">${spec ? spec.boxes.length : '—'} caixas</text>`);
  } else {
    parts.push(`<text x="8" y="${labelY}" fill="#eef2f8" font-size="10" font-weight="bold">#${String(species.no).padStart(4, '0')} ${esc(species.name)}</text>`);
    if (authored) {
      parts.push(`<text x="${CELL_W - 8}" y="${labelY}" text-anchor="end" fill="#7dd8a0" font-size="8">arte autoral</text>`);
    }
    parts.push(`<text x="8" y="${labelY + 12}" fill="#9aa4b8" font-size="8">kind ${species.kind} · ${species.plan} · ${species.size[0]}×${species.size[1]} · ${spec ? spec.boxes.length : '—'} caixas</text>`);
  }
  palette.forEach((color, i) => {
    parts.push(`<rect x="${8 + i * 14}" y="${labelY + 18}" width="10" height="8" rx="1" fill="${esc(color)}" stroke="#00000088" stroke-width="0.5"/>`);
  });
  if (errors.length) {
    parts.push(`<text x="${CELL_W - 8}" y="${labelY + 12}" text-anchor="end" fill="#ff6b6b" font-size="8">ERRO: ${esc(errors[0])}</text>`);
  } else if (loose.length) {
    parts.push(`<text x="${CELL_W - 8}" y="${labelY + 12}" text-anchor="end" fill="#ffb86b" font-size="8">soltas: ${esc(loose.join(','))}</text>`);
  }
  if (floating.length) {
    parts.push(`<text x="${CELL_W - 8}" y="${labelY + 22}" text-anchor="end" fill="#ffd166" font-size="8">exceções: ${esc(floating.join('; '))}</text>`);
  }
  parts.push(`</g>`);
  return parts.join('\n');
}

const svgParts = [];
svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="Menlo, Consolas, monospace">`);
svgParts.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="#0b0e15"/>`);
svgParts.push(`<text x="${PAD}" y="30" fill="#f2f5fa" font-size="18" font-weight="bold">Folha de contato · ${esc(batchLabel)} · ${esc(views.join(' / '))}</text>`);
svgParts.push(`<text x="${PAD}" y="48" fill="#9aa4b8" font-size="10">Escala comum: ${pxPerBlock.toFixed(2)} px/bloco · ${entries.length} espécies · caixas do gerador determinístico (spec/paleta/porte/semente)</text>`);
const refsNote = useRefs && showRefs
  ? 'Referência visual ao lado das vistas: arte oficial (/tmp/opencode/refs) ou ícone do catálogo, embutida transitória; modelos autorais marcados.'
  : 'Referências: catálogo compartilhado (JSON/TSV); sem ícones em disco.';
svgParts.push(`<text x="${PAD}" y="62" fill="#7f8aa0" font-size="9">${refsNote} Vistas fixas: frente (-Z), lado (-X), costas (+Z).</text>`);
entries.forEach((entry, i) => svgParts.push(renderCell(entry, i)));
const fy = HEIGHT - 40;
svgParts.push(`<line x1="${PAD}" y1="${fy - 18}" x2="${WIDTH - PAD}" y2="${fy - 18}" stroke="#2b3142"/>`);
svgParts.push(`<text x="${PAD}" y="${fy}" fill="#eef2f8" font-size="11" font-weight="bold">Aprovação responsável: ${esc(approver)}</text>`);
svgParts.push(`<text x="${PAD}" y="${fy + 16}" fill="#9aa4b8" font-size="9">Aceite do lote: aprovação desta folha de contato (substitui "reconhecíveis"). Exceções de peças flutuantes devem estar marcadas com floating: true e listadas na célula.</text>`);
const footerNote = blind
  ? 'Folha cega para teste de reconhecimento: rótulos de amostra embaralhados; sem nomes, números, kinds nem referências.'
  : 'Legado: 12 espécies preservadas manualmente fora do gerador, exibidas como exceção justificada.';
svgParts.push(`<text x="${PAD}" y="${fy + 29}" fill="${blind ? '#d9c48a' : '#7f8aa0'}" font-size="9">${footerNote}</text>`);
svgParts.push('</svg>');
const svg = svgParts.join('\n');
mkdirSync(dirname(outPath), { recursive: true });
if (outPath.toLowerCase().endsWith('.png')) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: Math.min(HEIGHT, 16000) } });
    await page.setContent(`<body style="margin:0;background:#0b0e15">${svg}</body>`);
    await page.screenshot({ path: outPath, fullPage: true });
  } finally {
    await browser.close();
  }
} else {
  writeFileSync(outPath, svg);
}
const errorCount = entries.filter(e => e.errors.length || e.loose.length).length;
console.log(JSON.stringify({
  out: outPath,
  species: entries.length,
  views,
  pxPerBlock: Number(pxPerBlock.toFixed(4)),
  approver,
  legacy: entries.filter(e => e.legacy).length,
  floatingExceptions: entries.reduce((n, e) => n + e.floating.length, 0),
  invalid: errorCount,
}, null, 2));
if (errorCount) process.exitCode = 1;
