import { aurora, guide } from '../aurora.js';
import { isPokemonWorld } from '../world-theme.js';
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
 * Pokédex do jogador. Só existe no Tema visual Aurora E em mundo de tema Pokémon.
 * Em mundo Clássico não há Pokédex, mesmo no visual Aurora, e o visual Clássico nunca a mostra.
 * O progresso local (`marcocraft.guide`) é compartilhado entre mundos Pokémon.
 */
export function createJournal(): Journal | null {
  if (!aurora || !guide || !isPokemonWorld()) return null;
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
