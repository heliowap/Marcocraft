// Escala da interface. Toda medida de layout usa "px de GUI": calc(N * var(--g)).

import type { SettingsStore } from '../settings.js';

export interface ScaleInput {
  /** Tamanho da página, em px CSS. */
  width: number;
  height: number;
  touch: boolean;
  /** 0 = automática. Acima do máximo da tela, vale o máximo. */
  preference: number;
}

/** Menor área que a interface precisa caber, em px de GUI, com escala maior que 1. */
const MIN_WIDTH = 320, MIN_HEIGHT = 240;

/** Maior inteiro que ainda deixa 320×240 px de GUI na tela; nunca menor que 1. */
function desktopAuto(width: number, height: number): number {
  return Math.max(1, Math.floor(Math.min(width / MIN_WIDTH, height / MIN_HEIGHT)));
}

/**
 * Automática no toque: fracionária, em passos de 1/8, igual em retrato e paisagem.
 * Em 844×390 dá 1,625. Ponto de ajuste do toque: nada fora daqui depende da fórmula.
 */
function touchAuto(width: number, height: number): number {
  const fit = Math.min(Math.min(width, height) / MIN_HEIGHT, Math.max(width, height) / MIN_WIDTH);
  return Math.max(1, Math.min(4, Math.floor(fit * 8) / 8));
}

/** `scale`: px CSS por px de GUI. `max`: maior preferência manual que esta tela aceita. */
export function guiScale({ width, height, touch, preference }: ScaleInput): { scale: number; max: number } {
  const auto = touch ? touchAuto(width, height) : desktopAuto(width, height);
  const max = Math.ceil(auto);
  return { scale: preference >= 1 ? Math.min(Math.floor(preference), max) : auto, max };
}

export interface GuiScale {
  /** px CSS por px de GUI. Inteiro no desktop. */
  readonly value: number;
  /** Maior opção manual a oferecer nesta tela. */
  readonly max: number;
  /** Recalcula. Só é preciso chamar quando o jogador troca entre mouse e toque. */
  refresh(): void;
  /** Avisa depois que `--g` mudou. Devolve o cancelamento. */
  subscribe(listener: (scale: number) => void): () => void;
}

/** Publica `--g` em :root e o mantém em dia com o tamanho da página e a preferência `guiScale`. */
export function installGuiScale(settings: SettingsStore, isTouch: () => boolean): GuiScale {
  const listeners = new Set<(scale: number) => void>();
  let current = { scale: 0, max: 1 };
  const refresh = () => {
    const before = current.scale;
    current = guiScale({
      width: window.innerWidth, height: window.innerHeight,
      touch: isTouch(), preference: settings.values.guiScale,
    });
    if (current.scale === before) return;
    document.documentElement.style.setProperty('--g', `${current.scale}px`);
    for (const listener of [...listeners]) listener(current.scale);
  };
  window.addEventListener('resize', refresh);
  settings.subscribe(key => { if (key === 'guiScale') refresh(); });
  refresh();
  return {
    get value() { return current.scale; },
    get max() { return current.max; },
    refresh,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
