// Worker: malha por chunk com greedy meshing por plano, AO e iluminação voxel.
// Entrada: região 18x256x18 (chunk 16 + borda 1) + biomas 18x18 + cores de bioma.
// Saída: buffers transferíveis (opaco, cutout, translúcido, cross).

import { B, blockDef, isOpaque, type AABB } from '@marcocraft/shared';
import { targetBoxes } from './block-look.js';

import { ATLAS_SIZE, COLS } from './atlas-layout.js';

const PW = 18;
const PH = 256;
const CHUNK = 16;

export interface Job {
  cx: number; cz: number;
  seq?: number;
  blocks: Uint16Array;
  sky: Uint8Array;
  blk: Uint8Array;
  biomes: Uint8Array;
  bioCols: Array<{ g: number[]; l: number[]; w: number[] }>;
}

const idx = (x: number, y: number, z: number) => (y * PW + z) * PW + x;
const bidx = (x: number, z: number) => z * PW + x;

interface Geom {
  pos: number[]; uv: number[]; col: number[]; light: number[]; ao: number[]; idx: number[];
  count: number;
}
const newGeom = (): Geom => ({ pos: [], uv: [], col: [], light: [], ao: [], idx: [], count: 0 });

function quad(g: Geom, v: number[][], uvs: number[][], col: number[], light: [number, number][], ao: number[], reverse = false): void {
  const base = g.count;
  for (let i = 0; i < 4; i++) {
    g.pos.push(v[i][0], v[i][1], v[i][2]);
    g.uv.push(uvs[i][0], uvs[i][1]);
    g.col.push(col[0], col[1], col[2]);
    g.light.push(light[i][0], light[i][1]);
    g.ao.push(ao[i]);
  }
  const flip = ao[0] + ao[2] > ao[1] + ao[3];
  if (flip) {
    const first = reverse ? base + 3 : base + 1;
    const last = reverse ? base + 1 : base + 3;
    g.idx.push(base, first, base + 2, base, base + 2, last);
  } else {
    const first = reverse ? base : base + 2;
    const last = reverse ? base + 2 : base;
    g.idx.push(base + 1, first, base + 3, base + 1, base + 3, last);
  }
  g.count += 4;
}

// ordem dos cantos para cada face (u,v no plano)
function faceVerts(axis: number, d: number, x: number, y: number, z: number, w: number, h: number): number[][] {
  // face no eixo `axis`, direção d; retângulo w×h nas duas outras coordenadas
  // posição da face em world-local: bloco (x,y,z) coords 0..15
  const fx = axis === 0 ? x + (d > 0 ? 1 : 0) : x;
  const fy = axis === 1 ? y + (d > 0 ? 1 : 0) : y;
  const fz = axis === 2 ? z + (d > 0 ? 1 : 0) : z;
  // Esta ordem preserva os cantos do UV e AO. Nos eixos X/Y, quad inverte os índices.
  if (axis === 0) {
    return d > 0
      ? [[fx, fy, fz], [fx, fy, fz + h], [fx, fy + w, fz + h], [fx, fy + w, fz]]
      : [[fx, fy, fz + h], [fx, fy, fz], [fx, fy + w, fz], [fx, fy + w, fz + h]];
  } else if (axis === 1) {
    return d > 0
      ? [[fx, fy, fz], [fx + w, fy, fz], [fx + w, fy, fz + h], [fx, fy, fz + h]]
      : [[fx, fy, fz + h], [fx + w, fy, fz + h], [fx + w, fy, fz], [fx, fy, fz]];
  } else {
    return d > 0
      ? [[fx, fy, fz], [fx + w, fy, fz], [fx + w, fy + h, fz], [fx, fy + h, fz]]
      : [[fx + w, fy, fz], [fx, fy, fz], [fx, fy + h, fz], [fx + w, fy + h, fz]];
  }
}

