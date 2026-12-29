// Decide quando sair de «Carregando terreno», para a espera sempre terminar.

/** Tempo sem nada novo até desistir de esperar o resto. Sem fonte. */
export const TERRAIN_STALL_MS = 10_000;
/** Teto por quadro: a aba oculta não conta como espera. */
const MAX_STEP_MS = 1000;

export interface TerrainState {
  /** 0 a 1, da área pedida para entrar. */
  done: number;
  /** O chunk do jogador já tem malha. */
  ground: boolean;
  /** Qualquer número que mude quando chega ou fica pronto mais um chunk, de perto ou de longe. */
  activity: number;
}

/** Devolve a função a chamar uma vez por quadro, com o tempo desde o anterior em ms. */
export function createTerrainGate(): (state: TerrainState, elapsed: number) => 'wait' | 'enter' | 'fail' {
  let activity = -1, still = 0;
  return (state, elapsed) => {
    if (state.done >= 1) return 'enter';
    if (state.activity !== activity) {
      activity = state.activity;
      still = 0;
      return 'wait';
    }
    still += Math.min(elapsed, MAX_STEP_MS);
    if (still < TERRAIN_STALL_MS) return 'wait';
    return state.ground ? 'enter' : 'fail';
  };
}
