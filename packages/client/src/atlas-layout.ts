// Mantido sem dependências de DOM para compartilhar com os workers.
export const COLS = 64;
export const TILE = 16;
export const ATLAS_SIZE = COLS * TILE;
/** Canto do tile no atlas, em pixels. */
export const atlasX = (tile: number) => (tile % COLS) * TILE;
export const atlasY = (tile: number) => Math.floor(tile / COLS) * TILE;