function cornerAO(sideU: boolean, sideV: boolean, diagonal: boolean): number {
  return sideU && sideV ? 0 : 3 - Number(sideU) - Number(sideV) - Number(diagonal);
}

/** Empacota AO na ordem (-u,-v), (+u,-v), (+u,+v), (-u,+v). */
function packedFaceAO(axis: number, getB: (x: number, y: number, z: number) => number, x: number, y: number, z: number): number {
  // O plano usa u=Y/v=Z na face X, u=X/v=Z na face Y e u=X/v=Y na face Z.
  const ux = axis === 0 ? 0 : 1, uy = axis === 0 ? 1 : 0;
  const vy = axis === 2 ? 1 : 0, vz = axis === 2 ? 0 : 1;
  const uLow = isOpaque(getB(x - ux, y - uy, z));
  const uHigh = isOpaque(getB(x + ux, y + uy, z));
  const vLow = isOpaque(getB(x, y - vy, z - vz));
  const vHigh = isOpaque(getB(x, y + vy, z + vz));
  const a = cornerAO(uLow, vLow, isOpaque(getB(x - ux, y - uy - vy, z - vz)));
  const b = cornerAO(uHigh, vLow, isOpaque(getB(x + ux, y + uy - vy, z - vz)));
  const c = cornerAO(uHigh, vHigh, isOpaque(getB(x + ux, y + uy + vy, z + vz)));
  const d = cornerAO(uLow, vHigh, isOpaque(getB(x - ux, y - uy + vy, z + vz)));
  return a | (b << 2) | (c << 4) | (d << 6);
}

const FACES = [
  { a: 0, d: 1 }, { a: 0, d: -1 },
  { a: 1, d: 1 }, { a: 1, d: -1 },
  { a: 2, d: 1 }, { a: 2, d: -1 },
] as const;

function tileOf(id: number, axis: number, d: number): number {
  const t = blockDef(id).tiles;
  if (axis === 1) return t[d > 0 ? 0 : (t.length >= 3 ? 2 : 0)]!;
  return t[t.length >= 2 ? 1 : 0]!;
}

function tileUVs(t: number): [number, number, number, number] {
  const tx = t % COLS, ty = Math.floor(t / COLS);
  const e = 0.5 / ATLAS_SIZE; // meio-texel para evitar bleeding
  return [tx / COLS + e, 1 - (ty + 1) / COLS + e, (tx + 1) / COLS - e, 1 - ty / COLS - e];
}

