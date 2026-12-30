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
      const grid = document.createElement('div');
      grid.className = 'dex';
      for (const [kind, number, name, type, color] of dex) {
        const found = seen.has(kind);
        const card = document.createElement('article');
        card.style.setProperty('--type', color);
        const picture = portrait(kind);
        picture.setAttribute('aria-hidden', 'true');
        if (!found) picture.className = 'unseen';
        card.append(element('small', '', `#${String(number).padStart(3, '0')}`), picture,
          element('strong', '', found ? name : '???'), element('small', '', found ? type : 'Não registrado'));
        grid.append(card);
      }
      return [
        grid,
        element('p', 'g-text journal-desktop', `Mire na criatura e pressione ${keyFor('register')} para registrar. Com a Pokébola na mão, pressione ${keyFor('use')} mirando a criatura para capturar ou o chão para soltar. Com uma Pokébola ocupada, use na criatura selvagem para duelar: Atacar [1], Defender [2], Especial [3] e Fugir [4]. Uma vitória evolui a forma na mesma Esfera. Zekrom vive no alto das montanhas e Kyogre, na água: os dois pedem a Esfera Mestra. Use ${keyFor('mount')} para montar ou desmontar.`),
        element('p', 'g-text journal-touch', 'Arraste a tela para mirar e toque em Registrar. Selecione a Pokébola na barra rápida e toque em Usar mirando na criatura para capturá-la, ou no chão para soltá-la. Com uma Pokébola ocupada, toque em Desafiar na criatura selvagem para duelar: toque em Atacar, Defender, Especial ou Fugir. Uma vitória evolui a forma na mesma Esfera. Zekrom vive no alto das montanhas e Kyogre, na água: os dois pedem a Esfera Mestra. Perto de uma montaria, toque em Montar. Use Subir e Descer para voar e Sair para desmontar.'),
      ];
    },
  };
}
