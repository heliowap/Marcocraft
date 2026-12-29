// Regras do chat, sem DOM: tempo na tela, histórico de enviados e completar com Tab.

import { ITEMS, MOBS, NAMED_TIMES } from '@marcocraft/shared';

/** Mensagens guardadas para rolar. */
export const CHAT_MESSAGES = 100;
/** Tempo de uma linha com o chat fechado, em ms. */
export const CHAT_SHOW_MS = 10_000;

/** Opacidade de uma linha com o chat fechado: cheia por 9 s, some em 1 s. */
export function chatOpacity(age: number): number {
  const left = Math.max(0, Math.min(1, (CHAT_SHOW_MS - age) / 1000));
  return left * left;
}

/** ↑ e ↓ percorrem o que foi enviado; o rascunho volta ao passar da mensagem mais nova. */
export function createHistory(): { push(text: string): void; older(current: string): string; newer(current: string): string; reset(): void } {
  const sent: string[] = [];
  let index = 0, draft = '';
  return {
    push(text) {
      if (sent.at(-1) !== text) sent.push(text);
      if (sent.length > CHAT_MESSAGES) sent.shift();
      index = sent.length;
    },
    older(current) {
      if (index === 0) return current;
      if (index === sent.length) draft = current;
      return sent[--index];
    },
    newer(current) {
      if (index === sent.length) return current;
      return ++index === sent.length ? draft : sent[index];
    },
    reset() { index = sent.length; draft = ''; },
  };
}

const TIMES = Object.keys(NAMED_TIMES);

export const COMMANDS = [
  'ban', 'clear', 'desmontar', 'gamemode', 'give', 'heal', 'kick', 'kill', 'montar', 'op', 'save', 'seed',
  'setspawn', 'summon', 'time', 'tp', 'weather',
];

function argumentOptions(command: string, args: string[], names: string[]): string[] {
  const at = args.length;
  switch (command) {
    case 'gamemode': return at === 0 ? ['criativo', 'espectador', 'sobrevivencia'] : at === 1 ? names : [];
    case 'time': return at === 0 ? [...TIMES, 'set'] : at === 1 && args[0] === 'set' ? TIMES : [];
    case 'weather': return at === 0 ? ['chuva', 'limpo', 'neve'] : [];
    case 'give': {
      const items = ITEMS.flatMap(item => (item ? [item.name] : []));
      return at === 0 ? [...names, ...items] : at === 1 && names.includes(args[0]) ? items : [];
    }
    // O servidor lê um só termo: espécie com espaço no nome não dá para invocar.
    case 'summon': return at === 0 ? Object.values(MOBS).map(mob => mob.name.toLowerCase()).filter(n => !n.includes(' ')) : [];
    case 'tp': case 'kill': case 'op': case 'kick': case 'ban': return at === 0 ? names : [];
    default: return [];
  }
}

/** Opções para a palavra que termina em `caret`; `start` é onde ela começa. Sem opções, lista vazia. */
export function completions(input: string, caret: number, names: string[]): { start: number; options: string[] } {
  const before = input.slice(0, caret);
  const start = before.lastIndexOf(' ') + 1;
  const word = before.slice(start).toLowerCase();
  const words = before.slice(0, start).split(' ').filter(Boolean);
  let options: string[];
  if (!before.startsWith('/')) options = word ? names : [];
  else if (start === 0) options = COMMANDS.map(command => '/' + command);
  else options = argumentOptions(words[0].slice(1).toLowerCase(), words.slice(1), names);
  return { start, options: [...new Set(options)].filter(o => o.toLowerCase().startsWith(word)).sort((a, b) => a.localeCompare(b)) };
}