export function runMesh(j: Job): {
  opaque: Geom; cutout: Geom; trans: Geom; cross: Geom;
} {
  const opaque = newGeom(), cutout = newGeom(), trans = newGeom(), crossG = newGeom();
  const { blocks, sky, blk, biomes, bioCols } = j;
  const getB = (x: number, y: number, z: number) => (y < 0 || y >= PH ? B.AIR : blocks[idx(x, y, z)]);
  const getSky = (x: number, y: number, z: number) => (y < 0 ? 15 : y >= PH ? 15 : sky[idx(x, y, z)]);
  const getBlk = (x: number, y: number, z: number) => (y < 0 || y >= PH ? 0 : blk[idx(x, y, z)]);
  const bioAt = (x: number, z: number) => biomes[bidx(x, z)];

  const tintFor = (id: number, x: number, z: number): number[] => {
    const bio = bioCols[bioAt(x, z)];
    const g = bio?.g ?? [1, 1, 1], l = bio?.l ?? [1, 1, 1];
    if (id === B.GRASS || id === B.SNOWY_GRASS) return g;
    if (id === B.LEAVES_TRAU || id === B.LEAVES_PINHO || id === B.LEAVES_SALIX) return l;
    if (id === B.TALLGRASS || id === B.FLOR_VIOLETA || id === B.FLOR_SOL || id === B.FLOR_LUA) return g;
    return [1, 1, 1];
  };

  // ocupação por fatia + y min/max — pula fatias vazias (a maioria dos 256 níveis é ar)
  const DIMS = [CHUNK, PH, CHUNK] as const;
  const occ = [new Uint8Array(CHUNK), new Uint8Array(PH), new Uint8Array(CHUNK)];
  let minY = PH, maxY = -1;
  for (let y = 0; y < PH; y++) {
    for (let z = 0; z < CHUNK; z++) {
      const row = idx(1, y, z + 1);
      for (let x = 0; x < CHUNK; x++) {
        if (blocks[row + x] !== B.AIR) {
          occ[0][x] = 1; occ[1][y] = 1; occ[2][z] = 1;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  // chave numérica de mesclagem: id(13b)|lS|lB|aoPack(8b)|tintClasse(2b) — bioma vai em `aux`
  const tintClass = (id: number): number => {
    if (id === B.GRASS || id === B.SNOWY_GRASS || id === B.TALLGRASS || id === B.FLOR_VIOLETA || id === B.FLOR_SOL || id === B.FLOR_LUA) return 1;
    if (id === B.LEAVES_TRAU || id === B.LEAVES_PINHO || id === B.LEAVES_SALIX) return 2;
    return 0;
  };
  const localOf = (axis: number, a1: number, a2: number, s: number, u: number, v: number, out: number[]): void => {
    out[axis] = s; out[a1] = u; out[a2] = v;
  };

  // Greedy por face: varre o eixo s; máscara uN×vN
  for (const { a: axis, d } of FACES) {
    const a1 = axis === 0 ? 1 : 0; // u axis
    const a2 = axis === 0 ? 2 : (axis === 1 ? 2 : 1); // v axis
    const sN = DIMS[axis], uN = DIMS[a1], vN = DIMS[a2];
    const mask = new Int32Array(uN * vN);
    const aux = new Uint8Array(uN * vN);
    const used = new Int32Array(uN * vN);
    const occs = occ[axis];
    const p = [0, 0, 0];
    let stamp = 0;
    for (let s = 0; s < sN; s++) {
      if (!occs[s]) continue;
      stamp++;
      mask.fill(-1);
      for (let v = 0; v < vN; v++) {
        for (let u = 0; u < uN; u++) {
          localOf(axis, a1, a2, s, u, v, p);
          const bx = p[0] + 1, by = p[1], bz = p[2] + 1;
          const id = getB(bx, by, bz);
          const mi = v * uN + u;
          if (id === B.AIR) continue;
          const def = blockDef(id);
          if (def.render !== 'cube' && def.render !== 'cutout') continue;
          if (def.fluid) continue;
          const nx = bx + (axis === 0 ? d : 0), ny = by + (axis === 1 ? d : 0), nz = bz + (axis === 2 ? d : 0);
          const nid = getB(nx, ny, nz);
          const ndef = blockDef(nid);
          if (isOpaque(nid)) continue;
          if (ndef.render === 'translucent' && nid === id) continue;
          if (ndef.render === 'cutout' && def.render === 'cutout' && nid === id) continue;
          const lS = getSky(nx, ny, nz), lB = getBlk(nx, ny, nz);
          const aoPack = packedFaceAO(axis, getB, nx, ny, nz);
          const tc = tintClass(id);
          mask[mi] = (id << 18) | (lS << 14) | (lB << 10) | (aoPack << 2) | tc;
          aux[mi] = (biomes[bidx(bx, bz)] << 2) | tc;
        }
      }
      // greedy merge
      for (let v = 0; v < vN; v++) {
        for (let u = 0; u < uN; u++) {
          const mi = v * uN + u;
          const key = mask[mi];
          if (key < 0 || used[mi] === stamp) continue;
          const ax2 = aux[mi];
          let w = 1, h = 1;
          while (u + w < uN && used[v * uN + u + w] !== stamp && mask[v * uN + u + w] === key && aux[v * uN + u + w] === ax2) w++;
          outer: while (v + h < vN) {
            for (let k = 0; k < w; k++) {
              const j = (v + h) * uN + u + k;
              if (used[j] === stamp || mask[j] !== key || aux[j] !== ax2) break outer;
            }
            h++;
          }
          for (let dv = 0; dv < h; dv++) for (let du = 0; du < w; du++) used[(v + dv) * uN + u + du] = stamp;
          const id = key >>> 18;
          const lS = (key >>> 14) & 15, lB = (key >>> 10) & 15;
          const aoPack = (key >>> 2) & 255;
          const mAo = [aoPack & 3, (aoPack >>> 2) & 3, (aoPack >>> 4) & 3, (aoPack >>> 6) & 3];
          const g = blockDef(id).render === 'cutout' ? cutout : opaque;
          localOf(axis, a1, a2, s, u, v, p);
          const quad2 = faceVerts(axis, d, p[0], p[1], p[2], w, h);
          const t = tileOf(id, axis, d);
          const [u0, v0t, u1, v1t] = tileUVs(t);
          const tint = tintFor(id, p[0] + 1, p[2] + 1);
          const lt: [number, number][] = [[lS, lB], [lS, lB], [lS, lB], [lS, lB]];
          quad(g, quad2,
            [[u0, v0t], [u1, v0t], [u1, v1t], [u0, v1t]],
            tint, lt, mAo, axis !== 2);
        }
      }
    }
  }

  // ---- cross / crop / door / fluid / translucent cubos (não-greedy) --------
  for (let y = minY; y <= maxY; y++) {
    for (let z = 0; z < CHUNK; z++) {
      for (let x = 0; x < CHUNK; x++) {
        const px = x + 1, pz = z + 1;
        const id = blocks[idx(px, y, pz)];
        if (id === B.AIR) continue;
        const def = blockDef(id);
        if (def.shape) {
          drawShape(opaque, getB, getSky, getBlk, x, y, z, id, def.shape.mask);
          continue;
        }
        if (def.render !== 'cross' && def.render !== 'crop' && def.render !== 'door') {
          if (def.fluid) {
            const col = def.fluid === 'water' ? (bioCols[bioAt(px, pz)]?.w ?? [0.3, 0.5, 0.8]) : [1, 1, 1];
            drawFluid(trans, getB, getSky, getBlk, x, y, z, id, col);
          } else if (def.render === 'translucent') {
            drawCube(trans, getB, getSky, getBlk, x, y, z, px, pz, id, tintFor(id, px, pz), tileOf);
          }
          continue;
        }
        const lS = getSky(px, y, pz), lB = getBlk(px, y, pz);
        const lt: [number, number][] = [[lS, lB], [lS, lB], [lS, lB], [lS, lB]];
        const col = tintFor(id, px, pz);
        const t = tileOf(id, 2, 1);
        const [u0, v0, u1, v1] = tileUVs(t);
        if (def.render === 'cross' || def.render === 'crop') {
          const h = def.render === 'crop' ? 0.8 : 1;
          const c = 0.1464; // (1-cos45)/... quads X centrados no bloco
          for (const [[ax, az], [bx, bz]] of [
            [[x + c, z + c], [x + 1 - c, z + 1 - c]],
            [[x + c, z + 1 - c], [x + 1 - c, z + c]],
          ] as const) {
            quad(crossG, [[ax, y, az], [bx, y, bz], [bx, y + h, bz], [ax, y + h, az]],
              [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col, lt, [3, 3, 3, 3]);
            quad(crossG, [[bx, y, bz], [ax, y, az], [ax, y + h, az], [bx, y + h, bz]],
              [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col, lt, [3, 3, 3, 3]);
          }
        } else {
          for (const box of targetBoxes(id)) drawBox(opaque, x, y, z, box, t, lt);
        }
      }
    }
  }

  return { opaque, cutout, trans, cross: crossG };
}

/** Caixa fina com o recorte do tile que cabe em cada face; `t` cobre o bloco inteiro. */
function drawBox(g: Geom, x: number, y: number, z: number, box: AABB, t: number, light: [number, number][]): void {
  const x0 = x + box.minX, y0 = y + box.minY, z0 = z + box.minZ, x1 = x + box.maxX, y1 = y + box.maxY, z1 = z + box.maxZ;
  const [u0, v0, u1, v1] = tileUVs(t);
  const face = (v: number[][], along: 0 | 2, up: 1 | 2) => {
    const origin = [x, y, z];
    quad(g, v, v.map(p => [u0 + (u1 - u0) * (p[along] - origin[along]), v0 + (v1 - v0) * (p[up] - origin[up])]),
      [1, 1, 1], light, [3, 3, 3, 3]);
  };
  face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0, 1);
  face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0, 1);
  face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 2, 1);
  face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], 2, 1);
  face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0, 2);
  face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], 0, 2);
}

