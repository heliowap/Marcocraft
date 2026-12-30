// Regras do chat, sem DOM: tempo na tela, histórico de enviados e completar com Tab.

import {
  ITEMS, MOBS, NAMED_TIMES, SPECIES, isItemEligible, isMobEligible, type WorldTheme,
} from '@marcocraft/shared';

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

const normalize = (s: string): string => s.replace(/♀/g, ' f ').replace(/♂/g, ' m ')
  .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function itemNames(theme: WorldTheme): string[] {
  return ITEMS.flatMap(item => item && isItemEligible(item.id, theme) ? [item.name] : []);
}

function summonNames(theme: WorldTheme): string[] {
  const names = new Set<string>();
  for (const species of SPECIES) {
    if (!isMobEligible(species.kind, theme)) continue;
    names.add(species.name.toLowerCase());
    names.add(species.slug);
    if (species.classicName) names.add(species.classicName.toLowerCase());
  }
  for (const mob of Object.values(MOBS)) {
    if (mob && isMobEligible(mob.kind, theme) && !SPECIES.some(s => s.kind === mob.kind)) names.add(mob.name.toLowerCase());
  }
  return [...names];
}

function argumentOptions(command: string, args: string[], names: string[], theme: WorldTheme): string[] {
  const at = args.length;
  switch (command) {
    case 'gamemode': return at === 0 ? ['criativo', 'espectador', 'sobrevivencia'] : at === 1 ? names : [];
    case 'time': return at === 0 ? [...TIMES, 'set'] : at === 1 && args[0] === 'set' ? TIMES : [];
    case 'weather': return at === 0 ? ['chuva', 'limpo', 'neve'] : [];
    case 'give': {
      const items = itemNames(theme);
      return at === 0 ? [...names, ...items] : at === 1 && names.includes(args[0]) ? items : [];
    }
    case 'summon': return []; // tratado em completions: aceita nomes com espaço
    case 'tp': case 'kill': case 'op': case 'kick': case 'ban': return at === 0 ? names : [];
    default: return [];
  }
}

/** Opções para a palavra que termina em `caret`; `start` é onde ela começa. Sem opções, lista vazia. */
export function completions(input: string, caret: number, names: string[], theme: WorldTheme = 'pokemon'): { start: number; options: string[] } {
  const before = input.slice(0, caret);
  if (!before.startsWith('/')) {
    const start = before.lastIndexOf(' ') + 1;
    const word = before.slice(start).toLowerCase();
    return { start, options: word ? names.filter(n => n.toLowerCase().startsWith(word)).sort((a, b) => a.localeCompare(b)) : [] };
  }
  const firstSpace = before.indexOf(' ');
  // Ainda digitando o nome do comando.
  if (firstSpace < 0) {
    const prefix = before.toLowerCase();
    return { start: 0, options: COMMANDS.map(command => '/' + command).filter(o => o.startsWith(prefix)).sort((a, b) => a.localeCompare(b)) };
  }
  const command = before.slice(1, firstSpace).toLowerCase();
  if (command === 'summon') {
    const start = firstSpace + 1;
    const typed = before.slice(start);
    const wanted = normalize(typed);
    const options = summonNames(theme).filter(name => normalize(name).startsWith(wanted))
      .sort((a, b) => a.localeCompare(b));
    return { start, options };
  }
  const start = before.lastIndexOf(' ') + 1;
  const word = before.slice(start).toLowerCase();
  const words = before.slice(0, start).split(' ').filter(Boolean);
  const options = argumentOptions(command, words.slice(1), names, theme);
  return { start, options: [...new Set(options)].filter(o => o.toLowerCase().startsWith(word)).sort((a, b) => a.localeCompare(b)) };
}
