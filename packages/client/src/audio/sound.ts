// Peças de que os sons e as músicas são feitos. mixer.ts as toca.

export type Bus = 'volumeBlocks' | 'volumePlayer' | 'volumeAmbient' | 'volumeMobs' | 'volumeUi' | 'volumeMusic';
export interface Layer {
  wave: 'sine' | 'triangle' | 'sawtooth' | 'square' | 'noise';
  hz: number; end: number; duration: number; level: number; delay: number; attack: number;
  /** Segundos no nível cheio antes da queda. Sem ele, cai logo depois do ataque. */
  sustain?: number;
  /** Corte do passa-baixas, em Hz. */
  cut?: number;
  /** Três ressonâncias da boca, em Hz, no começo e no fim: transforma a onda em vogal. */
  mouth?: [from: number[], to: number[]];
}
export interface Sound { bus: Bus; layers: Layer[]; volume: number; pitch: number }

export function tone(hz: number, duration: number, level: number, end = hz, delay = 0, attack = .003): Layer {
  return { wave: 'sine', hz, end, duration, level, delay, attack };
}
export function reed(...args: Parameters<typeof tone>): Layer { return { ...tone(...args), wave: 'triangle' }; }
export function noise(...args: Parameters<typeof tone>): Layer { return { ...tone(...args), wave: 'noise' }; }