function shapeCell(mask: number, x: number, y: number, z: number): boolean {
  return (mask & (1 << ((x & 1) + 2 * (z & 1) + 4 * (y & 1)))) !== 0;
}

function drawShape(g: Geom, getB: (x: number, y: number, z: number) => number,
  getSky: (x: number, y: number, z: number) => number, getBlk: (x: number, y: number, z: number) => number,
  x: number, y: number, z: number, id: number, mask: number): void {
  for (let sy = 0; sy < 2; sy++) for (let sz = 0; sz < 2; sz++) for (let sx = 0; sx < 2; sx++) {
    if (!shapeCell(mask, sx, sy, sz)) continue;
    for (const { a: axis, d } of FACES) {
      const nx = sx + (axis === 0 ? d : 0), ny = sy + (axis === 1 ? d : 0), nz = sz + (axis === 2 ? d : 0);
      const dx = nx >> 1, dy = ny >> 1, dz = nz >> 1;
      const bx = x + 1 + dx, by = y + dy, bz = z + 1 + dz;
      if (dx || dy || dz) {
        const neighbor = getB(bx, by, bz);
        if (isOpaque(neighbor) || shapeCell(blockDef(neighbor).shape?.mask ?? 0, nx, ny, nz)) continue;
      } else if (shapeCell(mask, nx, ny, nz)) continue;

      const qx = x + sx / 2 - (axis === 0 && d > 0 ? 0.5 : 0);
      const qy = y + sy / 2 - (axis === 1 && d > 0 ? 0.5 : 0);
      const qz = z + sz / 2 - (axis === 2 && d > 0 ? 0.5 : 0);
      const vertices = faceVerts(axis, d, qx, qy, qz, 0.5, 0.5);
      const [u0, v0, u1, v1] = tileUVs(tileOf(id, axis, d));
      const uPart = axis === 1 ? sx : d > 0 ? (axis === 0 ? sz : sx) : 1 - (axis === 0 ? sz : sx);
      const vPart = axis === 1 ? (d > 0 ? sz : 1 - sz) : sy;
      const du = (u1 - u0) / 2, dv = (v1 - v0) / 2;
      const u = u0 + uPart * du, v = v0 + vPart * dv;
      const lS = getSky(bx, by, bz), lB = getBlk(bx, by, bz);
      quad(g, vertices, [[u, v], [u + du, v], [u + du, v + dv], [u, v + dv]], [1, 1, 1],
        [[lS, lB], [lS, lB], [lS, lB], [lS, lB]], [3, 3, 3, 3], axis !== 2);
    }
  }
}

