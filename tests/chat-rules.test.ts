import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHAT_SHOW_MS, COMMANDS, chatOpacity, completions, createHistory } from '../packages/client/src/ui/chat-rules.js';

describe('chat', () => {
  it('a linha fica 9 s cheia e some no décimo', () => {
    expect([0, 9000, 9500, CHAT_SHOW_MS, CHAT_SHOW_MS + 1].map(chatOpacity)).toEqual([1, 1, 0.25, 0, 0]);
  });

  it('setas percorrem o que foi enviado e devolvem o rascunho', () => {
    const history = createHistory();
    expect(history.older('rascunho')).toBe('rascunho');
    for (const text of ['um', 'dois', 'dois']) history.push(text);
    expect(history.older('rascunho')).toBe('dois');
    expect(history.older('dois')).toBe('um');
    expect(history.older('um')).toBe('um');
    expect(history.newer('um')).toBe('dois');
    expect(history.newer('dois')).toBe('rascunho');
    expect(history.newer('rascunho')).toBe('rascunho');
  });

  it('completa comandos, argumentos e nomes pela palavra sob o cursor', () => {
    const names = ['Bia', 'Ana'];
    expect(completions('/g', 2, names)).toEqual({ start: 0, options: ['/gamemode', '/give'] });
    expect(completions('/gamemode c', 11, names)).toEqual({ start: 10, options: ['criativo'] });
    expect(completions('/tp ', 4, names)).toEqual({ start: 4, options: ['Ana', 'Bia'] });
    expect(completions('/give Ana pao', 13, names).options).toEqual(['pao']);
    expect(completions('oi a', 4, names)).toEqual({ start: 3, options: ['Ana'] });
    expect(completions('oi ', 3, names).options).toEqual([]);
    expect(completions('/nada x', 7, names).options).toEqual([]);
  });

  it('só oferece comandos que o servidor atende', () => {
    const server = readFileSync(new URL('../packages/server/src/commands.ts', import.meta.url), 'utf8');
    for (const command of COMMANDS) expect(server).toContain(`case '${command}'`);
  });
});
