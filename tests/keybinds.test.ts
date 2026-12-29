import { expect, test } from 'vitest';
import { bindConflicts, BIND_GROUPS, DEFAULT_BINDS, keyName, loadBinds, saveBinds } from '../packages/client/src/keybinds.js';

const load = (saved: unknown) => loadBinds({ getItem: () => typeof saved === 'string' ? saved : JSON.stringify(saved) });

test('toda ação aparece uma vez na tela e nenhuma tecla padrão conflita', () => {
  const listed = BIND_GROUPS.flatMap(group => group.actions.map(([action]) => action));
  expect([...listed].sort()).toEqual(Object.keys(DEFAULT_BINDS).sort());
  for (const action of listed) expect(bindConflicts(DEFAULT_BINDS, action)).toEqual([]);
});

test.each(['{', 'null', '7', '[]'])('conteúdo gravado %s cai nas teclas padrão', saved => {
  expect(load(saved)).toEqual(DEFAULT_BINDS);
});

test('aproveita só as teclas válidas e nunca aceita Esc, que abre o menu', () => {
  expect(load({ inventory: 'KeyI', jump: 3, map: 'Escape', flyToggle: 'Space', drop: '' }))
    .toEqual({ ...DEFAULT_BINDS, inventory: 'KeyI', drop: '' });
});

test('conflito lista as outras ações; ações sem tecla não conflitam entre si', () => {
  const binds = { ...DEFAULT_BINDS, inventory: 'KeyM', chat: '', drop: '' };
  expect(bindConflicts(binds, 'inventory')).toEqual(['map']);
  expect(bindConflicts(binds, 'map')).toEqual(['inventory']);
  expect(bindConflicts(binds, 'chat')).toEqual([]);
});

test('grava e carrega de volta', () => {
  let stored = '';
  saveBinds({ setItem: (_, value) => { stored = value; return true; } }, { ...DEFAULT_BINDS, sprint: 'KeyF' });
  expect(load(stored).sprint).toBe('KeyF');
});

test('botões do mouse são teclas: gravação antiga ganha os padrões, conflitam e têm nome', () => {
  const old = load({ forward: 'KeyZ' });
  expect([old.attack, old.use, old.pickBlock, old.forward]).toEqual(['Mouse0', 'Mouse2', 'Mouse1', 'KeyZ']);
  expect(bindConflicts({ ...old, map: 'Mouse0' }, 'attack')).toEqual(['map']);
  expect(['Mouse0', 'Mouse1', 'Mouse2', 'Mouse3'].map(code => keyName(code)))
    .toEqual(['Botão esquerdo', 'Botão do meio', 'Botão direito', 'Botão 4']);
});

test('nome da tecla segue o teclado do jogador quando o navegador informa', () => {
  expect(['Space', 'KeyW', 'Digit4', 'Numpad5', ''].map(code => keyName(code))).toEqual(['Espaço', 'W', '4', 'Num 5', 'Sem tecla']);
  expect(keyName('Semicolon', new Map([['Semicolon', 'ç']]))).toBe('Ç');
});
