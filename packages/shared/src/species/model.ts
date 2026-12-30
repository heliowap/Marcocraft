// Modelos voxel determinísticos (F2a): as caixas de cada espécie nascem do
// plano de corpo, paleta, porte e semente do catálogo. O módulo não depende de
// DOM nem de Three.js: serve ao cliente (módulos lazy por lote), à folha de
// contato e aos testes sem WebGL.

import type {
  BodyPlan, ModelBox, ModelPart, SpeciesModelMeta, SpeciesModelSpec, SpeciesPalette,
} from './types.js';

export const MODEL_BOX_MIN = 10;
export const MODEL_BOX_MAX = 30;
export const MODEL_HEIGHT_TOLERANCE = 0.15;
export const MODEL_WIDTH_TOLERANCE = 0.35;
export const SILHOUETTE_GRID_W = 32;
export const SILHOUETTE_GRID_H = 32;
export const SILHOUETTE_LIMIT = 0.965;

const PLANS: readonly BodyPlan[] = ['quad', 'biped', 'bird', 'fish', 'serpent', 'insect', 'blob', 'plant', 'float', 'mech'];
const PARTS: readonly ModelPart[] = ['body', 'head', 'limb', 'tail', 'wing'];
const DEFAULT_COLORS: SpeciesPalette = ['#8d8d8d', '#5e5e5e', '#ded8c8', '#1b1a24'];
const HEX = /^#[0-9a-f]{6}$/i;

const round = (v: number): number => Math.round(v * 10000) / 10000;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function isColor(value: unknown): value is string {
  return typeof value === 'string' && HEX.test(value.trim());
}

function paletteOf(palette: SpeciesPalette | undefined): [string, string, string, string] {
  const p = Array.isArray(palette) ? palette : [];
  const pick = (i: number): string => isColor(p[i]) ? (p[i] as string) : (DEFAULT_COLORS[i] ?? DEFAULT_COLORS[0]);
  return [pick(0), pick(1), pick(2), pick(3)];
}

/** PRNG determinístico (splitmix32) para não depender de Math.random. */
function rng(seed: number): () => number {
  let s = (Number.isFinite(seed) ? Math.trunc(seed) : 1) >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), 0x85ebca6b);
    t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35);
    t ^= t >>> 16;
    return (t >>> 0) / 4294967296;
  };
}

type AddBox = (
  x: number, y: number, z: number,
  w: number, h: number, d: number,
  color: string, part: ModelPart, floating?: boolean,
) => void;

type Builder = (add: AddBox, r: () => number, H: number, W: number, pal: readonly [string, string, string, string]) => void;

function eyes(
  add: AddBox, pal: readonly [string, string, string, string],
  hx: number, hy: number, hz: number, hw: number, hh: number, hd: number,
): void {
  const ew = Math.max(0.025, hw * 0.14);
  const eh = Math.max(0.02, hh * 0.15);
  const ed = Math.max(0.02, hd * 0.1);
  for (const side of [-1, 1]) {
    add(hx + side * hw * 0.25, hy + hh * 0.06, hz - hd / 2 + ed * 0.25, ew, eh, ed, pal[3], 'head');
  }
}

/** Estrutura de orelhas/chifres/penacho escolhida pela semente. */
function headOrnaments(
  add: AddBox, r: () => number, H: number, W: number, color: string,
  hx: number, hy: number, hz: number, hw: number, hh: number, hd: number,
): void {
  const style = Math.floor(r() * 4);
  if (style === 0) return;
  if (style === 1) {
    const eh = H * (0.08 + r() * 0.14), ew = Math.max(0.03, hw * (0.14 + r() * 0.1));
    for (const side of [-1, 1]) {
      add(hx + side * hw * 0.3, hy + hh * 0.5 + eh * 0.18, hz, ew, eh, ew, color, 'head');
    }
  } else if (style === 2) {
    const eh = H * (0.12 + r() * 0.18), ew = Math.max(0.025, hw * (0.09 + r() * 0.07));
    for (const side of [-1, 1]) {
      add(hx + side * hw * (0.22 + r() * 0.1), hy + hh * 0.5 + eh * 0.25, hz + hd * 0.05, ew, eh, ew, color, 'head');
    }
  } else {
    const ew = Math.max(0.04, hw * (0.28 + r() * 0.16)), eh = H * (0.07 + r() * 0.14);
    for (const side of [-1, 1]) {
      add(hx + side * hw * 0.33, hy + hh * 0.36 + eh * 0.25, hz + hd * 0.08, ew, eh, Math.max(0.03, hd * 0.34), color, 'head');
    }
  }
  if (style === 3 && r() > 0.5) {
    const crestH = H * (0.08 + r() * 0.12);
    add(hx, hy + hh * 0.5 + crestH * 0.2, hz + hd * 0.12, hw * 0.16, crestH, hd * 0.28, color, 'head');
  }
}

/** Cauda articulada em 0..max segmentos, presa ao corpo em (x,y,z) e crescendo em +Z. */
function tailChain(
  add: AddBox, r: () => number, H: number, W: number, color: string, tipColor: string,
  x: number, y: number, z: number, w: number, h: number, maxSegs: number, length: number,
): void {
  const segs = Math.floor(r() * (maxSegs + 1));
  if (segs === 0) return;
  let tz = z, ty = y, tw = w, th = h;
  for (let i = 0; i < segs; i++) {
    const td = Math.max(0.04, length * (0.85 - i * 0.12));
    add(x, ty, tz + td * 0.38, tw, th, td, i === segs - 1 ? tipColor : color, 'tail');
    tz += td * 0.72;
    ty += th * (0.18 + r() * 0.12);
    tw *= 0.86;
    th *= 0.86;
  }
}

