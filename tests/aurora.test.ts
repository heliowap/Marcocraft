import { expect, it } from 'vitest';
import { MOB, SPECIES } from '@marcocraft/shared';
import { FieldGuide } from '../packages/client/src/aurora';

function memory(value = '[]') {
  return {
    getItem: () => value,
    setItem: (_: string, data: string) => { value = data; return true; },
  };
}

it('registra uma vez por espécie e restaura o diário', () => {
  const storage = memory();
  const guide = new FieldGuide(storage);
  expect(guide.record(MOB.VUVU)).toContain('Descoberta');
  expect(guide.record(MOB.VUVU)).toBe('Pikachu');
  guide.record(MOB.PLAYER);
  guide.record(MOB.ITEM_DROP);
  expect(new FieldGuide(storage).progress).toBe(`1/${12 + SPECIES.size}`);
});

it('ignora dados inválidos e mantém descobertas se faltar espaço', () => {
  const storage = memory('{');
  storage.setItem = () => false;
  const guide = new FieldGuide(storage);
  expect(guide.record(MOB.LAMBARI)).toContain('sessão');
  expect(guide.has(MOB.LAMBARI)).toBe(true);
  expect(new FieldGuide(memory('[100,1,1,null]')).progress).toBe(`1/${12 + SPECIES.size}`);
});
