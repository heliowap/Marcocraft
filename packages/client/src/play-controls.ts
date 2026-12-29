// Dono único do controle da partida: decide quando teclado, mouse e toque movem o jogador.

import type { Input } from './input.js';

/** Quem pode tirar o controle da partida. `fora` vale antes de entrar e depois de perder a conexão. */
export type ControlHolder = 'fora' | 'morte' | 'menu' | 'janela' | 'chat';

export interface PlayControls {
  /** Verdadeiro só quando ninguém segura o controle. */
  readonly active: boolean;
  /**
   * Tira o controle da partida. `back` atende o Esc enquanto este for o último a segurar;
   * sem `back`, Esc não faz nada. Repetir com o mesmo dono só troca o `back`.
   */
  hold(holder: ControlHolder, back?: () => void): void;
  /** Devolve a parte deste dono. A partida só retoma quando não sobra nenhum. */
  release(holder: ControlHolder): void;
  /** Trata Esc na sobreposição mais recente. Falso quando a partida está com o controle. */
  back(): boolean;
}

/** Começa segurado por `fora`: libere ao entrar no mundo. `onSuspend` avisa cada vez que a partida perde o controle. */
export function createPlayControls(
  input: Pick<Input, 'enabled' | 'keys' | 'leftDown' | 'rightDown' | 'endFrame' | 'lock' | 'unlock'>,
  touch: { readonly active: boolean; show(visible: boolean): void },
  onSuspend?: () => void,
): PlayControls {
  const holders = new Map<ControlHolder, (() => void) | undefined>();

  const suspend = () => {
    touch.show(false);
    input.enabled = false;
    input.keys.clear();
    input.leftDown = input.rightDown = false;
    input.endFrame();
    input.unlock();
  };
  const resume = () => {
    input.keys.clear();
    input.enabled = true;
    touch.show(true);
    if (!touch.active) input.lock();
  };

  const controls: PlayControls = {
    get active() { return holders.size === 0; },
    hold(holder, back) {
      const wasActive = controls.active;
      holders.set(holder, back);
      if (!wasActive) return;
      suspend();
      onSuspend?.();
    },
    release(holder) {
      if (holders.delete(holder) && controls.active) resume();
    },
    back() {
      if (controls.active) return false;
      [...holders.values()].at(-1)?.();
      return true;
    },
  };
  holders.set('fora', undefined);
  suspend();
  return controls;
}
