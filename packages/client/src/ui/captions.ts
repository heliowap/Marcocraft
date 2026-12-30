// Lista de legendas dos sons próximos.

import './captions.css';
import { aurora, speciesName } from '../aurora.js';
import { captionOf, sideOf, type Ear, type Point } from '../audio/captions.js';
import type { SettingsStore } from '../settings.js';

/** Tempo na tela e brilho final: sem fonte. A wiki só diz que o texto perde o branco enquanto o som se afasta no tempo. */
const SHOW_MS = 3000;
const FRESH = 255, FADED = 75;

export interface Captions {
  /** Um som tocou; `at` em blocos, ausente quando é do próprio jogador ou de todo o ambiente. */
  hear(name: string, at?: Point): void;
  /** Uma vez por quadro, com a posição e o olhar da câmera. */
  update(ear: Ear): void;
}

export function createCaptions(root: HTMLElement, settings: SettingsStore): Captions {
  // Quem usa leitor de tela já ouve os sons; anunciar cada um taparia o resto.
  root.insertAdjacentHTML('beforeend', '<div id="captions" aria-hidden="true"></div>');
  const list = root.querySelector<HTMLElement>('#captions')!;
  const lines = new Map<string, { row: HTMLElement; left: HTMLElement; right: HTMLElement; at?: Point; since: number; side?: number; shade?: number }>();

  function add(text: string) {
    const row = document.createElement('div'), label = document.createElement('span');
    const left = document.createElement('i'), right = document.createElement('i');
    label.textContent = text;
    row.append(left, label, right);
    list.append(row);
    const line = { row, left, right, since: 0 };
    lines.set(text, line);
    return line;
  }

  settings.subscribe(key => {
    if (key !== 'captions' || settings.values.captions) return;
    lines.clear();
    list.replaceChildren();
  });

  return {
    hear(name, at) {
      if (!settings.values.captions) return;
      const text = captionOf(name, kind => speciesName(kind, aurora), aurora);
      if (text) Object.assign(lines.get(text) ?? add(text), { at, since: performance.now() });
    },
    update(ear) {
      const now = performance.now();
      for (const [text, line] of lines) {
        const age = (now - line.since) / SHOW_MS;
        if (age >= 1) { line.row.remove(); lines.delete(text); continue; }
        const side = sideOf(ear, line.at);
        if (side !== line.side) {
          line.side = side;
          line.left.textContent = side < 0 ? '<' : '';
          line.right.textContent = side > 0 ? '>' : '';
        }
        const shade = Math.round(FRESH + (FADED - FRESH) * Math.max(0, age));
        if (shade !== line.shade) {
          line.shade = shade;
          line.row.style.color = `rgb(${shade} ${shade} ${shade})`;
        }
      }
    },
  };
}
