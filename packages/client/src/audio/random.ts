// RNG determinístico para presets, variações de chamado e exportação estável.
export function createRng(seed: number): () => number {
  let state = (Math.floor(seed) >>> 0) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Mistura partes estáveis em uma semente de 32 bits. */
export function seedFrom(...parts: Array<string | number>): number {
  let hash = 2166136261;
  for (const part of parts) {
    const text = typeof part === 'number' ? Math.round(part * 1000).toString(36) : String(part);
    hash = Math.imul(hash ^ hashString(text), 16777619) >>> 0;
  }
  return hash;
}
