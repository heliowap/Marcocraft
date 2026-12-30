import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { BLOCKS, MOB } from '@marcocraft/shared';
import { sound } from '../packages/client/src/audio/events.js';
import { auroraEvents } from '../packages/client/src/audio/aurora-events.js';
import { createRng } from '../packages/client/src/audio/random.js';
import { auroraPieces, bars, chord, songs } from '../packages/client/src/audio/aurora-music.js';
import { classicPieces, Music } from '../packages/client/src/audio/music.js';
import { dex } from '../packages/client/src/aurora.js';
import { createSettings } from '../packages/client/src/settings.js';

test('todo envio do servidor tem som; novos nomes dinâmicos exigem cobertura explícita', () => {
  const dir = 'packages/server/src';
  const dynamic = new Set(['`break_${def.soundType}`', '`place_${blockDef(bid).soundType}`', '`mob_hurt_${e.kind}`', '`mob_die_${e.kind}`']);
  let count = 0;
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!String(file).endsWith('.ts')) continue;
    const src = readFileSync(`${dir}/${file}`, 'utf8');
    for (const [,args] of src.matchAll(/\.sendSoundAt\(([^;]+)\);/g)) {
      const name = args.split(',').at(-2)!.trim();
      count++;
      if (dynamic.has(name)) continue;
      const literals = [...name.matchAll(/['"`]([^'"`]+)['"`]/g)];
      expect(literals.length, name).toBeGreaterThan(0);
      for (const [,event] of literals) expect(sound(event), event).toBeDefined();
    }
  }
  expect(count).toBeGreaterThan(15);
  for (const id of Object.values(MOB).filter(n => n < 100)) {
    for (const action of ['idle','hurt','die']) expect(sound(`mob_${action}_${id}`)?.bus).toBe('volumeMobs');
  }
  expect(sound('desconhecido')).toBeUndefined();
});

test('todas as superfícies usam o volume e o tom da ação', () => {
  for (const material of new Set(BLOCKS.flatMap(b => b ? [b.soundType] : []))) {
    for (const [action, [volume, pitch]] of Object.entries({ step:[.15,1], hit:[.25,.5], break:[1,.8], place:[1,.8], fall:[.5,.75] })) {
      expect(sound(`${action}_${material}`)).toMatchObject({ volume, pitch, bus:'volumeBlocks' });
    }
  }
  for (let i=1; i<10; i++) expect(sound(`bubble_${i}`)!.layers[0].hz).toBeGreaterThan(sound(`bubble_${i-1}`)!.layers[0].hz);
});

test('os volumes têm limites independentes e música baixa', () => {
  const settings = createSettings({ getItem:()=>null, setItem:()=>true });
  expect(settings.values.volumeMusic).toBeLessThan(.3);
  settings.set('volumeMusic', -1);
  settings.set('volumeAmbient', 42);
  expect(settings.values).toMatchObject({ volumeMusic:0,volumeAmbient:1,volumeMaster:.8 });
});

test('agenda uma vez por nota, com antecedência, silêncio entre peças e cancelamento ao sair', () => {
  const scheduled: number[] = [];
  const music = new Music((_, at) => scheduled.push(at), () => {});
  music.select('menu',0);
  music.tick(.5);
  expect(scheduled[0]).toBeGreaterThan(.5);
  const menu = classicPieces.find(p=>p.scene==='menu')!.score();
  for (let t=.5;t<menu.duration+74;t+=.15) music.tick(t);
  expect(scheduled).toHaveLength(menu.notes.length);
  music.select('day',200);
  music.tick(203);
  expect(scheduled.length).toBeGreaterThan(menu.notes.length);
  const n = scheduled.length;
  music.select(null,204);
  music.tick(600);
  expect(scheduled).toHaveLength(n);
  for (const p of [...classicPieces, ...auroraPieces]) {
    expect(p.score().duration, p.name).toBeGreaterThan(55);
    expect(p.score().notes.every(note=>Number.isFinite(note.time))).toBe(true);
  }
});

test('nos dois Temas cada uma das 1025 Espécies tem idle/hurt/die com voz e camadas válidas', () => {
  const valid = (soundName: string, result: ReturnType<typeof sound>) => {
    expect(result, soundName).toBeDefined();
    expect(result!.bus, soundName).toBe('volumeMobs');
    expect(result!.layers.length, soundName).toBeGreaterThan(0);
    for (const l of result!.layers) {
      expect(Math.min(l.hz, l.end), soundName).toBeGreaterThan(20);
      expect(l.duration, soundName).toBeGreaterThan(Math.max(l.attack, l.sustain ?? 0) + .003);
    }
  };
  for (const [kind, , name] of dex) for (const state of ['idle', 'hurt', 'die']) {
    const event = `mob_${state}_${kind}`;
    const own = sound(event, true);
    valid(event, own);
    expect(own!.layers.some(l => l.mouth), name).toBe(true);
    const classic = sound(event, false);
    valid(event, classic);
    expect(classic!.layers.some(l => l.mouth), name).toBe(false);
  }
  for (const name of auroraEvents.keys()) expect(sound(name, false), `${name} também existe no Tema clássico`).toBeDefined();
  expect(sound('break_stone', true)).toBe(sound('break_stone', false));
  for (const [name, versions] of auroraEvents) for (const l of versions.flatMap(v => v.layers)) {
    expect(Math.min(l.hz, l.end), name).toBeGreaterThan(20);
    expect(l.duration, name).toBeGreaterThan(Math.max(l.attack, l.sustain ?? 0) + .004);
  }
});

test('o sorteio de versão do chamado aceita RNG semeado e é reproduzível', () => {
  const event = `mob_idle_${MOB.BUVANA}`;
  const versions = auroraEvents.get(event)!;
  expect(versions.length).toBeGreaterThan(1);
  expect(sound(event, true, () => 0)).toBe(versions[0]);
  expect(sound(event, true, () => .999999)).toBe(versions[versions.length - 1]);
  const sequence = (seed: number) => {
    const rng = createRng(seed);
    return Array.from({ length: 8 }, () => versions.indexOf(sound(event, true, rng)!));
  };
  expect(sequence(99)).toEqual(sequence(99));
  expect(sequence(99)).toContain(0);
  expect(sequence(99)).toContain(1);
});

test('as músicas do Tema Pokémon têm compassos completos e melodia dentro do acorde', () => {
  for (const { name, form, sections } of songs) {
    for (const letter of form) expect(sections[letter], `${name} ${letter}`).toBeDefined();
    for (const [letter, { chords, melody }] of Object.entries(sections)) {
      const harmony = chords.split(' ').map(chord), tune = bars(melody);
      expect(tune, `${name} ${letter}`).toHaveLength(harmony.length);
      tune.forEach((bar, i) => {
        const where = `${name} ${letter}${i + 1}`;
        expect(bar.reduce((sum, [, beats]) => sum + beats, 0), where).toBe(4);
        // Nota longa fora do acorde soa errada; as de passagem são livres.
        for (const [key, beats] of bar) if (key && beats >= 2) expect(harmony[i].notes.map(n => n % 12), where).toContain(key % 12);
      });
    }
  }
  for (const scene of new Set(classicPieces.map(p => p.scene))) expect(auroraPieces.some(p => p.scene === scene), scene).toBe(true);
});

test('a batalha entra logo, repete sem pausa e devolve o lugar depois de um silêncio', () => {
  const at: number[] = [], battle = auroraPieces.find(p => p.scene === 'battle')!.score();
  const music = new Music((_, time) => at.push(time), () => {}, auroraPieces);
  music.select('battle', 100);
  let t = 100;
  for (; t < 101 + battle.duration + 2; t += .15) music.tick(t);
  expect(at[0]).toBeLessThan(100.8);
  expect(at.length).toBeGreaterThan(battle.notes.length);
  const heard = at.length;
  music.select('day', t);
  for (const end = t + 19; t < end; t += .15) music.tick(t);
  expect(at).toHaveLength(heard);
  for (const end = t + 3; t < end; t += .15) music.tick(t);
  expect(at.length).toBeGreaterThan(heard);
  expect(new Music(() => {}, () => {}, classicPieces).has('battle')).toBe(false);
});
