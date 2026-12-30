import { SPECIES } from '@marcocraft/shared';
import { aurora, dex, guide } from '../aurora.js';
import { portrait } from '../entities.js';

export interface Journal {
  /** «Pokédex · 3/12». */
  readonly label: string;
  /** Conteúdo da tela, desenhado na hora. `keyFor` dá o nome da tecla atual da ação. */
  render(keyFor: (action: 'register' | 'mount' | 'use') => string): Node[];
}

function element(tag: string, className: string, content: string): HTMLElement {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = content;
  return el;
}

/** Pokédex do jogador. Null fora do Tema Aurora. */
export function createJournal(): Journal | null {
  if (!aurora || !guide) return null;
  const seen = guide;
  return {
    get label() { return 'Pokédex · ' + seen.progress; },
    render(keyFor) {
      const own = [...SPECIES.values()].map(({ kind, name, element, legendary }, i) =>
        [kind, 'M' + String(i + 1).padStart(2, '0'), name, legendary ? 'Lendária · ' + element : element, legendary ? '#7a5a1c' : '#27528a'] as const);
      const grid = document.createElement('div');
      grid.className = 'dex';
      for (const [kind, number, name, type, color] of [...dex, ...own]) {
        const found = seen.has(kind);
        const card = document.createElement('article');
        card.style.setProperty('--type', color);
        const picture = portrait(kind);
        picture.setAttribute('aria-hidden', 'true');
        if (!found) picture.className = 'unseen';
        card.append(element('small', '', typeof number === 'number' ? `#${String(number).padStart(3, '0')}` : number), picture,
          element('strong', '', found ? name : '???'), element('small', '', found ? type : 'Não registrado'));
        grid.append(card);
      }
      return [
        grid,
        element('p', 'g-text journal-desktop', `Mire na criatura e pressione ${keyFor('register')} para registrar. Com a Pokébola na mão, pressione ${keyFor('use')} mirando a criatura para capturar ou o chão para soltar. As lendárias vivem no alto das montanhas e pedem a Esfera Mestra; as aquáticas só são soltas na água. Use ${keyFor('mount')} para montar ou desmontar.`),
        element('p', 'g-text journal-touch', 'Arraste a tela para mirar e toque em Registrar. Selecione a Pokébola na barra rápida e toque em Usar mirando na criatura para capturá-la, ou no chão para soltá-la. As lendárias vivem no alto das montanhas e pedem a Esfera Mestra. Perto de uma montaria, toque em Montar. Use Subir e Descer para voar e Sair para desmontar.'),
      ];
    },
  };
}