const builders: Record<BodyPlan, Builder> = {
  quad(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const legH = H * (0.16 + r() * 0.24);
    const bodyH = H * (0.27 + r() * 0.19);
    const bodyW = W * (0.36 + r() * 0.22);
    const bodyD = H * (0.44 + r() * 0.36);
    const bodyY = legH + bodyH * 0.45;
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    add(0, bodyY - bodyH * 0.18, -bodyD * 0.22, bodyW * 0.68, bodyH * 0.46, bodyD * 0.56, belly, 'body');
    const headW = W * (0.3 + r() * 0.22);
    const headH = H * (0.22 + r() * 0.14);
    const headD = H * (0.22 + r() * 0.15);
    const headY = bodyY + bodyH * (0.18 + r() * 0.34);
    const headZ = -(bodyD / 2 + headD / 2 - Math.min(0.1 * H, bodyD * 0.25));
    add(0, headY, headZ, headW, headH, headD, main, 'head');
    add(0, headY - headH * 0.16, headZ - headD * 0.5, headW * 0.48, headH * 0.34, headD * 0.36, accent, 'head');
    eyes(add, pal, 0, headY, headZ, headW, headH, headD);
    headOrnaments(add, r, H, W, accent, 0, headY, headZ, headW, headH, headD);
    const legW = bodyW * (0.2 + r() * 0.12);
    const legD = bodyW * (0.2 + r() * 0.14);
    const feetH = Math.max(0.02 * H, legH * 0.2);
    for (const side of [-1, 1]) for (const z of [-1, 1]) {
      const lx = side * bodyW * (0.24 + r() * 0.12);
      const lz = z * bodyD * (0.22 + r() * 0.1);
      add(lx, legH * 0.54, lz, legW, Math.max(0.04, legH * 1.08), legD, main, 'limb');
      add(lx, feetH / 2, lz - legD * 0.12, legW * 1.12, feetH, legD * 1.2, accent, 'limb');
    }
    tailChain(add, r, H, W, main, accent, 0, bodyY + bodyH * 0.12, bodyD / 2 - 0.04 * H,
      bodyW * 0.24, bodyH * 0.22, 3, H * (0.16 + r() * 0.1));
    if (r() > 0.55) {
      add(0, headY - headH * 0.34, headZ + headD * 0.28, headW * 0.88, headH * 0.52, headD * 0.52, accent, 'head');
    }
    const spikes = Math.floor(r() * 4);
    for (let i = 0; i < spikes; i++) {
      add(0, bodyY + bodyH * 0.52, -bodyD * 0.26 + i * bodyD * 0.18 * (r() + 0.4),
        bodyW * (0.12 + r() * 0.12), bodyH * (0.12 + r() * 0.2), bodyD * 0.12, accent, 'body');
    }
  },

  biped(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const legH = H * (0.18 + r() * 0.28);
    const torsoH = H * (0.24 + r() * 0.26);
    const torsoW = W * (0.28 + r() * 0.26);
    const torsoD = W * (0.18 + r() * 0.18);
    const torsoY = legH + torsoH * 0.45;
    add(0, torsoY, 0, torsoW, torsoH, torsoD, main, 'body');
    add(0, torsoY - torsoH * 0.14, -torsoD * 0.28, torsoW * 0.66, torsoH * 0.46, torsoD * 0.52, belly, 'body');
    add(0, torsoY + torsoH * 0.24, -torsoD * 0.36, torsoW * 0.5, torsoH * 0.16, torsoD * 0.28, accent, 'body');
    const headW = W * (0.24 + r() * 0.24);
    const headH = H * (0.15 + r() * 0.16);
    const headD = W * (0.2 + r() * 0.18);
    const headY = torsoY + torsoH * 0.38 + headH * 0.32;
    add(0, headY, -torsoD * 0.08, headW, headH, headD, main, 'head');
    add(0, headY - headH * 0.16, -torsoD * 0.08 - headD * 0.48, headW * 0.46, headH * 0.34, headD * 0.34, accent, 'head');
    eyes(add, pal, 0, headY, -torsoD * 0.08, headW, headH, headD);
    headOrnaments(add, r, H, W, accent, 0, headY, -torsoD * 0.08, headW, headH, headD);
    const armW = torsoW * (0.15 + r() * 0.16);
    const armH = torsoH * (0.55 + r() * 0.5);
    const footH = Math.max(0.02 * H, legH * 0.2);
    for (const side of [-1, 1]) {
      const lx = side * torsoW * (0.2 + r() * 0.12);
      add(lx, legH * 0.53, 0, torsoW * (0.2 + r() * 0.14), Math.max(0.05, legH * 1.06), torsoD * 0.62, main, 'limb');
      add(lx, footH / 2, -torsoD * 0.1, torsoW * 0.32, footH, torsoD * 0.78, accent, 'limb');
      const ax = side * (torsoW * 0.5 + armW * (0.15 + r() * 0.28));
      add(ax, torsoY + torsoH * (0.02 + r() * 0.18), 0, armW, armH, torsoD * 0.46, main, 'limb');
      add(ax, torsoY + torsoH * 0.12 - armH * (0.5 + r() * 0.06), 0, armW * 1.05, armH * 0.16, torsoD * 0.52, accent, 'limb');
    }
    tailChain(add, r, H, W, main, accent, 0, torsoY - torsoH * 0.15, torsoD * (0.3 + r() * 0.15),
      torsoW * (0.12 + r() * 0.16), torsoH * (0.14 + r() * 0.12), 2, H * (0.14 + r() * 0.1));
    if (r() > 0.5) {
      add(0, torsoY, torsoD * (0.45 + r() * 0.2), torsoW * (0.34 + r() * 0.24), torsoH * (0.3 + r() * 0.3),
        torsoD * (0.2 + r() * 0.2), accent, 'body');
    }
    const spikes = Math.floor(r() * 3);
    for (let i = 0; i < spikes; i++) {
      const side = i === 0 ? -1 : 1;
      const sh = torsoH * (0.14 + r() * 0.24);
      add(side * torsoW * (0.28 + r() * 0.12), torsoY + torsoH * 0.5, 0,
        torsoW * (0.14 + r() * 0.12), sh, torsoD * 0.5, accent, 'body');
    }
  },

  bird(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const legH = H * (0.08 + r() * 0.14);
    const bodyW = W * (0.32 + r() * 0.2);
    const bodyH = H * (0.2 + r() * 0.18);
    const bodyD = H * (0.28 + r() * 0.24);
    const bodyY = legH + bodyH * 0.46;
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    add(0, bodyY - bodyH * 0.16, -bodyD * 0.22, bodyW * 0.66, bodyH * 0.44, bodyD * 0.55, belly, 'body');
    const headW = W * (0.22 + r() * 0.16);
    const headH = H * (0.14 + r() * 0.14);
    const headD = H * (0.16 + r() * 0.14);
    const headY = bodyY + bodyH * (0.3 + r() * 0.32);
    const headZ = -bodyD * (0.25 + r() * 0.2);
    add(0, headY, headZ, headW, headH, headD, main, 'head');
    add(0, headY - headH * 0.12, headZ - headD * 0.54, headW * (0.24 + r() * 0.14), headH * 0.26, headD * 0.3, accent, 'head');
    eyes(add, pal, 0, headY, headZ, headW, headH, headD);
    const folded = r() < 0.35;
    const wingW = folded ? W * (0.08 + r() * 0.1) : W * (0.24 + r() * 0.26);
    const wingH = bodyH * (folded ? 0.4 + r() * 0.25 : 0.16 + r() * 0.22);
    const wingD = bodyD * (0.55 + r() * 0.35);
    for (const side of [-1, 1]) {
      add(side * (bodyW * 0.45 + wingW * 0.14), bodyY + bodyH * (folded ? 0.08 : -0.02 + r() * 0.22), bodyD * 0.04,
        wingW, wingH, wingD, accent, 'wing');
    }
    tailChain(add, r, H, W, main, accent, 0, bodyY + bodyH * 0.05, bodyD * 0.42,
      bodyW * (0.24 + r() * 0.14), bodyH * (0.12 + r() * 0.14), 2, H * (0.12 + r() * 0.12));
    for (const side of [-1, 1]) {
      const lx = side * bodyW * 0.24;
      add(lx, legH * 0.55, bodyD * 0.06, bodyW * 0.12, Math.max(0.04, legH * 1.08), bodyW * 0.12, accent, 'limb');
      add(lx, Math.max(0.015 * H, legH * 0.1), bodyD * 0.04, bodyW * 0.18, Math.max(0.02 * H, legH * 0.22), bodyD * 0.24, accent, 'limb');
    }
    headOrnaments(add, r, H, W, accent, 0, headY, headZ, headW, headH, headD);
  },

  fish(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const bodyW = W * (0.28 + r() * 0.24);
    const bodyH = H * (0.26 + r() * 0.24);
    const bodyD = H * (0.44 + r() * 0.4);
    const bodyY = H * (0.34 + r() * 0.2);
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    add(0, bodyY - bodyH * 0.2, -bodyD * 0.12, bodyW * 0.7, bodyH * 0.4, bodyD * 0.48, belly, 'body');
    const headD = H * (0.12 + r() * 0.12);
    const headZ = -(bodyD / 2 + headD / 2 - 0.04 * H);
    add(0, bodyY + bodyH * 0.04, headZ, bodyW * (0.72 + r() * 0.25), bodyH * (0.65 + r() * 0.28), headD, main, 'head');
    add(0, bodyY - bodyH * 0.12, headZ - headD * 0.52, bodyW * 0.32, bodyH * 0.24, headD * 0.28, accent, 'head');
    eyes(add, pal, 0, bodyY + bodyH * 0.08, headZ, bodyW * 0.88, bodyH * 0.8, headD);
    const dorsalH = H * (0.06 + r() * 0.18);
    add(0, bodyY + bodyH * 0.46, bodyD * (r() * 0.15), bodyW * (0.14 + r() * 0.14), dorsalH, bodyD * (0.22 + r() * 0.18), accent, 'body');
    if (r() > 0.4) {
      add(0, bodyY + bodyH * 0.48, bodyD * (0.28 + r() * 0.16), bodyW * 0.16, dorsalH * (0.55 + r() * 0.35),
        bodyD * 0.18, accent, 'body');
    }
    const finLen = bodyW * (0.32 + r() * 0.38);
    const finH = H * (0.1 + r() * 0.14);
    for (const side of [-1, 1]) {
      add(side * (bodyW * 0.35 + finLen * 0.22), bodyY - bodyH * (0.02 + r() * 0.14), -bodyD * (0.12 - r() * 0.15),
        finLen, finH * 0.34, bodyD * (0.18 + r() * 0.14), accent, 'limb');
    }
    add(0, bodyY - bodyH * 0.42, -bodyD * 0.12, bodyW * (0.12 + r() * 0.1),
      H * (0.08 + r() * 0.08), bodyD * (0.16 + r() * 0.14), accent, 'limb');
    const tailW = bodyW * (0.32 + r() * 0.32);
    const tailH = bodyH * (0.62 + r() * 0.6);
    const tailZ = bodyD * 0.5;
    add(0, bodyY, tailZ + H * (0.03 + r() * 0.03), tailW * 0.42, bodyH * 0.22, H * (0.12 + r() * 0.08), accent, 'tail');
    add(0, bodyY + tailH * (0.16 + r() * 0.12), tailZ + H * (0.07 + r() * 0.03), tailW, tailH * (0.42 + r() * 0.2),
      H * (0.08 + r() * 0.05), accent, 'tail');
    add(0, bodyY - tailH * (0.14 + r() * 0.12), tailZ + H * (0.07 + r() * 0.03), tailW * 0.82, tailH * (0.34 + r() * 0.18),
      H * (0.08 + r() * 0.05), belly, 'tail');
    const stripes = Math.floor(r() * 3);
    for (let i = 0; i < stripes; i++) {
      add(0, bodyY + bodyH * (0.02 + i * r() * 0.12), -bodyD * 0.15 + i * bodyD * 0.18,
        bodyW * 0.72, bodyH * 0.1, bodyD * 0.08, accent, 'body');
    }
  },

  serpent(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const segs = 4 + Math.floor(r() * 5);
    const segD = H * (0.13 + r() * 0.12);
    const startZ = -segD * segs * 0.34;
    const baseY = H * (0.25 + r() * 0.18);
    const wave = H * (0.02 + r() * 0.07);
    const bodyW = W * (0.32 + r() * 0.3);
    const bodyH = H * (0.14 + r() * 0.18);
    const segments: { y: number; z: number; h: number; w: number; d: number }[] = [];
    for (let i = 0; i < segs; i++) {
      const t = i / Math.max(1, segs - 1);
      const w = bodyW * (1 - t * (0.35 + r() * 0.25));
      const h = bodyH * (1 - t * (0.25 + r() * 0.3));
      const y = baseY + Math.sin(i * 1.25 + r() * 0.4) * wave;
      const z = startZ + i * segD * 0.78;
      add(0, y, z, w, h, segD * 1.12, main, i < 2 ? 'body' : 'tail');
      if (i < Math.max(3, segs - 1)) {
        add(0, y - h * 0.4, z, w * 0.58, h * 0.28, segD * 0.85, belly, i < 2 ? 'body' : 'tail');
      }
      segments.push({ y, z, h, w, d: segD * 1.12 });
    }
    const first = segments[0]!;
    const headW = bodyW * (0.78 + r() * 0.34);
    const headH = Math.max(bodyH * 0.78, H * (0.16 + r() * 0.14));
    const headD = H * (0.14 + r() * 0.12);
    const headZ = startZ - segD * 0.42;
    add(0, baseY + H * (r() * 0.05), headZ, headW, headH, headD, main, 'head');
    add(0, baseY - H * 0.02, headZ - headD * 0.54, headW * 0.42, headH * 0.34, headD * 0.34, accent, 'head');
    eyes(add, pal, 0, baseY + H * 0.03, headZ, headW, headH, headD);
    for (const side of [-1, 1]) {
      const hh = H * (0.04 + r() * 0.12);
      add(side * headW * 0.28, baseY + H * 0.03 + headH * 0.45, headZ + headD * 0.18,
        headW * (0.1 + r() * 0.1), hh, headW * 0.15, accent, 'head');
    }
    const spikes = Math.floor(r() * 4);
    for (let i = 0; i < spikes; i++) {
      const seg = segments[Math.min(segments.length - 1, 1 + i)]!;
      const sh = seg.h * (0.3 + r() * 0.4);
      add(0, seg.y + seg.h * 0.5 + sh * 0.1, seg.z, seg.w * (0.16 + r() * 0.12), sh, seg.d * 0.46, accent,
        i < 2 ? 'body' : 'tail');
    }
    const last = segments[segments.length - 1]!;
    if (r() > 0.3) {
      const tipD = segD * (0.5 + r() * 0.5);
      add(0, last.y, last.z + last.d * 0.42 + tipD * 0.2, last.w * (0.7 + r() * 0.7), last.h * (0.5 + r() * 0.8),
        tipD, accent, 'tail');
    }
    if (r() > 0.5) {
      add(0, first.y, first.z + first.d * 0.2, bodyW * 0.12, bodyH * 0.2, Math.max(0.05, H * (0.05 + r() * 0.08)), accent, 'body');
    }
  },

  insect(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const legH = H * (0.06 + r() * 0.12);
    const bodyW = W * (0.24 + r() * 0.24);
    const bodyH = H * (0.18 + r() * 0.18);
    const bodyD = H * (0.26 + r() * 0.24);
    const bodyY = legH + bodyH * 0.52;
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    add(0, bodyY - bodyH * 0.14, -bodyD * 0.12, bodyW * 0.66, bodyH * 0.4, bodyD * 0.6, belly, 'body');
    const abdomenD = bodyD * (0.4 + r() * 0.36);
    add(0, bodyY - bodyH * 0.05, bodyD * 0.72, bodyW * (0.7 + r() * 0.25), bodyH * (0.7 + r() * 0.3),
      abdomenD, main, 'tail');
    add(0, bodyY - bodyH * 0.05, bodyD * 0.72 + abdomenD * 0.42, bodyW * 0.36, bodyH * 0.32, abdomenD * 0.42, accent, 'tail');
    const headW = W * (0.22 + r() * 0.16);
    const headH = H * (0.16 + r() * 0.14);
    const headD = H * (0.14 + r() * 0.12);
    const headZ = -(bodyD * 0.5 + headD * 0.36);
    add(0, bodyY + bodyH * 0.06, headZ, headW, headH, headD, accent, 'head');
    eyes(add, pal, 0, bodyY + bodyH * 0.12, headZ, headW, headH, headD);
    const antH = H * (0.06 + r() * 0.18);
    for (const side of [-1, 1]) {
      add(side * headW * 0.26, bodyY + bodyH * 0.06 + headH * 0.5 + antH * 0.18, headZ + headD * 0.15,
        Math.max(0.02, headW * 0.1), antH, headW * 0.1, accent, 'head');
    }
    add(0, bodyY - bodyH * 0.08, headZ - headD * 0.45, headW * 0.28, headH * 0.18, headD * 0.25, belly, 'head');
    const legW = W * (0.16 + r() * 0.24);
    const legZ = bodyD * (0.26 + r() * 0.14);
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      add(side * (bodyW * 0.34 + legW * 0.15), legH * 0.56, (i - 1) * legZ,
        legW, Math.max(0.04, legH * 1.12), bodyD * (0.08 + r() * 0.08), main, 'limb');
    }
    const wingW = W * (0.18 + r() * 0.32);
    const wingH = Math.max(0.02, H * (0.03 + r() * 0.05));
    const wingD = H * (0.22 + r() * 0.3);
    const wingPairs = r() > 0.35 ? 2 : 1;
    for (const side of [-1, 1]) for (let i = 0; i < wingPairs; i++) {
      add(side * (bodyW * 0.32 + wingW * 0.3), bodyY + bodyH * (0.15 + i * 0.16), -bodyD * 0.1 + i * wingD * 0.2,
        wingW, wingH, wingD * (1 - i * 0.18), i === 0 ? accent : belly, 'wing');
    }
    const spots = Math.floor(r() * 3);
    for (let i = 0; i < spots; i++) {
      add(0, bodyY + bodyH * 0.3, -bodyD * 0.2 + i * bodyD * 0.22, bodyW * 0.18, bodyH * 0.12, bodyD * 0.14, belly, 'body');
    }
  },

  blob(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const bodyW = W * (0.5 + r() * 0.34);
    const bodyH = H * (0.3 + r() * 0.26);
    const bodyD = W * (0.4 + r() * 0.3);
    const footH = H * (0.08 + r() * 0.1);
    const bodyY = footH + bodyH * 0.46;
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    add(0, bodyY - bodyH * 0.16, -bodyD * 0.28, bodyW * 0.62, bodyH * 0.45, bodyD * 0.5, belly, 'body');
    const headW = W * (0.3 + r() * 0.22);
    const headH = H * (0.16 + r() * 0.16);
    const headD = W * (0.26 + r() * 0.2);
    const headY = bodyY + bodyH * (0.26 + r() * 0.28);
    add(0, headY, -bodyD * 0.12, headW, headH, headD, main, 'head');
    add(0, headY - headH * 0.18, -bodyD * 0.12 - headD * 0.46, headW * 0.46, headH * 0.3, headD * 0.3, accent, 'head');
    eyes(add, pal, 0, headY, -bodyD * 0.12, headW, headH, headD);
    headOrnaments(add, r, H, W, accent, 0, headY, -bodyD * 0.12, headW, headH, headD);
    for (const side of [-1, 1]) {
      const armH = H * (0.08 + r() * 0.12);
      const armW = bodyW * (0.2 + r() * 0.18);
      add(side * (bodyW * 0.5 + armW * 0.34), bodyY + bodyH * (r() * 0.2 - 0.04), 0, armW, armH, bodyD * 0.28, main, 'limb');
      add(side * bodyW * (0.22 + r() * 0.12), footH / 2, -bodyD * 0.06, bodyW * (0.18 + r() * 0.12), footH, bodyD * (0.24 + r() * 0.16), accent, 'limb');
    }
    if (r() > 0.35) {
      add(0, bodyY - bodyH * 0.08 + r() * bodyH * 0.2, bodyD * 0.46, bodyW * (0.16 + r() * 0.18), bodyH * (0.14 + r() * 0.16),
        bodyD * (0.22 + r() * 0.2), accent, 'tail');
    }
    const spots = 1 + Math.floor(r() * 2);
    for (let i = 0; i < spots; i++) {
      add((i === 0 ? -1 : 1) * bodyW * 0.22, bodyY + bodyH * (0.04 + r() * 0.22), -bodyD * 0.45,
        bodyW * 0.16, bodyH * 0.14, bodyD * 0.12, accent, 'body');
    }
  },

  plant(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const bodyW = W * (0.26 + r() * 0.24);
    const bodyH = H * (0.16 + r() * 0.18);
    const bodyD = W * (0.28 + r() * 0.22);
    const bodyY = H * (0.18 + r() * 0.12);
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    const rootCount = 3 + Math.floor(r() * 2);
    const rootW = bodyW * (0.18 + r() * 0.12);
    const bodyBottom = bodyY - bodyH / 2;
    const rootH = Math.max(H * 0.07, bodyBottom + H * 0.03);
    for (let i = 0; i < rootCount; i++) {
      const x = (i - (rootCount - 1) / 2) * bodyW * 0.34;
      add(x, rootH / 2, (i === 1 ? 1 : -1) * bodyD * (0.04 + r() * 0.14),
        rootW, rootH, rootW, accent, 'limb');
    }
    const stemH = H * (0.1 + r() * 0.28);
    add(0, bodyY + bodyH * 0.42 + stemH * 0.3, 0, bodyW * (0.22 + r() * 0.12), Math.max(0.05, stemH), bodyD * 0.28, main, 'body');
    const headW = W * (0.22 + r() * 0.24);
    const headH = H * (0.12 + r() * 0.14);
    const headD = W * (0.2 + r() * 0.2);
    const headY = bodyY + bodyH * 0.42 + stemH * 0.72 + headH * 0.2;
    add(0, headY, 0, headW, headH, headD, main, 'head');
    eyes(add, pal, 0, headY, 0, headW, headH, headD);
    const petalCount = 3 + Math.floor(r() * 4);
    const spread = 0.32 + r() * 0.2;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2 + r() * 0.2;
      const px = Math.cos(a) * headW * spread;
      const py = headH * 0.12 + Math.sin(a) * headH * spread;
      add(px, headY + py, 0, headW * (0.22 + r() * 0.1), headH * (0.24 + r() * 0.1), headD * 0.3,
        i % 2 === 0 ? accent : belly, 'head');
    }
    add(0, headY + headH * 0.34, 0, headW * 0.28, headH * 0.26, headD * 0.28, belly, 'head');
    const leaves = 2 + Math.floor(r() * 3);
    for (let i = 0; i < leaves; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lw = bodyW * (0.34 + r() * 0.32);
      add(side * (bodyW * 0.46 + lw * 0.28), bodyY + bodyH * (0.34 + i * 0.12), r() * bodyD * 0.2 - bodyD * 0.1,
        lw, H * (0.05 + r() * 0.07), bodyD * (0.14 + r() * 0.16), accent, 'limb');
    }
    if (r() > 0.4) add(0, bodyY, -bodyD * 0.46, bodyW * (0.24 + r() * 0.2), bodyH * 0.4, bodyD * 0.12, belly, 'body');
  },

  float(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const bodyW = W * (0.4 + r() * 0.3);
    const bodyH = H * (0.26 + r() * 0.2);
    const bodyD = W * (0.36 + r() * 0.24);
    const bodyY = H * (0.54 + r() * 0.14);
    add(0, bodyY, 0, bodyW, bodyH, bodyD, main, 'body');
    add(0, bodyY - bodyH * 0.1, -bodyD * 0.42, bodyW * 0.6, bodyH * 0.52, bodyD * 0.24, belly, 'body');
    const headW = W * (0.26 + r() * 0.18);
    const headH = H * (0.14 + r() * 0.12);
    const headD = W * (0.24 + r() * 0.16);
    const headY = bodyY + bodyH * (0.28 + r() * 0.18);
    add(0, headY, -bodyD * 0.08, headW, headH, headD, main, 'head');
    eyes(add, pal, 0, headY, -bodyD * 0.08, headW, headH, headD);
    headOrnaments(add, r, H, W, accent, 0, headY, -bodyD * 0.08, headW, headH, headD);
    if (r() > 0.35) {
      for (const side of [-1, 1]) {
        const armW = bodyW * (0.16 + r() * 0.14);
        const armH = H * (0.07 + r() * 0.1);
        add(side * (bodyW * 0.46 + armW * 0.3), bodyY + bodyH * (r() * 0.2 - 0.05), -bodyD * 0.05,
          armW, armH, bodyD * 0.24, accent, 'limb');
      }
    } else {
      for (const side of [-1, 1]) {
        add(side * (bodyW * 0.42 + bodyW * 0.08), bodyY + bodyH * (r() * 0.2 - 0.05), -bodyD * 0.05,
          bodyW * 0.2, H * (0.05 + r() * 0.05), bodyD * 0.22, accent, 'limb');
      }
    }
    const wisps = 2 + Math.floor(r() * 4);
    const startY = bodyY - bodyH * 0.22;
    const step = startY / wisps;
    const startX = (r() - 0.5) * bodyW * 0.14;
    for (let i = 0; i < wisps; i++) {
      const t = (i + 0.5) / wisps;
      add(startX * (1 - t), startY - step * (i + 0.5), bodyD * (0.08 * Math.sin(i * 1.7 + 1)),
        bodyW * (0.34 - t * 0.2), step * 1.5, bodyD * (0.28 - t * 0.1), i % 2 === 0 ? main : accent, 'tail');
    }
    const spots = 1 + Math.floor(r() * 2);
    for (let i = 0; i < spots; i++) {
      add((i === 0 ? -1 : 1) * bodyW * 0.22, bodyY + bodyH * (0.04 + r() * 0.18), -bodyD * 0.44,
        bodyW * 0.18, bodyH * 0.16, bodyD * 0.12, accent, 'body');
    }
  },

  mech(add, r, H, W, pal) {
    const [main, accent, belly, eye] = pal;
    const legH = H * (0.18 + r() * 0.24);
    const torsoH = H * (0.22 + r() * 0.2);
    const torsoW = W * (0.34 + r() * 0.24);
    const torsoD = W * (0.24 + r() * 0.22);
    const torsoY = legH + torsoH * 0.44;
    add(0, torsoY, 0, torsoW, torsoH, torsoD, main, 'body');
    add(0, torsoY + torsoH * 0.06, -torsoD * 0.48, torsoW * (0.3 + r() * 0.2), torsoH * 0.34, torsoD * 0.14, accent, 'body');
    add(0, torsoY - torsoH * 0.16, -torsoD * 0.42, torsoW * 0.56, torsoH * 0.18, torsoD * 0.18, belly, 'body');
    const headW = W * (0.24 + r() * 0.18);
    const headH = H * (0.1 + r() * 0.12);
    const headD = W * (0.2 + r() * 0.16);
    const headY = torsoY + torsoH * 0.42 + headH * 0.35;
    add(0, headY, -torsoD * 0.06, headW, headH, headD, accent, 'head');
    const visorW = headW * (0.24 + r() * 0.16);
    for (const side of [-1, 1]) {
      add(side * headW * 0.2, headY + headH * 0.04, -torsoD * 0.06 - headD * 0.48,
        visorW, headH * 0.26, headD * 0.12, eye, 'head');
    }
    add(0, headY + headH * 0.56, -torsoD * 0.06, headW * 0.12, H * (0.04 + r() * 0.12), headW * 0.12, accent, 'head');
    const armH = torsoH * (0.55 + r() * 0.5);
    const shoulderW = torsoW * (0.14 + r() * 0.16);
    for (const side of [-1, 1]) {
      add(side * torsoW * 0.34, torsoY + torsoH * 0.3, 0, torsoW * (0.16 + r() * 0.16), torsoH * (0.14 + r() * 0.16),
        torsoD * 0.8, accent, 'body');
      add(side * (torsoW * 0.5 + shoulderW * 0.4), torsoY - torsoH * 0.02, 0,
        shoulderW, armH, torsoD * 0.42, main, 'limb');
      add(side * (torsoW * 0.5 + shoulderW * 0.4), torsoY - torsoH * 0.02 - armH * 0.48, 0,
        shoulderW * 1.15, torsoH * 0.2, torsoD * 0.48, accent, 'limb');
      add(side * torsoW * (0.2 + r() * 0.12), legH * 0.54, 0, torsoW * (0.16 + r() * 0.14), Math.max(0.05, legH * 1.1),
        torsoD * 0.5, main, 'limb');
      add(side * torsoW * 0.27, Math.max(0.02 * H, legH * 0.1), -torsoD * 0.08,
        torsoW * (0.22 + r() * 0.12), Math.max(0.03 * H, legH * 0.22), torsoD * 0.66, accent, 'limb');
    }
    const packZ = torsoD * (0.42 + r() * 0.22);
    const packD = torsoD * (0.2 + r() * 0.22);
    add(0, torsoY, packZ, torsoW * (0.34 + r() * 0.26), torsoH * (0.34 + r() * 0.28), packD, accent, 'body');
    const bolts = 1 + Math.floor(r() * 2);
    for (let i = 0; i < bolts; i++) {
      add((i === 0 ? -1 : 1) * torsoW * 0.18, torsoY - torsoH * 0.02, packZ + packD * 0.28,
        torsoW * 0.1, torsoH * 0.12, torsoD * 0.1, belly, 'body');
    }
  },
};

