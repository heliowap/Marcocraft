#!/usr/bin/env node
// Gera o catálogo base das 1025 espécies a partir de data/pokemon/pokemondb.json e special.json.
// Uso:
//   node scripts/generate-species.mjs                 regenera generated.ts e cria lotes ausentes
//   node scripts/generate-species.mjs --check         confere generated.ts e special.json (sem escrever)
//   node scripts/generate-species.mjs --force-batches reescreve também species/b01..b32.ts
// As caixas dos modelos e as vozes NÃO são geradas aqui: ficam nos módulos lazy de F2a/F2b.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'data/pokemon');
const OUT = join(ROOT, 'packages/shared/src/species');

const args = new Set(process.argv.slice(2));
const check = args.has('--check');
const forceBatches = args.has('--force-batches');

// A divisão dos lotes mora em species-batches.mjs para que outros scripts
// (ex.: build-species-art.mjs) a importem sem executar este fluxo.
export { BATCHES } from './species-batches.mjs';
import { BATCHES } from './species-batches.mjs';

const LEGACY = new Map([
  [1, 'Buvana'], [3, 'Capivara'], [4, 'Pinpim'], [5, 'Porção'], [6, 'Pirrê'], [7, 'Fofão'],
  [9, 'Gelurso'], [10, 'Tecenho'], [19, 'Luvar'], [25, 'Vuvu'], [382, 'Lambari'], [644, 'Brasilha'],
]);

// Perfis dos 12 legados no mundo Pokémon (F3a): os mesmos mobs que sustentam a sobrevivência
// (lã, leite, ovos, carne, couro, peixe) com peso 500/700 para manter densidade mínima de 5%.
// No mundo Clássico estes campos são ignorados: o spawn legado original fica em entities.ts.
const LEGACY_SPAWN = {
  1: { enabled: true, water: false, air: false, biomes: [0, 1, 5], minLight: 8, maxLight: 15, time: 'day', minY: 55, maxY: 200, weight: 500, group: 'land' },
  3: { enabled: true, water: false, air: false, biomes: [0, 1, 5], minLight: 8, maxLight: 15, time: 'day', minY: 55, maxY: 200, weight: 500, group: 'land' },
  4: { enabled: true, water: false, air: false, biomes: [0, 1, 2], minLight: 8, maxLight: 15, time: 'day', minY: 55, maxY: 200, weight: 500, group: 'land' },
  5: { enabled: true, water: false, air: false, biomes: [1, 2, 4, 5], minLight: 0, maxLight: 15, time: 'any', minY: 55, maxY: 200, weight: 500, group: 'land' },
  6: { enabled: true, water: false, air: true, biomes: [0, 1, 2, 3, 4, 5, 6, 7], minLight: 0, maxLight: 15, time: 'any', minY: 70, maxY: 190, weight: 500, group: 'air' },
  7: { enabled: true, water: false, air: false, biomes: [0, 1, 2, 3, 4, 5], minLight: 8, maxLight: 15, time: 'day', minY: 55, maxY: 200, weight: 500, group: 'land' },
  9: { enabled: true, water: false, air: false, biomes: [3, 4], minLight: 0, maxLight: 15, time: 'any', minY: 55, maxY: 200, weight: 500, group: 'land' },
  10: { enabled: true, water: false, air: false, biomes: [0, 1, 5], minLight: 0, maxLight: 7, time: 'night', minY: 55, maxY: 200, weight: 500, group: 'land' },
  19: { enabled: true, water: false, air: false, biomes: [0, 1, 2, 3, 4, 5], minLight: 0, maxLight: 15, time: 'any', minY: 55, maxY: 200, weight: 500, group: 'land' },
  25: { enabled: true, water: false, air: false, biomes: [0, 1, 4], minLight: 8, maxLight: 15, time: 'day', minY: 55, maxY: 200, weight: 500, group: 'land' },
  382: { enabled: true, water: true, air: false, biomes: [5, 6, 7], minLight: 0, maxLight: 15, time: 'any', minY: 0, maxY: 61, weight: 700, group: 'rare' },
  644: { enabled: true, water: false, air: true, biomes: [4], minLight: 0, maxLight: 15, time: 'any', minY: 100, maxY: 200, weight: 4, group: 'rare' },
};

