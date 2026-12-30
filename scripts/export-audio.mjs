// Execute na raiz: node scripts/export-audio.mjs [pasta] [Pokémon|Clássico] [--theme=] [--species=] [--batch=] [--limit=].
// O filtro é aplicado antes de sintetizar/gerar os sons: só os itens escolhidos viram WAV. Use --help para os exemplos.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const USAGE = `Uso: node scripts/export-audio.mjs [pasta] [Pokémon|Clássico] [opções]
  --theme=Pokémon|Clássico|aurora|classic  Tema de áudio (também EXPORT_THEME)
  --species=pikachu,25,1-31,kind:9          Espécie por nome/slug, nº da Pokédex, intervalo ou kind (EXPORT_SPECIES)
  --batch=b06,b01-b05                       Lote b01..b32 (EXPORT_BATCH)
  --limit=N                                 Máximo de eventos/peças selecionados (EXPORT_LIMIT)
  --out=pasta                               Pasta de saída (também 1º argumento posicional ou EXPORT_DIR)
Exemplos:
  node scripts/export-audio.mjs dist/audio "Clássico" --species=pikachu
  node scripts/export-audio.mjs dist/audio --theme=Pokémon --batch=b06 --limit=5
  EXPORT_THEME=Pokémon EXPORT_SPECIES=25 node scripts/export-audio.mjs dist/audio`;

function normalizeText(value) {
  return String(value).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function normalizeTheme(value) {
  if (value === undefined || value === null || String(value).trim() === '') return undefined;
  const key = normalizeText(value).replace(/[^a-z]/g, '');
  if (key === 'pokemon' || key === 'aurora') return 'Pokémon';
  if (key === 'classico' || key === 'classic') return 'Clássico';
  return undefined;
}

function parseList(value) {
  if (value === undefined || value === null) return undefined;
  const tokens = (Array.isArray(value) ? value : String(value).split(','))
    .flatMap(entry => String(entry).split(','))
    .map(normalizeText)
    .filter(Boolean);
  return tokens.length ? tokens : undefined;
}

function parseBatches(value) {
  const tokens = parseList(value);
  if (!tokens) return undefined;
  const pad = n => 'b' + String(n).padStart(2, '0');
  return tokens.flatMap(token => {
    const range = /^b?(\d+)\s*-\s*b?(\d+)$/.exec(token);
    if (range) {
      const lo = Number(range[1]), hi = Number(range[2]);
      if (lo < 1 || hi > 32 || lo > hi) throw new Error(`Intervalo de lote inválido: ${token}`);
      return Array.from({ length: hi - lo + 1 }, (_, i) => pad(lo + i));
    }
    const match = /^b?(\d+)$/.exec(token);
    if (match) {
      const number = Number(match[1]);
      if (number < 1 || number > 32) throw new Error(`Lote inválido: ${token}`);
      return [pad(number)];
    }
    return [token];
  });
}

function parseLimit(value) {
  if (value === undefined || value === null || String(value).trim() === '') return undefined;
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1) throw new Error(`Limite inválido: ${value}`);
  return limit;
}

export function parseExportFilter(argv = process.argv.slice(2), env = process.env) {
  const envTheme = env.EXPORT_THEME !== undefined ? normalizeTheme(env.EXPORT_THEME) : undefined;
  if (env.EXPORT_THEME && !envTheme) throw new Error(`Tema inválido em EXPORT_THEME: ${env.EXPORT_THEME}`);
  const filter = {
    dir: env.EXPORT_DIR ?? 'dist/audio',
    theme: envTheme,
    species: parseList(env.EXPORT_SPECIES),
    batches: parseBatches(env.EXPORT_BATCH),
    limit: parseLimit(env.EXPORT_LIMIT),
    help: false,
  };
  const positional = [], flags = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) { positional.push(arg); continue; }
    const eq = arg.indexOf('=');
    const key = eq >= 0 ? arg.slice(2, eq) : arg.slice(2);
    let value = eq >= 0 ? arg.slice(eq + 1) : undefined;
    if (key === 'help') { filter.help = true; continue; }
    if (value === undefined) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new Error(`Falta valor para --${key}`);
      value = argv[++i];
    }
    flags.push([key, value]);
  }
  if (positional.length > 2) throw new Error(`Argumentos posicionais demais: ${positional.slice(2).join(' ')}`);
  if (positional[0] !== undefined) filter.dir = positional[0];
  if (positional[1] !== undefined) {
    const theme = normalizeTheme(positional[1]);
    if (!theme) throw new Error(`Tema inválido: ${positional[1]}`);
    filter.theme = theme;
  }
  // Argumentos nomeados têm a última palavra sobre ambiente e posicionais.
  for (const [key, value] of flags) {
    switch (key) {
      case 'out': filter.dir = value; break;
      case 'theme': case 'tema': {
        const theme = normalizeTheme(value);
        if (!theme) throw new Error(`Tema inválido: ${value}`);
        filter.theme = theme;
        break;
      }
      case 'species': case 'especie': filter.species = parseList(value); break;
      case 'batch': case 'lote': filter.batches = parseBatches(value); break;
      case 'limit': filter.limit = parseLimit(value); break;
      default: throw new Error(`Argumento desconhecido: --${key}`);
    }
  }
  return filter;
}

function matchesSpecies(item, tokens) {
  if (!tokens) return true;
  const species = item.species;
  if (!species) return false;
  for (const raw of tokens) {
    const token = normalizeText(raw);
    if (token.startsWith('kind:')) {
      if (species.kind === Number(token.slice(5))) return true;
      continue;
    }
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (range) {
      const lo = Number(range[1]), hi = Number(range[2]);
      if (species.no !== undefined && species.no >= lo && species.no <= hi) return true;
      continue;
    }
    if (/^\d+$/.test(token)) {
      const number = Number(token);
      if (species.no !== undefined ? species.no === number : species.kind === number) return true;
      continue;
    }
    const names = [species.slug, species.name, species.classicName].filter(Boolean).map(normalizeText);
    if (names.includes(token)) return true;
  }
  return false;
}

function matchesBatch(item, batches) {
  if (!batches) return true;
  const batch = item.species?.batch;
  return !!batch && batches.includes(batch);
}

/** Filtra a lista de metadados (leve) antes de expandir versões ou sintetizar qualquer som. */
export function selectExportItems(items, filter = {}) {
  const selected = items.filter(item =>
    (!filter.theme || item.theme === filter.theme) &&
    matchesBatch(item, filter.batches) &&
    matchesSpecies(item, filter.species));
  return filter.limit ? selected.slice(0, filter.limit) : selected;
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  const filter = parseExportFilter(argv, env);
  if (filter.help) { console.log(USAGE); return; }
  const { createServer } = await import('vite');
  const { chromium } = await import('playwright');
  mkdirSync(filter.dir, { recursive: true });
  const server = await createServer({ root: 'packages/client', configFile: false, server: { host: '127.0.0.1', port: 0 } });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(server.resolvedUrls.local[0] + 'src/settings.ts');
    // Fase 1: só nomes e metadados das espécies; nenhum som é construído aqui.
    const descriptors = await page.evaluate(async () => {
      const { auroraEvents } = await import('/src/audio/aurora-events.ts');
      const { soundNames } = await import('/src/audio/events.ts');
      const { auroraPieces } = await import('/src/audio/aurora-music.ts');
      const { classicPieces } = await import('/src/audio/music.ts');
      const { speciesAudioMeta } = await import('/src/audio/voice.ts');
      const { speciesName } = await import('/src/aurora.ts');
      const mob = /^mob_(idle|hurt|die)_(\d+)$/;
      const states = { idle: 'chama', hurt: 'machucado', die: 'desmaia' };
      const makeEvent = (theme, event, withLabel) => {
        const match = mob.exec(event);
        let species, label;
        if (match) {
          const kind = Number(match[2]);
          species = speciesAudioMeta(kind) ?? { kind };
          if (withLabel) label = `${speciesName(kind, theme === 'Pokémon')} ${states[match[1]]}`;
        }
        return { theme, type: 'event', event, ...(species ? { species } : {}), ...(label ? { label } : {}) };
      };
      return [
        ...auroraPieces.map(p => ({ theme: 'Pokémon', type: 'music', piece: p.name, name: `pokemon ${p.name}` })),
        ...[...auroraEvents.keys()].map(event => makeEvent('Pokémon', event, true)),
        ...classicPieces.map(p => ({ theme: 'Clássico', type: 'music', piece: p.name, name: p.name })),
        ...soundNames.map(event => makeEvent('Clássico', event, false)),
      ];
    });
    // O filtro roda antes de gerar ou renderizar qualquer som.
    const selected = selectExportItems(descriptors, filter);
    if (!selected.length) throw new Error('Nenhum som ou peça de música corresponde ao filtro.');
    const items = await page.evaluate(async selected => {
      const { auroraEvents } = await import('/src/audio/aurora-events.ts');
      const expanded = [];
      for (const item of selected) {
        if (item.type === 'music') { expanded.push(item); continue; }
        if (item.theme === 'Pokémon') {
          const versions = auroraEvents.get(item.event);
          if (!versions?.length) throw new Error(`Evento sem som: ${item.event}`);
          const base = `pokemon ${item.label ?? item.event}`;
          versions.forEach((_, version) => expanded.push({
            ...item, version, name: versions.length > 1 ? `${base} ${version + 1}` : base,
          }));
        } else {
          expanded.push({ ...item, version: 0, name: item.event });
        }
      }
      return expanded;
    }, selected);

    const metrics = [], costs = [];
    let html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Marcocraft • Escuta</title>
      <style>body{background:#10232b;color:#eff;font:16px system-ui;margin:3vw}section{display:flex;align-items:center;gap:1em;flex-wrap:wrap;border-top:1px solid #456;padding:8px}b{width:13em}img{width:220px}small{color:#ade}</style>
      <h1>Marcocraft • Escuta</h1><p>Volumes padrão, sem normalização. Frequências de 60 Hz a 7 kHz, graves embaixo. Tempo ajustado à duração de cada som.</p>`;
    let theme;
    for (const item of items) {
      const { name } = item;
      if (theme !== item.theme) html += `<h2>Tema ${theme = item.theme}</h2>`;
      const { pcm, png, row, times } = await page.evaluate(async item => {
        const { name, theme, type, version = 0 } = item;
        const { sound } = await import('/src/audio/events.ts');
        const { auroraEvents } = await import('/src/audio/aurora-events.ts');
        const { classicPieces } = await import('/src/audio/music.ts');
        const { auroraPieces } = await import('/src/audio/aurora-music.ts');
        const { Mixer } = await import('/src/audio/mixer.ts');
        const { createSettings } = await import('/src/settings.ts');
        const { createRng, seedFrom } = await import('/src/audio/random.ts');
        const rate = 24000;
        const seed = seedFrom(theme, item.event ?? item.piece ?? name, version);
        let event;
        if (type === 'event') {
          event = theme === 'Pokémon'
            ? auroraEvents.get(item.event)?.[version]
            : sound(item.event, false, createRng(seed));
          if (!event) throw new Error(`Evento sem som: ${item.event}`);
        }
        const piece = type === 'music' ? [...auroraPieces, ...classicPieces].find(p => p.name === item.piece) : undefined;
        const track = piece?.score();
        const duration = track?.duration ?? Math.max(...event.layers.map(l => l.delay + l.duration)) + .015;
        const ctx = new OfflineAudioContext(1, Math.ceil(rate * duration), rate);
        const mixer = new Mixer(ctx, createSettings({ getItem: () => null }).values, { random: createRng(seed) });
        const times = [];
        if (track) {
          mixer.fade(0, duration);
          let i = 0;
          for (let t = 0; t < duration; t += .15) {
            const start = performance.now(), before = i;
            while (track.notes[i]?.time < t + .6) {
              const note = track.notes[i++];
              mixer.note(note.layers, note.time);
            }
            if (before !== i) times.push(performance.now() - start);
          }
        } else mixer.play(event);
        const data = (await ctx.startRendering()).getChannelData(0);
        const shorts = new Int16Array(data.length);
        let peak = 0, energy = 0, clips = 0, first = -1, last = 0;
        for (let i = 0; i < data.length; i++) {
          const level = Math.abs(data[i]);
          if (!Number.isFinite(level)) throw Error(name);
          if (level > .0001) { if (first === -1) first = i; last = i; }
          if (level >= 1) clips++;
          peak = Math.max(peak, level); energy += level * level;
          shorts[i] = Math.round(data[i] * 32767);
        }
        if (!peak || clips) throw Error(`${name}: pico ${peak}, ${clips} estouros`);
        const bytes = new Uint8Array(shorts.buffer);
        let raw = '';
        for (let i = 0; i < bytes.length; i += 16384) raw += String.fromCharCode(...bytes.subarray(i, i + 16384));
        // Goertzel em 64 bandas logarítmicas, janela de Hann de 512 amostras.
        const canvas = document.createElement('canvas');
        canvas.width = 144; canvas.height = 64;
        const g = canvas.getContext('2d');
        const window = Float64Array.from({ length: 512 }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / 511));
        for (let y = 0; y < 64; y++) {
          const f = 60 * (7000 / 60) ** (y / 63), coeff = 2 * Math.cos(2 * Math.PI * f / rate);
          for (let x = 0; x < 144; x++) {
            const base = Math.floor(x * data.length / 144) - 256;
            let a = 0, b = 0;
            for (let j = 0; j < 512; j++) {
              const c = coeff * a - b + (data[base + j] ?? 0) * window[j];
              b = a; a = c;
            }
            const power = Math.max(1e-10, (a * a + b * b - coeff * a * b) / 16384);
            const v = Math.max(0, 1 + Math.log10(power) / 9);
            g.fillStyle = `hsl(${220 - 175 * v} 83% ${6 + v * 80}%)`;
            g.fillRect(x, 63 - y, 1, 1);
          }
        }
        const row = {
          name, theme, group: event?.bus ?? piece.scene, peak, rms: Math.sqrt(energy / data.length),
          duration: data.length / rate, initial: first / rate, end: last / rate, clips,
        };
        return { pcm: btoa(raw), png: canvas.toDataURL(), row, times };
      }, item);
      costs.push(...times);
      metrics.push(row);
      const data = Buffer.from(pcm, 'base64'), header = Buffer.alloc(44);
      header.write('RIFF'); header.writeUInt32LE(36 + data.length, 4); header.write('WAVEfmt ', 8);
      header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
      header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28); header.writeUInt16LE(2, 32);
      header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(data.length, 40);
      const wav = Buffer.concat([header, data]);
      writeFileSync(`${filter.dir}/${name}.wav`, wav);
      writeFileSync(`${filter.dir}/${name}.png`, Buffer.from(png.split(',')[1], 'base64'));
      html += `<section><b>${name}<br><small>${row.group}</small></b><audio controls preload="none" src="data:audio/wav;base64,${wav.toString('base64')}"></audio><img src="${png}" alt="Espectrograma"><small>${row.duration.toFixed(2)} s • pico ${row.peak.toFixed(3)} • RMS ${row.rms.toFixed(4)}</small></section>`;
    }
    costs.sort((a, b) => a - b);
    const timing = { windows: costs.length, p95ms: costs[Math.floor(.95 * costs.length)], maxMs: costs.at(-1) };
    writeFileSync(`${filter.dir}/index.html`, html + '</html>');
    writeFileSync(`${filter.dir}/metrics.json`, JSON.stringify({ filter, timing, metrics }, null, 2));
    console.log(filter.dir, metrics.length, timing);
  } finally {
    await browser?.close();
    await server.close();
  }
}

const invoked = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : '';
if (import.meta.url === invoked) {
  main().catch(error => {
    console.error(error?.message ?? error);
    process.exitCode = 1;
  });
}