function normalizeBoxes(boxes: ModelBox[], width: number, height: number): ModelBox[] {
  if (!boxes.length) return boxes;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const b of boxes) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
    minZ = Math.min(minZ, b.z - b.d / 2); maxZ = Math.max(maxZ, b.z + b.d / 2);
  }
  const bw = Math.max(1e-4, maxX - minX), bh = Math.max(1e-4, maxY - minY), bd = Math.max(1e-4, maxZ - minZ);
  const sx = width / bw, sy = height / bh, sz = (sx + sy) / 2;
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  return boxes.map(b => ({
    x: round((b.x - cx) * sx),
    y: round((b.y - minY) * sy),
    z: round((b.z - cz) * sz),
    w: Math.max(0.005, round(b.w * sx)),
    h: Math.max(0.005, round(b.h * sy)),
    d: Math.max(0.005, round(b.d * sz)),
    color: b.color,
    part: b.part,
    ...(b.floating ? { floating: true } : {}),
  }));
}

/** Modelo completo determinístico: 10–30 caixas derivadas do plano/paleta/porte/semente. */
export function generateSpeciesModel(meta: SpeciesModelMeta): SpeciesModelSpec {
  const plan = PLANS.includes(meta.plan) ? meta.plan : 'blob';
  const height = finite(meta.height) && meta.height > 0 ? clamp(meta.height, 0.2, 6) : 1;
  const width = finite(meta.width) && meta.width > 0 ? clamp(meta.width, 0.15, 4) : 0.8;
  const pal = paletteOf(meta.palette);
  const r = rng((finite(meta.seed) ? Math.trunc(meta.seed) : 1) * 2246822519 + plan.length * 374761393);
  const boxes: ModelBox[] = [];
  const add: AddBox = (x, y, z, w, h, d, color, part, floating) => {
    boxes.push({
      x, y, z, w: Math.max(1e-4, w), h: Math.max(1e-4, h), d: Math.max(1e-4, d),
      color, part, ...(floating ? { floating: true } : {}),
    });
  };
  builders[plan](add, r, height, width, pal);
  return { ...meta, boxes: normalizeBoxes(boxes, width, height) };
}