function drawCube(g: Geom, getB: (x: number, y: number, z: number) => number, getSky: (x: number, y: number, z: number) => number, getBlk: (x: number, y: number, z: number) => number,
  x: number, y: number, z: number, px: number, pz: number, id: number, col: number[],
  tileOf: (id: number, axis: number, d: number) => number): void {
  // cubo com culling simples
  for (const { a: axis, d } of FACES) {
    const np = [x + 1, y, z + 1]; np[axis] += d;
    const nid = getB(np[0], np[1], np[2]);
    const ndef = blockDef(nid);
    if (isOpaque(nid)) continue;
    if (ndef.render === 'translucent' && nid === id) continue;
    const lS = getSky(np[0], np[1], np[2]), lB = getBlk(np[0], np[1], np[2]);
    const t = tileOf(id, axis, d);
    const [u0, v0, u1, v1] = tileUVs(t);
    const vv = faceVerts(axis, d, x, y, z, 1, 1);
    quad(g, vv, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col,
      [[lS, lB], [lS, lB], [lS, lB], [lS, lB]], [3, 3, 3, 3], axis !== 2);
  }
}

function fluidHeight(level: number): number {
  return level === 0 ? 1 : 1 - level / 8 - 0.05;
}

function drawFluid(g: Geom, getB: (x: number, y: number, z: number) => number, getSky: (x: number, y: number, z: number) => number, getBlk: (x: number, y: number, z: number) => number,
  x: number, y: number, z: number, id: number, wcol: number[]): void {
  const fluid = blockDef(id);
  const height = fluidHeight(fluid.fluidLevel ?? 0);
  const [u0, v0, u1, v1] = tileUVs(tileOf(id, 2, 1));
  for (const { a: axis, d } of FACES) {
    const np = [x + 1, y, z + 1]; np[axis] += d;
    const nid = getB(np[0], np[1], np[2]);
    if (isOpaque(nid)) continue;
    const neighbor = blockDef(nid);
    const sameFluid = neighbor.fluid === fluid.fluid;
    if (axis === 1 && sameFluid) continue;
    const lower = sameFluid ? fluidHeight(neighbor.fluidLevel ?? 0) : 0;
    if (lower >= height) continue;

    const ls = getSky(np[0], np[1], np[2]), lb = getBlk(np[0], np[1], np[2]);
    const light: [number, number][] = [[ls, lb], [ls, lb], [ls, lb], [ls, lb]];
    if (axis === 1) {
      // faceVerts posiciona a face +Y um bloco acima da origem.
      const originY = d > 0 ? y + height - 1 : y;
      const vertices = faceVerts(axis, d, x, originY, z, 1, 1);
      quad(g, vertices, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], wcol, light, [3, 3, 3, 3], true);
      continue;
    }
    const span = height - lower;
    const vertices = axis === 0
      ? faceVerts(axis, d, x, y + lower, z, span, 1)
      : faceVerts(axis, d, x, y + lower, z, 1, span);
    const vBottom = v0 + (v1 - v0) * lower;
    const vTop = v0 + (v1 - v0) * height;
    quad(g, vertices, [[u0, vBottom], [u1, vBottom], [u1, vTop], [u0, vTop]], wcol, light, [3, 3, 3, 3], axis === 0);
  }
}

const isWorker = typeof self !== 'undefined' && typeof self.postMessage === 'function' && typeof window === 'undefined';
if (isWorker) self.onmessage = (ev: MessageEvent<Job>) => {
  const j = ev.data;
  const r = runMesh(j);
  const pack = (g: Geom) => ({
    pos: new Float32Array(g.pos), uv: new Float32Array(g.uv), col: new Float32Array(g.col),
    light: new Float32Array(g.light), ao: new Float32Array(g.ao), idx: new Uint32Array(g.idx),
  });
  const out = {
    cx: j.cx, cz: j.cz, seq: j.seq,
    opaque: pack(r.opaque), cutout: pack(r.cutout), trans: pack(r.trans), cross: pack(r.cross),
  };
  const transfers: Transferable[] = [];
  for (const g of [out.opaque, out.cutout, out.trans, out.cross]) {
    transfers.push(g.pos.buffer, g.uv.buffer, g.col.buffer, g.light.buffer, g.ao.buffer, g.idx.buffer);
  }
  (self as unknown as Worker).postMessage(out, transfers);
};