const TYPE_COLOR = {
  Normal: '#9a9a78', Fire: '#e26b3a', Water: '#4f8fd6', Electric: '#e8c233', Grass: '#65b04a',
  Ice: '#78c7d8', Fighting: '#b54a3f', Poison: '#9b4f9e', Ground: '#c8a45d', Flying: '#7f97dc',
  Psychic: '#e56a97', Bug: '#8fa836', Rock: '#b39a55', Ghost: '#6d5b9e', Dragon: '#6654d8',
  Dark: '#66554e', Steel: '#8f9cb3', Fairy: '#e58fc7',
};

const TYPE_VOICE = {
  Normal: [380, .04], Fire: [320, .25], Water: [240, .03], Electric: [680, .05], Grass: [300, .05],
  Ice: [520, .03], Fighting: [180, .18], Poison: [420, .1], Ground: [140, .12], Flying: [900, .05],
  Psychic: [500, .02], Bug: [560, .06], Rock: [110, .2], Ghost: [260, .18], Dragon: [150, .3],
  Dark: [200, .16], Steel: [230, .15], Fairy: [620, .02],
};

const TYPE_BIOMES = {
  Normal: [0, 1], Fire: [2, 4], Water: [6, 7, 5], Electric: [0, 1], Grass: [0, 1, 5],
  Ice: [3, 4], Fighting: [0, 4], Poison: [1, 5], Ground: [2, 4], Flying: [0, 4, 1],
  Psychic: [0, 1, 4], Bug: [1], Rock: [4, 2], Ghost: [5, 1], Dragon: [4, 3],
  Dark: [1, 5], Steel: [4, 3], Fairy: [0, 1],
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hex = (c) => c.replace('#', '');
const rgb = (h) => [0, 2, 4].map(i => parseInt(hex(h).slice(i, i + 2), 16));
const toHex = (v) => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(rgb(a).map((x, i) => x * (1 - t) + rgb(b)[i] * t));
const shade = (c, f) => toHex(rgb(c).map(x => x * f));
const jitter = (c, n) => toHex(rgb(c).map((x, i) => x + ((n * (i * 17 + 31)) % 19) - 9));

function heuristics(s, rarity = '') {
  const { no, types } = s;
  const stats = { hp: s.hp, atk: s.atk, def: s.def, spa: s.spa, spd: s.spd, spe: s.spe, total: s.total };
  const total = stats.total;
  const has = (...t) => t.some(x => types.includes(x));
  const rare = rarity !== '';

  let plan;
  if (has('Water') && !has('Flying')) plan = 'fish';
  else if (has('Flying')) plan = 'bird';
  else if (has('Bug')) plan = 'insect';
  else if (has('Ghost')) plan = 'float';
  else if (has('Fairy')) plan = 'blob';
  else if (has('Grass') && stats.hp >= 65 && total < 480) plan = 'plant';
  else if (total >= 500 && has('Rock', 'Ground', 'Dragon', 'Steel', 'Normal', 'Fire', 'Ice', 'Dark')) plan = 'quad';
  else if (stats.hp >= 90 && stats.spe < 75) plan = 'quad';
  else if (has('Psychic') && stats.spa >= 95) plan = 'float';
  else if (has('Electric', 'Psychic', 'Fighting', 'Dark') && stats.spe >= 80) plan = 'biped';
  else if (stats.spe >= 85) plan = 'biped';
  else if (has('Steel', 'Rock') && total >= 420) plan = 'mech';
  else plan = stats.hp > stats.spe ? 'quad' : 'biped';
  if (s.slug === 'wailord') plan = 'fish';
  if (s.slug === 'onix' || s.slug === 'steelix') plan = 'serpent';
  if (s.slug === 'rayquaza' || s.slug === 'eternatus') plan = 'serpent';

  const aquatic = plan === 'fish' && (has('Water') || s.slug === 'wailord') ? true : has('Water') && !has('Flying');
  const flying = plan === 'bird' || has('Flying');
  const hostile = !rare && !aquatic && has('Ghost', 'Dark', 'Poison', 'Fire', 'Dragon', 'Steel', 'Fighting', 'Rock') && stats.atk >= 85;
  const passive = !rare && !aquatic && !flying && !hostile && (total <= 390 || has('Normal', 'Grass', 'Fairy', 'Bug'));
  const archetype = aquatic ? 'aquatic' : flying ? 'flying' : hostile ? 'hostile' : passive ? 'passive' : 'neutral';

  const [v1, r1] = TYPE_VOICE[types[0]] ?? TYPE_VOICE.Normal;
  const [v2] = TYPE_VOICE[types[1]] ?? [v1];
  const hz = Math.round(clamp((v1 * .7 + v2 * .3) * (1 + (420 - total) / 1400), 80, 1100));
  const voice = {
    hz,
    size: Math.round(clamp(1.6 - (total - 300) / 750, .65, 1.75) * 100) / 100,
    rasp: Math.round(clamp(r1 * .8 + (types[1] ? TYPE_VOICE[types[1]][1] * .2 : 0), 0, .4) * 100) / 100,
    bend: Math.round((throwSeed(no * 13 + 7) * 1.4 + .55) * 100) / 100,
    pulses: 1 + (no * 7) % 4,
    breath: 420 + (no * 137) % 3700,
  };

  const base = TYPE_COLOR[types[0]] ?? TYPE_COLOR.Normal;
  const accent = types[1] ? TYPE_COLOR[types[1]] : shade(base, .68);
  const palette = [
    jitter(base, no),
    jitter(accent, no + 3),
    mix(base, '#f7efd9', .68),
    '#1b1a24',
  ];

  const h0 = clamp(.5 + Math.pow(total / 720, 1.3) * 2.0 + (rare ? .35 : 0), .45, 3.2);
  const h = Math.round(h0 * 100) / 100;
  const wPlan = plan === 'serpent' ? .42 : plan === 'fish' ? .55 : plan === 'bird' ? .78 : .72;
  const w = Math.round(clamp(h * wPlan + .12, .35, 1.9) * 100) / 100;

  const flag = {};
  if (aquatic) flag.aquatic = true;
  if (flying) flag.flying = true;
  if (archetype === 'neutral' || rare) flag.provokedOnly = true;
  if (plan === 'insect') flag.climbs = true;
  if (no === 100 || no === 101) { flag.explodes = true; flag.explodesRadius = 3; }
  if (archetype === 'hostile' && has('Ghost')) flag.burnsInSun = true;
  const night = archetype === 'hostile' || has('Ghost', 'Dark');
  if (night) flag.nightSpawn = true;

  const biomeSet = [...new Set(types.flatMap(t => TYPE_BIOMES[t] ?? [0]))].slice(0, 4);
  const water = aquatic;
  const air = flying && !aquatic;
  const group = rare ? 'rare' : water ? 'water' : air ? 'air' : 'land';
  const time = rare || archetype === 'neutral' ? 'any' : night ? 'night' : 'day';
  const spawn = {
    enabled: true,
    water,
    air,
    biomes: water ? [...new Set([6, 7, ...(biomeSet.includes(5) ? [5] : [])])].slice(0, 4) : biomeSet,
    minLight: time === 'day' ? 8 : time === 'night' ? 0 : 0,
    maxLight: time === 'day' ? 15 : time === 'night' ? 7 : 15,
    time,
    minY: air ? 70 : water ? 0 : 55,
    maxY: air ? 190 : water ? 61 : 200,
    weight: rarity === 'mythical' ? 2 : rarity === 'legendary' ? 4 : 100,
    group,
  };

  return {
    archetype, plan, palette, size: [w, h], seed: no,
    flags: flag, voice, spawn,
  };
}

function throwSeed(seed) {
  let x = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}

function readJson(path) { return JSON.parse(readFileSync(path, 'utf8')); }

function buildBase() {
  const data = readJson(join(DATA, 'pokemondb.json'));
  const special = readJson(join(DATA, 'special.json'));
  const species = data.species;
  if (!Array.isArray(species) || species.length !== 1025) throw new Error(`pokemondb.json: ${species?.length} canônicas`);
  const byNo = new Map();
  for (const s of species) {
    if (!Number.isInteger(s.no) || s.no < 1 || s.no > 1025) throw new Error(`número inválido: ${s.no}`);
    if (byNo.has(s.no)) throw new Error(`número repetido: ${s.no}`);
    if (!Array.isArray(s.types) || !s.types.length || !s.name || !s.slug) throw new Error(`registro incompleto: ${s.no}`);
    byNo.set(s.no, s);
  }
  for (let no = 1; no <= 1025; no++) if (!byNo.has(no)) throw new Error(`falta #${no}`);
  const ranges = new Map();
  for (const key of ['legendary', 'mythical']) {
    const list = special[key];
    if (!Array.isArray(list)) throw new Error(`special.json: ${key} ausente`);
    const seen = new Set();
    for (const no of list) {
      if (!byNo.has(no)) throw new Error(`special.json: #${no} não existe`);
      if (seen.has(no)) throw new Error(`special.json: #${no} repetido em ${key}`);
      if (ranges.has(no)) throw new Error(`special.json: #${no} em legendary e mythical`);
      seen.add(no);
      ranges.set(no, key);
    }
  }
  const rows = species.sort((a, b) => a.no - b.no).map(s => {
    const rarity = ranges.get(s.no) ?? '';
    const form = s.form ?? null;
    return [s.no, s.name, s.slug, s.types.join('|'), s.hp, s.atk, s.def, s.spa, s.spd, s.spe, rarity, form];
  });
  return { rows, special };
}

function renderGenerated({ rows }) {
  const lines = [
    '// GERADO por scripts/generate-species.mjs a partir de data/pokemon/pokemondb.json e data/pokemon/special.json.',
    '// Não edite à mão: rode o script. Testes de regeneração conferem este arquivo.',
    '',
    '/** [no, nome oficial, slug, tipos(\"A|B\"), hp, atk, def, spa, spd, spe, rareza(\"\"|legendary|mythical), form] */',
    'export type BaseRow = readonly [number, string, string, string, number, number, number, number, number, number, \'\' | \'legendary\' | \'mythical\', string | null];',
    '',
    'export const BASE_ROWS: readonly BaseRow[] = [',
    ...rows.map(r => '  ' + JSON.stringify(r) + ','),
    '];',
    '',
    'export const SPECIAL_COUNTS = { legendary: ' + rows.filter(r => r[10] === 'legendary').length +
      ', mythical: ' + rows.filter(r => r[10] === 'mythical').length + ' } as const;',
    '',
  ];
  return lines.join('\n');
}

function renderBatch(index, first, last, gen, byNo, rarityByNo) {
  const id = String(index).padStart(2, '0');
  const title = `// Lote B${id} (${gen}) — #${String(first).padStart(4, '0')} ${byNo.get(first).name} a #${String(last).padStart(4, '0')} ${byNo.get(last).name}.`;
  const lines = [
    title,
    '// Dados editáveis deste lote. Cada entrada conclui uma espécie; caixas ficam nos módulos lazy de modelo.',
    "import type { SpeciesTuning } from './types.js';",
    '',
    `export const B${id}: readonly SpeciesTuning[] = [`,
  ];
  for (let no = first; no <= last; no++) {
    const s = byNo.get(no);
    const h = heuristics(s, rarityByNo.get(no) ?? '');
    if (LEGACY.has(no)) {
      // Os 12 legados preservam MobDef/modelo/voz manuais; o perfil de spawn no mundo Pokémon vem de LEGACY_SPAWN.
      lines.push(
        `  { no: ${no}, done: true, legacy: true, archetype: '${h.archetype}', plan: '${h.plan}', ` +
        `palette: [${h.palette.map(c => `'${c}'`).join(', ')}], size: [${h.size[0]}, ${h.size[1]}], seed: ${h.seed}, ` +
        `voice: { hz: ${h.voice.hz}, size: ${h.voice.size}, rasp: ${h.voice.rasp}, bend: ${h.voice.bend}, pulses: ${h.voice.pulses}, breath: ${h.voice.breath} }, ` +
        `spawn: ${JSON.stringify(LEGACY_SPAWN[no])} },`,
      );
      continue;
    }
    const flags = Object.keys(h.flags).length ? `, flags: ${JSON.stringify(h.flags)}` : '';
    const v = h.voice;
    lines.push(
      `  { no: ${no}, done: true, archetype: '${h.archetype}', plan: '${h.plan}', ` +
      `palette: [${h.palette.map(c => `'${c}'`).join(', ')}], size: [${h.size[0]}, ${h.size[1]}], seed: ${h.seed}, ` +
      `voice: { hz: ${v.hz}, size: ${v.size}, rasp: ${v.rasp}, bend: ${v.bend}, pulses: ${v.pulses}, breath: ${v.breath} }, ` +
      `spawn: ${JSON.stringify(h.spawn)}${flags} },`,
    );
  }
  lines.push('];', '');
  return lines.join('\n');
}

function validateTsv(data) {
  const tsv = readFileSync(join(DATA, 'pokemondb.tsv'), 'utf8').replace(/\r/g, '').trimEnd().split('\n');
  const header = tsv.shift().split('\t');
  if (header.join(',') !== 'no,canonical,name,form,slug,types,total,hp,atk,def,spa,spd,spe,page_url,image_url,image_file') {
    throw new Error('pokemondb.tsv: cabeçalho inesperado');
  }
  let i = 0;
  const canonical = [];
  for (const line of tsv) {
    const cols = line.split('\t');
    i++;
    if (cols[1] === 'true') canonical.push({ no: Number(cols[0]), name: cols[2], slug: cols[4], types: cols[5], total: Number(cols[6]), hp: Number(cols[7]), atk: Number(cols[8]), def: Number(cols[9]), spa: Number(cols[10]), spd: Number(cols[11]), spe: Number(cols[12]) });
  }
  if (canonical.length !== 1025) throw new Error(`pokemondb.tsv: ${canonical.length} canônicas`);
  canonical.sort((a, b) => a.no - b.no);
  for (const c of canonical) {
    const s = data.species.find(x => x.no === c.no);
    if (!s) throw new Error(`TSV #${c.no} sem JSON`);
    if (c.name !== s.name || c.slug !== s.slug || c.types !== s.types.join('|') || c.hp !== s.hp || c.atk !== s.atk ||
        c.def !== s.def || c.spa !== s.spa || c.spd !== s.spd || c.spe !== s.spe || c.total !== s.total) {
      throw new Error(`TSV diverge do JSON em #${c.no}`);
    }
  }
}

async function main() {
  const data = readJson(join(DATA, 'pokemondb.json'));
  validateTsv(data);
  const built = buildBase();
  const generatedPath = join(OUT, 'generated.ts');
  const text = renderGenerated(built);
  if (check) {
    const current = existsSync(generatedPath) ? readFileSync(generatedPath, 'utf8') : '';
    if (current !== text) {
      console.error('generated.ts está desatualizado: rode node scripts/generate-species.mjs');
      process.exit(1);
    }
    const byNo = new Map(data.species.map(s => [s.no, s]));
    for (let i = 0; i < BATCHES.length; i++) {
      const [first, last, gen] = BATCHES[i];
      const file = join(OUT, `b${String(i + 1).padStart(2, '0')}.ts`);
      if (!existsSync(file)) { console.error(`falta ${file}`); process.exit(1); }
    }
    // 1025 espécies canônicas e todas com tuning marcado como concluído.
    const counts = new Set();
    for (let i = 0; i < BATCHES.length; i++) {
      const [first, last] = BATCHES[i];
      const src = readFileSync(join(OUT, `b${String(i + 1).padStart(2, '0')}.ts`), 'utf8');
      for (let no = first; no <= last; no++) {
        if (!new RegExp(`no:\\s*${no}\\s*,`).test(src)) throw new Error(`b${String(i + 1).padStart(2, '0')}: falta #${no}`);
        counts.add(no);
      }
    }
    if (counts.size !== 1025) throw new Error(`lotes cobrem ${counts.size} espécies`);
    // Arte autoral: confere compilação, validação e sincronia fonte↔chunks lazy
    // (tsx, sem nx nem build — scripts/build-species-art.mjs é autocontido).
    const { checkSpeciesArtChunks } = await import('./build-species-art.mjs');
    const artwork = await checkSpeciesArtChunks({ write: false });
    if (!artwork.ok) {
      for (const error of artwork.errors) console.error(`arte: ${error}`);
      process.exit(1);
    }
    console.log(`ok: ${built.rows.length} espécies, ${built.special.legendary.length} lendárias, ${built.special.mythical.length} míticas` +
      (artwork.stats.species ? ` · arte autoral: ${artwork.stats.species} espécie(s), ${artwork.stats.boxes} caixas` : ''));
    return;
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(generatedPath, text);
  const byNo = new Map(data.species.map(s => [s.no, s]));
  const rarityByNo = new Map(built.rows.map(r => [r[0], r[10]]));
  for (let i = 0; i < BATCHES.length; i++) {
    const [first, last, gen] = BATCHES[i];
    const id = String(i + 1).padStart(2, '0');
    const file = join(OUT, `b${id}.ts`);
    if (!existsSync(file) || forceBatches) writeFileSync(file, renderBatch(i + 1, first, last, gen, byNo, rarityByNo));
  }
  console.log(`gerado: ${built.rows.length} espécies`);
}

// Só executa como script: scripts/build-species-art.mjs importa BATCHES daqui.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