/** Modelo de espera válido (1 caixa) para antes do módulo lazy carregar. */
export function fallbackModelSpec(meta: SpeciesModelMeta): SpeciesModelSpec {
  const h = finite(meta.height) && meta.height > 0 ? meta.height : 1;
  const w = finite(meta.width) && meta.width > 0 ? meta.width : 0.8;
  const pal = paletteOf(meta.palette);
  return {
    ...meta,
    boxes: [{
      x: 0, y: round(h / 2), z: 0,
      w: round(w), h: round(h), d: round(Math.max(0.1, w * 0.8)),
      color: pal[0], part: 'body',
    }],
  };
}

export interface ModelBounds {
  minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number;
  width: number; height: number; depth: number;
}

export function modelBounds(boxes: readonly ModelBox[]): ModelBounds {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const b of boxes) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
    minZ = Math.min(minZ, b.z - b.d / 2); maxZ = Math.max(maxZ, b.z + b.d / 2);
  }
  if (!Number.isFinite(minX)) return { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0, width: 0, height: 0, depth: 0 };
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    width: maxX - minX, height: maxY - minY, depth: maxZ - minZ,
  };
}

export function validateSpeciesPalette(palette: readonly string[] | undefined): string[] {
  if (!Array.isArray(palette) || palette.length !== 4) return ['paleta deve ter 4 cores'];
  const errors: string[] = [];
  for (let i = 0; i < palette.length; i++) {
    if (typeof palette[i] !== 'string' || !palette[i]!.trim()) errors.push(`paleta vazia na posição ${i}`);
    else if (!HEX.test(palette[i]!.trim())) errors.push(`cor inválida na paleta[${i}]: ${palette[i]}`);
  }
  return errors;
}

