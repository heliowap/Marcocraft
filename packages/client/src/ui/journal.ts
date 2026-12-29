import { aurora, dex, guide } from '../aurora.js';
import { portrait } from '../entities.js';

/** Pokédex recolhida, com o progresso do jogador. Null fora do Tema Aurora. */
export function createJournal(): HTMLElement | null {
  if (!aurora || !guide) return null;
  const seen = guide;
  const details = document.createElement('details');
  details.className = 'journal';
  const text = (tag: string, className: string, content: string) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = content;
    return el;
  };
  details.append(
    text('summary', '', 'Pokédex · ' + seen.progress),
    text('p', 'journal-desktop', 'Mire na criatura e pressione G para registrar. Com a Pokébola na mão, clique com o botão direito na criatura para capturar ou no chão para soltar. Use R para montar ou desmontar.'),
    text('p', 'journal-touch', 'Arraste a tela para mirar e toque em Registrar. Selecione a Pokébola na barra rápida e toque em Usar mirando na criatura para capturá-la, ou no chão para soltá-la. Perto de uma montaria, toque em Montar. Use Subir e Descer para voar e Sair para desmontar.'),
  );
  // Os retratos são desenhados só na primeira abertura.
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    const grid = document.createElement('div');
    grid.className = 'dex';
    for (const [kind, number, name, type, color] of dex) {
      const found = seen.has(kind);
      const card = document.createElement('article');
      card.style.background = color;
      const picture = portrait(kind);
      if (!found) picture.style.filter = 'brightness(0.22)';
      card.append(text('small', '', '#' + String(number).padStart(3, '0') + ' · ' + type), picture, found ? '✓ ' + name : '???');
      grid.append(card);
    }
    details.append(grid);
  }, { once: true });
  return details;
}
