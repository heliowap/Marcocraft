import { expect, it } from 'vitest';
import { renameKeys } from '../packages/client/src/legacy-storage.js';

function storageWith(entries: Record<string, string>): Storage {
  const map = new Map(Object.entries(entries));
  return {
    get length() { return map.size; },
    key: i => [...map.keys()][i] ?? null,
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, value); },
    removeItem: key => { map.delete(key); },
    clear: () => map.clear(),
  };
}

it('leva as preferências antigas às chaves novas sem perder as já trocadas', () => {
  const storage = storageWith({ 'blocaria.name': 'Ana', 'blocaria.theme': 'classic', 'marcocraft.theme': 'aurora', outro: 'x' });
  renameKeys(storage);
  expect(storage.getItem('marcocraft.name')).toBe('Ana');
  expect(storage.getItem('marcocraft.theme')).toBe('aurora');
  expect(storage.getItem('blocaria.name')).toBeNull();
  expect(storage.getItem('outro')).toBe('x');
});
