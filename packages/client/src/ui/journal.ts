import { aurora, guide } from '../aurora.js';
import { createPokedexView } from './pokedex-view.js';

export interface Journal {
  /** «Pokédex · 3/1025». */
  readonly label: string;
  /** Conteúdo da tela, desenhado na hora. `keyFor` dá o nome da tecla atual da ação. */
  render(keyFor: (action: 'register' | 'mount' | 'use') => string): Node[];
  /** Solta ouvintes quando a tela sai. */
  dispose(): void;
}

/**
 * Pokédex do jogador. Existe no Tema visual Aurora, em qualquer tema de mundo:
 * o tema do mundo decide quais espécies APARECEM nele, não a existência do caderno.
 * Em mundo Clássico as espécies novas não nascem, mas as descobertas já feitas em
 * mundos Pokémon seguem visíveis — o progresso local (`marcocraft.guide`) é do jogador.
 * O visual Clássico nunca a mostra.
 */
export function createJournal(): Journal | null {
  if (!aurora || !guide) return null;
  const seen = guide;
  let view: ReturnType<typeof createPokedexView> | null = null;
  return {
    get label() { return 'Pokédex · ' + seen.progress; },
    render(keyFor) {
      view?.dispose();
      view = createPokedexView({ seen, keyFor });
      return [view.root];
    },
    dispose() {
      view?.dispose();
      view = null;
    },
  };
}
