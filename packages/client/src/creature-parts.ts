// Peças dos modelos de criaturas do Tema Pokémon: dados puros, sem WebGL. entities.ts monta as malhas; o retrato sai daqui.

export type Voxel = { x: number; y: number; z: number; w: number; h: number; d: number; color: string };
/** Caixa pelo centro: x para a direita, y para cima, -z para a frente. */
export const voxel = (x: number, y: number, z: number, w: number, h: number, d: number, color: string): Voxel =>
  ({ x, y, z, w, h, d, color });
export const midnight = '#142337';
export const ivory = '#fff2cd';

export type AuroraCreature = {
  /** O que não se mexe. */
  body: Voxel[];
  /** Asa direita, relativa ao ombro; a esquerda é espelhada. Bate sozinha. */
  wing?: Voxel[];
  /** Ombro direito; o padrão é o da sela das montarias. */
  wingAt?: [x: number, y: number, z: number];
  /** Gira para olhar. Caixas relativas ao pescoço. */
  head?: { y: number; z: number; boxes: Voxel[] };
  /** Dois pés, ou quatro patas se `z` não for 0; balançam ao andar. */
  feet?: { x: number; z: number; h: number; w: number; color: string; tip: string };
  /** Braços e barbatanas soltos; balançam ao andar. Um membro por caixa. */
  limbs?: Voxel[];
  /** Balança para os lados. Caixas relativas à base. */
  tail?: { y: number; z: number; boxes: Voxel[] };
};

export const mirror = (x: number, y: number, z: number, w: number, h: number, d: number, color: string): Voxel[] => [
  voxel(-x, y, z, w, h, d, color), voxel(x, y, z, w, h, d, color),
];
/** Olhos escuros com brilho, na face da frente (`z` é a superfície do rosto). */
export const eyes = (x: number, y: number, z: number, size = 0.067, color = midnight): Voxel[] => [
  ...mirror(x, y, z, size, size * 1.2, 0.024, color),
  ...mirror(x + size * .15, y + size * 0.23, z - 0.016, size * 0.35, size * 0.35, 0.012, '#fff8e1'),
];

export const SHOULDER: [number, number, number] = [.37, 1, -.2];

/** Todas as caixas em repouso, nas coordenadas do modelo. */
export function assemble({ body, wing, wingAt = SHOULDER, head, feet, limbs = [], tail }: AuroraCreature): Voxel[] {
  const boxes = [...body, ...limbs];
  for (const pivot of [head, tail]) if (pivot) for (const b of pivot.boxes) boxes.push({ ...b, y: b.y + pivot.y, z: b.z + pivot.z });
  for (const b of wing ?? []) boxes.push(...mirror(b.x + wingAt[0], b.y + wingAt[1], b.z + wingAt[2], b.w, b.h, b.d, b.color));
  if (feet) for (const z of feet.z ? [-feet.z, feet.z] : [0]) {
    boxes.push(...mirror(feet.x, feet.h / 2, z, feet.w, feet.h, feet.w, feet.color),
      ...mirror(feet.x, .04, z - .025, feet.w * 1.14, .08, feet.w + .07, feet.tip));
  }
  return boxes;
}

const FACE_LIGHT = { x: .85, left: .73, top: 1, under: .54, back: .7, front: .92 };

/** Desenha as caixas numa imagem quadrada RGBA, sem WebGL. `turn` e `tilt` em radianos: 0 e 0 é de frente. */
export function rasterize(boxes: Voxel[], size: number, turn = .55, tilt = .3): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(size * size * 4), depth = new Float32Array(size * size).fill(Infinity);
  const [ct, st, ci, si] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
  // Eixos da câmera no espaço do modelo. De frente, a direita da imagem é a esquerda da criatura (-x).
  const right = [-ct, 0, -st], view = [-st * ci, -si, ct * ci];
  const up = [-st * si, ci, ct * si];
  const dot = (a: number[], x: number, y: number, z: number) => a[0] * x + a[1] * y + a[2] * z;
  const spread = (a: number[], b: Voxel) => (Math.abs(a[0]) * b.w + Math.abs(a[1]) * b.h + Math.abs(a[2]) * b.d) / 2;
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  const flat = boxes.map(b => {
    const u = dot(right, b.x, b.y, b.z), v = dot(up, b.x, b.y, b.z), du = spread(right, b), dv = spread(up, b);
    x0 = Math.min(x0, u - du); x1 = Math.max(x1, u + du); y0 = Math.min(y0, v - dv); y1 = Math.max(y1, v + dv);
    return { b, u, v, du, dv };
  });
  const scale = size * .94 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const column = (u: number) => size / 2 + (u - cx) * scale, line = (v: number) => size / 2 - (v - cy) * scale;
  for (const { b, u, v, du, dv } of flat) {
    const rgb = [1, 3, 5].map(i => parseInt(b.color.slice(i, i + 2), 16));
    const half = [b.w / 2, b.h / 2, b.d / 2], at = [b.x, b.y, b.z];
    for (let py = Math.max(0, Math.floor(line(v + dv))); py < Math.min(size, line(v - dv)); py++) {
      for (let px = Math.max(0, Math.floor(column(u - du))); px < Math.min(size, column(u + du)); px++) {
        const a = (px + .5 - size / 2) / scale + cx, c = (size / 2 - py - .5) / scale + cy;
        let near = -Infinity, far = Infinity, axis = 0;
        for (let i = 0; i < 3; i++) {
          const from = right[i] * a + up[i] * c - at[i], along = view[i] || 1e-9;
          const t0 = (-half[i] - from) / along, t1 = (half[i] - from) / along;
          if (Math.min(t0, t1) > near) { near = Math.min(t0, t1); axis = i; }
          far = Math.min(far, Math.max(t0, t1));
        }
        const p = py * size + px;
        if (near > far || near >= depth[p]) continue;
        depth[p] = near;
        const toward = view[axis] < 0;
        const light = axis === 0 ? (toward ? FACE_LIGHT.x : FACE_LIGHT.left) : axis === 1 ? (toward ? FACE_LIGHT.top : FACE_LIGHT.under)
          : toward ? FACE_LIGHT.back : FACE_LIGHT.front;
        const shade = light ** (1 / 2.2);
        pixels.set([rgb[0] * shade, rgb[1] * shade, rgb[2] * shade, 255], p * 4);
      }
    }
  }
  return pixels;
}
