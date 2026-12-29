import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { BLOCKS, MOB } from '@marcocraft/shared';
import { sound } from '../packages/client/src/audio/events.js';
import { Music, pieces, score } from '../packages/client/src/audio/music.js';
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
  const menu = score(pieces.find(p=>p.scene==='menu')!);
  for (let t=.5;t<menu.duration+74;t+=.15) music.tick(t);
  expect(scheduled).toHaveLength(menu.notes.length);
  music.select('day',200);
  music.tick(203);
  expect(scheduled.length).toBeGreaterThan(menu.notes.length);
  const n = scheduled.length;
  music.select(null,204);
  music.tick(600);
  expect(scheduled).toHaveLength(n);
  for (const p of pieces) {
    expect(score(p).duration).toBeGreaterThan(55);
    expect(score(p).notes.every(note=>Number.isFinite(note.time))).toBe(true);
  }
});