function touches(a: ModelBox, b: ModelBox, eps: number): boolean {
  return Math.abs(a.x - b.x) * 2 <= a.w + b.w + eps &&
    Math.abs(a.y - b.y) * 2 <= a.h + b.h + eps &&
    Math.abs(a.z - b.z) * 2 <= a.d + b.d + eps;
}

/** Caixas deliberadamente soltas, com a justificativa do modelo. */
export function floatingExceptions(boxes: readonly ModelBox[]): number[] {
  const loose = new Set<number>();
  const n = boxes.length;
  for (let i = 0; i < n; i++) {
    if (boxes[i]!.floating) continue;
    let connected = n === 1;
    for (let j = 0; j < n && !connected; j++) {
      if (i !== j && touches(boxes[i]!, boxes[j]!, 0.01)) connected = true;
    }
    if (!connected) loose.add(i);
  }
  // Uma peça não flutuante ligada apenas a outra peça marcada como flutuante continua presa ao conjunto.
  let changed = true;
  while (changed && loose.size) {
    changed = false;
    for (const i of [...loose]) {
      if (boxes[i]!.floating) { loose.delete(i); changed = true; continue; }
      for (let j = 0; j < n; j++) {
        if (i !== j && !loose.has(j) && touches(boxes[i]!, boxes[j]!, 0.01)) {
          loose.delete(i); changed = true; break;
        }
      }
    }
  }
  return [...loose].sort((a, b) => a - b);
}

