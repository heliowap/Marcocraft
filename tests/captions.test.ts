import { expect, test } from 'vitest';
import { MOB, SPECIES } from '@marcocraft/shared';
import { captionOf, sideOf } from '../packages/client/src/audio/captions.js';
import { sound, soundNames } from '../packages/client/src/audio/events.js';
import { speciesName } from '../packages/client/src/aurora.js';

const classic = (kind: number) => speciesName(kind, false);

test('todo efeito tem legenda própria, menos os da interface', () => {
  for (const name of soundNames) {
    const text = captionOf(name, classic);
    if (sound(name)!.bus === 'volumeUi') expect(text, name).toBeUndefined();
    else expect(text, name).toMatch(/^\p{Lu}[^_]+$/u);
    expect(text ?? '', name).not.toMatch(/undefined/);
  }
  expect(captionOf('desconhecido', classic)).toBeUndefined();
});

test('materiais e Espécies derivam do nome do evento, com o nome do Tema', () => {
  expect(captionOf('step_grass', classic)).toBe(captionOf('step_metal', classic));
  expect(captionOf('bubble_7', classic)).toBe('Bolhas estouram');
  expect(captionOf(`mob_hurt_${MOB.VUVU}`, classic, false)).toBe('Vuvu se machuca');
  expect(captionOf(`mob_idle_${MOB.VUVU}`, kind => speciesName(kind, true), true)).toBe('Pikachu chama');
  expect(captionOf(`mob_idle_${MOB.VUVU}`, kind => speciesName(kind, false), false)).toBe('Vuvu chama');
});

test('as 1025 Espécies têm legenda nos dois Temas, com o nome de cada Tema', () => {
  const states = { idle: 'chama', hurt: 'se machuca', die: 'morre' };
  for (const species of SPECIES) {
    for (const state of ['idle', 'hurt', 'die'] as const) {
      const event = `mob_${state}_${species.kind}`;
      const auroraText = captionOf(event, kind => speciesName(kind, true), true);
      const classicText = captionOf(event, kind => speciesName(kind, false), false);
      expect(auroraText, event).toBe(`${species.name} ${states[state]}`);
      expect(classicText, event).toBe(`${species.classicName ?? species.name} ${states[state]}`);
      expect(auroraText).not.toMatch(/undefined/);
      expect(classicText).not.toMatch(/undefined/);
    }
  }
});

test('a seta aponta o lado do som e some para o que está à vista, junto ou sem lugar', () => {
  const ear = { x: 100, y: 64, z: 100, yaw: 0, pitch: 0 }; // Olha para -Z; +X fica à direita.
  const at = (x: number, z: number, y = 64) => ({ x: 100 + x, y, z: 100 + z });
  expect([sideOf(ear, at(0, -5)), sideOf(ear, at(5, 0)), sideOf(ear, at(-5, 0)), sideOf(ear, at(2, 5))]).toEqual([0, 1, -1, 1]);
  expect([sideOf(ear, undefined), sideOf(ear, at(.3, .3, 62.4))]).toEqual([0, 0]);
  const turned = { ...ear, yaw: Math.PI / 2 }; // Olha para -X.
  expect([sideOf(turned, at(-5, 0)), sideOf(turned, at(0, -5)), sideOf(turned, at(0, 5))]).toEqual([0, 1, -1]);
});
