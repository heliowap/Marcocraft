// Formato dos vértices do terreno na placa de vídeo: 16 bytes por vértice. O worker empacota e o shader de renderer.ts desfaz.

/** Posições em 1/128 de bloco: exato para os recortes de 1/16 e cobre os 256 de altura. */
export const POSITION_SCALE = 128;

export interface RawGeometry { pos: number[]; uv: number[]; col: number[]; light: number[]; ao: number[]; idx: number[]; count: number }
export interface PackedGeometry {
  /** x, y, z e oclusão (0 a 3). */
  place: Uint16Array;
  uv: Uint16Array;
  /** Vermelho, verde, azul e luz: céu × 16 + bloco. */
  tint: Uint8Array;
  idx: Uint16Array | Uint32Array;
  /** Altura mínima e máxima, para o descarte fora da câmera. */
  low: number; high: number;
}

export function packGeometry({ pos, uv, col, light, ao, idx, count }: RawGeometry): PackedGeometry {
  const place = new Uint16Array(count * 4), uvs = new Uint16Array(count * 2), tint = new Uint8Array(count * 4);
  let low = Infinity, high = -Infinity;
  for (let i = 0; i < count; i++) {
    const y = pos[i * 3 + 1];
    if (y < low) low = y;
    if (y > high) high = y;
    for (let k = 0; k < 3; k++) {
      place[i * 4 + k] = Math.round(pos[i * 3 + k] * POSITION_SCALE);
      tint[i * 4 + k] = Math.round(col[i * 3 + k] * 255);
    }
    place[i * 4 + 3] = ao[i];
    tint[i * 4 + 3] = light[i * 2] * 16 + light[i * 2 + 1];
    uvs[i * 2] = Math.round(uv[i * 2] * 65535);
    uvs[i * 2 + 1] = Math.round(uv[i * 2 + 1] * 65535);
  }
  return { place, uv: uvs, tint, idx: count > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), low, high };
}