/**
 * Valida um modelo. `complete: true` (padrão) aplica as regras de modelos
 * concluídos (10–30 caixas, peças ligadas, porte coerente). Fallbacks usam
 * `complete: false` e só precisam ser um modelo válido mínimo.
 */
export function validateSpeciesModel(
  spec: SpeciesModelSpec,
  options: { complete?: boolean; palette?: readonly string[] } = {},
): string[] {
  const complete = options.complete ?? true;
  const errors: string[] = [];
  if (!spec || !Array.isArray(spec.boxes)) return ['modelo sem caixas'];
  const boxes = spec.boxes;
  if (complete) {
    if (boxes.length < MODEL_BOX_MIN || boxes.length > MODEL_BOX_MAX) {
      errors.push(`quantidade de caixas fora de ${MODEL_BOX_MIN}-${MODEL_BOX_MAX}: ${boxes.length}`);
    }
    const paletteErrors = validateSpeciesPalette(options.palette ?? spec.palette);
    errors.push(...paletteErrors);
    if (!finite(spec.width) || spec.width <= 0) errors.push('largura inválida');
    if (!finite(spec.height) || spec.height <= 0) errors.push('altura inválida');
    if (!finite(spec.seed)) errors.push('semente inválida');
    if (!PLANS.includes(spec.plan)) errors.push(`plano inválido: ${String(spec.plan)}`);
  } else {
    if (!boxes.length) errors.push('modelo sem caixas');
    if (boxes.length > MODEL_BOX_MAX) errors.push(`modelo de espera com caixas demais: ${boxes.length}`);
    if (spec.palette !== undefined) errors.push(...validateSpeciesPalette(spec.palette));
  }
  boxes.forEach((b, i) => {
    const values = [b.x, b.y, b.z, b.w, b.h, b.d];
    if (!values.every(finite)) errors.push(`caixa ${i} com número inválido`);
    if (!(b.w > 0) || !(b.h > 0) || !(b.d > 0)) errors.push(`caixa ${i} sem dimensão positiva`);
    if (typeof b.color !== 'string' || !b.color.trim()) errors.push(`caixa ${i} sem cor`);
    else if (!HEX.test(b.color.trim())) errors.push(`caixa ${i} com cor inválida: ${b.color}`);
    if (b.part !== undefined && !PARTS.includes(b.part)) errors.push(`caixa ${i} com parte inválida: ${b.part}`);
  });
  if (!complete) return errors;
  if (errors.length) return errors;
  const bounds = modelBounds(boxes);
  const hRatio = bounds.height / spec.height;
  if (hRatio < 1 - MODEL_HEIGHT_TOLERANCE || hRatio > 1 + MODEL_HEIGHT_TOLERANCE) {
    errors.push(`porte incoerente: altura ${bounds.height.toFixed(3)} para ${spec.height}`);
  }
  const wRatio = bounds.width / spec.width;
  if (wRatio < 1 - MODEL_WIDTH_TOLERANCE || wRatio > 1 + MODEL_WIDTH_TOLERANCE) {
    errors.push(`porte incoerente: largura ${bounds.width.toFixed(3)} para ${spec.width}`);
  }
  if (Math.abs(bounds.minY) > Math.max(0.03, spec.height * 0.05)) {
    errors.push(`modelo deslocado do chão: y mínimo ${bounds.minY.toFixed(3)}`);
  }
  const loose = floatingExceptions(boxes);
  if (loose.length) errors.push(`caixas soltas sem justificativa: ${loose.join(', ')}`);
  if (!boxes.some(b => b.part === 'body')) errors.push('modelo sem peça de corpo');
  if (!boxes.some(b => b.part === 'head')) errors.push('modelo sem cabeça');
  return errors;
}

