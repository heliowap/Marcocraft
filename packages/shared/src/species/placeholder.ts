// Contrato de placeholder da fundação (F1): usado por espécies ainda não concluídas em um lote.
// O lote substitui o placeholder por modelo (F2a), voz (F2b), spawn (F3a) e comportamento (F3b) reais.

import type { Species, SpeciesModelMeta, SpeciesVoicePreset, SpeciesPalette } from './types.js';

export const FALLBACK_PALETTE: SpeciesPalette = ['#8d8d8d', '#5e5e5e', '#ded8c8', '#1b1a24'];

export const FALLBACK_VOICE: SpeciesVoicePreset = {
  hz: 300, size: 1, rasp: 0.05, bend: 1, pulses: 2, breath: 1200,
};

/** Dimensões/metadados síncronos do modelo; as caixas vêm do módulo lazy de F2a. */
export function speciesModelMeta(species: Species): SpeciesModelMeta {
  return {
    plan: species.plan,
    width: species.size[0],
    height: species.size[1],
    palette: species.palette,
    seed: species.seed,
  };
}

export function isPlaceholder(species: Species): boolean {
  return !species.done;
}
