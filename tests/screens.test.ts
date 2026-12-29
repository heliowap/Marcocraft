import { expect, test } from 'vitest';
import { gainXp } from '../packages/shared/src/survival.js';
import { deathMessage, deathScore } from '../packages/client/src/ui/death-message.js';
import { volumeOptions } from '../packages/client/src/ui/options.js';

test('a morte vira frase com o nome; causa desconhecida aparece como veio', () => {
  expect(deathMessage('Ana', 'queda')).toBe('Ana caiu de um lugar alto');
  expect(deathMessage('Ana', 'ataque de Bia')).toBe('Ana morreu em um ataque de Bia');
  expect(deathMessage('Ana', 'constructor')).toBe('Ana morreu (constructor)');
  expect(deathMessage('Ana', '')).toBe('Ana morreu');
});

test.each([0, 6, 7, 100, 1234])('a pontuação recupera os %i pontos de experiência ganhos', points => {
  const { level, xp } = gainXp(0, 0, points);
  expect(deathScore(level, xp)).toBe(points);
});

test('volume novo aparece na tela de sons sem alterar a tela', () => {
  expect(volumeOptions({ fov: 70, volumeMaster: 1, volumeUi: 1, volumeNoteBlocks: 1 })).toEqual([
    { key: 'volumeMaster', label: 'Volume geral' }, { key: 'volumeUi', label: 'Interface' },
    { key: 'volumeNoteBlocks', label: 'Note Blocks' },
  ]);
});