interface Grid {
  w: number; h: number; bits: Uint32Array;
}

function rasterSilhouette(boxes: readonly ModelBox[], axis: 'front' | 'side'): Grid {
  const w = SILHOUETTE_GRID_W, h = SILHOUETTE_GRID_H;
  const bits = new Uint32Array(Math.ceil((w * h) / 32));
  const bounds = modelBounds(boxes);
  const spanU = axis === 'front' ? bounds.width : bounds.depth;
  const spanY = bounds.height;
  if (!(spanU > 1e-6) || !(spanY > 1e-6)) return { w, h, bits };
  // Escala comum aos dois eixos: preserva proporção (um corpo longo não vira redondo).
  const span = Math.max(spanU, spanY);
  const step = span / w;
  const midU = axis === 'front' ? (bounds.minX + bounds.maxX) / 2 : (bounds.minZ + bounds.maxZ) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;
  for (let gy = 0; gy < h; gy++) {
    const y = midY + (h / 2 - (gy + 0.5)) * step;
    for (let gx = 0; gx < w; gx++) {
      const u = midU + (gx + 0.5 - w / 2) * step;
      let hit = false;
      for (const b of boxes) {
        const centerU = axis === 'front' ? b.x : b.z;
        const extU = axis === 'front' ? b.w / 2 : b.d / 2;
        if (Math.abs(u - centerU) <= extU && Math.abs(y - b.y) <= b.h / 2) { hit = true; break; }
      }
      if (hit) {
        const bit = gy * w + gx;
        bits[bit >> 5] = (bits[bit >> 5] ?? 0) | (1 << (bit & 31));
      }
    }
  }
  return { w, h, bits };
}

