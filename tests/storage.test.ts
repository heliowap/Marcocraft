import { expect, test } from 'vitest';
import { safeStorage } from '../packages/client/src/storage.js';

function browser(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const state = { full: false };
  return { data, state, getItem: (key: string) => data.get(key) ?? null, removeItem: (key: string) => { data.delete(key); },
    setItem: (key: string, value: string) => { if (state.full) throw new Error('cheio'); data.set(key, value); } };
}

test('bloqueado: guarda na memória, avisa que não gravou e nunca lança', () => {
  const storage = safeStorage(() => { throw new Error('bloqueado'); });
  expect(storage.getItem('a')).toBeNull();
  expect(storage.setItem('a', '1')).toBe(false);
  expect(storage.getItem('a')).toBe('1');
  storage.removeItem('a');
  expect(storage.getItem('a')).toBeNull();
});

test('cheio: o valor novo vale mais que o antigo gravado, até uma gravação dar certo', () => {
  const real = browser({ a: 'antigo' }), storage = safeStorage(() => real);
  real.state.full = true;
  expect(storage.setItem('a', 'novo')).toBe(false);
  expect(storage.getItem('a')).toBe('novo');
  real.state.full = false;
  expect(storage.setItem('a', 'gravado')).toBe(true);
  real.data.set('a', 'outra aba');
  expect(storage.getItem('a')).toBe('outra aba');
});