/** Assinatura binária de silhueta (frente + lado) para comparação barata. */
export interface SilhouetteSignature {
  front: Uint32Array;
  side: Uint32Array;
  occupied: number;
}

export function silhouetteSignature(spec: Pick<SpeciesModelSpec, 'boxes'>): SilhouetteSignature {
  const front = rasterSilhouette(spec.boxes, 'front');
  const side = rasterSilhouette(spec.boxes, 'side');
  const words = Math.max(front.bits.length, side.bits.length);
  const merged = new Uint32Array(words * 2);
  merged.set(front.bits, 0);
  merged.set(side.bits, words);
  return { front: merged, side: merged, occupied: countBits(merged) };
}

function countBits(bits: Uint32Array): number {
  let total = 0;
  for (const v of bits) {
    let x = v;
    x = x - ((x >>> 1) & 0x55555555);
    x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
    total += (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
  }
  return total;
}

/** IoU das silhuetas combinadas (1 = idênticas). */
export function silhouetteSimilarity(a: SilhouetteSignature, b: SilhouetteSignature): number {
  let intersection = 0;
  const n = Math.min(a.front.length, b.front.length);
  for (let i = 0; i < n; i++) {
    let x = (a.front[i] ?? 0) & (b.front[i] ?? 0);
    x = x - ((x >>> 1) & 0x55555555);
    x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
    intersection += (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
  }
  const union = a.occupied + b.occupied - intersection;
  return union > 0 ? intersection / union : 1;
}

export interface SilhouettePair {
  a: number;
  b: number;
  similarity: number;
}

/** Pares de modelos concluídos com silhuetas quase idênticas (IoU >= limite). */
export function findNearDuplicateSilhouettes(
  models: readonly { kind: number; spec: Pick<SpeciesModelSpec, 'boxes'> }[],
  limit = SILHOUETTE_LIMIT,
): SilhouettePair[] {
  const entries = models.map(m => ({ kind: m.kind, sig: silhouetteSignature(m.spec) }));
  const pairs: SilhouettePair[] = [];
  for (let i = 0; i < entries.length; i++) {
    const a = entries[i]!;
    for (let j = i + 1; j < entries.length; j++) {
      const b = entries[j]!;
      const ratio = Math.min(a.sig.occupied, b.sig.occupied) / Math.max(a.sig.occupied, b.sig.occupied);
      if (ratio < limit) continue; // rápido: nem o máximo possível alcança o limite
      const sim = silhouetteSimilarity(a.sig, b.sig);
      if (sim >= limit) pairs.push({ a: a.kind, b: b.kind, similarity: sim });
    }
  }
  return pairs;
}

export interface ModelCollectionEntry {
  kind: number;
  spec: SpeciesModelSpec;
  /** Falso para fallbacks: não entram nas regras de silhueta nem de modelo concluído. */
  complete?: boolean;
}

/** Valida um conjunto: modelos concluídos passam regras completas e silhueta; fallbacks ficam de fora. */
export function validateModelCollection(
  entries: readonly ModelCollectionEntry[],
  options: { complete?: boolean } = {},
): { errors: [number, string[]][]; duplicates: SilhouettePair[] } {
  const defaultComplete = options.complete ?? true;
  const errors: [number, string[]][] = [];
  const complete: { kind: number; spec: Pick<SpeciesModelSpec, 'boxes'> }[] = [];
  for (const entry of entries) {
    const isComplete = entry.complete ?? defaultComplete;
    const list = validateSpeciesModel(entry.spec, { complete: isComplete });
    if (list.length) errors.push([entry.kind, list]);
    if (isComplete) complete.push(entry);
  }
  return { errors, duplicates: findNearDuplicateSilhouettes(complete) };
}
