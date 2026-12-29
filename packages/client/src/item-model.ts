// Modelo 3D do item na mão, em primeira e terceira pessoa: blocos como blocos, os demais como ícone com espessura.

import * as THREE from 'three';
import { B, BIOMES, blockDef, itemDef } from '@marcocraft/shared';
import { COLS, TILE } from './atlas-layout.js';
import { tileCanvas } from './atlas.js';
import { targetBoxes, tintKind } from './block-look.js';

export interface ItemModel {
  /** Centrada na origem, com 1 bloco de lado, UV do atlas e luz por face nas cores. Compartilhada: não descarte. */
  readonly geometry: THREE.BufferGeometry;
  /** Desenho com espessura, e não bloco. */
  readonly icon: boolean;
  /** Posição e escala do modelo na mão, no espaço da câmera e no do braço. */
  readonly firstPerson: THREE.Matrix4;
  readonly thirdPerson: THREE.Matrix4;
}

const DEG = Math.PI / 180;
/** Rotação em graus, posição em pixels de 1/16 de bloco. */
function pose([rx, ry, rz]: number[], [x, y, z]: number[], scale: number): THREE.Matrix4 {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x / 16, y / 16, z / 16),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx * DEG, ry * DEG, rz * DEG, 'XYZ')),
    new THREE.Vector3(scale, scale, scale));
}
// Medidas conferidas com HUD_example.png, Held_item_tooltip.png e Third-person_back.png da minecraft.wiki.
const BLOCK = { firstPerson: pose([0, 45, 0], [0, 0, 0], 0.4), thirdPerson: pose([75, 45, 0], [0, 2.5, 0], 0.375) };
const ICON = { firstPerson: pose([0, -90, 25], [1.13, 3.2, 1.13], 0.68), thirdPerson: pose([0, 0, 0], [0, 3, 1], 0.55) };
const TOOL = { ...ICON, thirdPerson: pose([0, -90, 55], [0, 4, 0.5], 0.85) };

type Color = readonly number[];
const WHITE: Color = [1, 1, 1];

class Quads {
  private readonly position: number[] = [];
  private readonly uv: number[] = [];
  private readonly color: number[] = [];
  private readonly index: number[] = [];

  /** Cantos em sentido anti-horário visto de fora; `area` em pixels do tile, com Y para baixo. */
  add(corners: number[][], tile: number, [u0, v0, u1, v1]: number[], shade: number, tint: Color): void {
    const base = this.position.length / 3;
    const u = (px: number) => ((tile % COLS) * TILE + px) / (COLS * TILE);
    const v = (px: number) => 1 - (Math.floor(tile / COLS) * TILE + px) / (COLS * TILE);
    for (const corner of corners) {
      this.position.push(...corner.map(c => c - 0.5));
      this.color.push(tint[0] * shade, tint[1] * shade, tint[2] * shade);
    }
    // Recuo para dentro da área: a amostra na borda não pode cair no tile vizinho, nem quando a área vem espelhada.
    const e = 0.08, eu = Math.sign(u1 - u0) * e, ev = Math.sign(v1 - v0) * e;
    this.uv.push(u(u0 + eu), v(v1 - ev), u(u1 - eu), v(v1 - ev), u(u1 - eu), v(v0 + ev), u(u0 + eu), v(v0 + ev));
    this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.color, 3));
    geometry.setIndex(this.index);
    return geometry;
  }
}

/** A mão não está num bioma: usa a Planície, como os ícones. */
function itemTint(id: number): Color {
  const kind = tintKind(id);
  return kind === 1 ? BIOMES[0].grassColor : kind === 2 ? BIOMES[0].leafColor : WHITE;
}

function blockGeometry(id: number): THREE.BufferGeometry {
  const { tiles } = blockDef(id);
  const top = tiles[0], side = tiles[1] ?? top, bottom = tiles[2] ?? top;
  const quads = new Quads();
  const tint = itemTint(id);
  for (const { minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1 } of targetBoxes(id)) {
    const px = [x0, 1 - y1, x1, 1 - y0].map(v => v * TILE), pz = [z0, 1 - y1, z1, 1 - y0].map(v => v * TILE);
    const flat = [x0, z0, x1, z1].map(v => v * TILE);
    quads.add([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], top, flat, 1, tint);
    quads.add([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], bottom, flat, 0.5, tint);
    quads.add([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], side, px, 0.8, tint);
    quads.add([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], side, px, 0.8, tint);
    quads.add([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], side, pz, 0.6, tint);
    quads.add([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], side, pz, 0.6, tint);
  }
  return quads.build();
}

/** Ícone com 1/16 de bloco de espessura; cada pixel de borda vira uma face lateral. */
function iconGeometry(tile: number, tint: Color): THREE.BufferGeometry {
  const { data } = tileCanvas(tile).getContext('2d')!.getImageData(0, 0, TILE, TILE);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < TILE && y < TILE && data[(y * TILE + x) * 4 + 3] > 25;
  const quads = new Quads();
  const near = 8.5 / 16, far = 7.5 / 16;
  const all = [0, 0, TILE, TILE], mirrored = [TILE, 0, 0, TILE];
  quads.add([[0, 0, near], [1, 0, near], [1, 1, near], [0, 1, near]], tile, all, 1, tint);
  quads.add([[1, 0, far], [0, 0, far], [0, 1, far], [1, 1, far]], tile, mirrored, 1, tint);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    if (!solid(x, y)) continue;
    const x0 = x / TILE, x1 = (x + 1) / TILE, y1 = 1 - y / TILE, y0 = 1 - (y + 1) / TILE;
    const pixel = [x, y, x + 1, y + 1];
    if (!solid(x, y - 1)) quads.add([[x0, y1, near], [x1, y1, near], [x1, y1, far], [x0, y1, far]], tile, pixel, 1, tint);
    if (!solid(x, y + 1)) quads.add([[x0, y0, far], [x1, y0, far], [x1, y0, near], [x0, y0, near]], tile, pixel, 0.6, tint);
    if (!solid(x + 1, y)) quads.add([[x1, y0, near], [x1, y0, far], [x1, y1, far], [x1, y1, near]], tile, pixel, 0.8, tint);
    if (!solid(x - 1, y)) quads.add([[x0, y0, far], [x0, y0, near], [x0, y1, near], [x0, y1, far]], tile, pixel, 0.8, tint);
  }
  return quads.build();
}

const models = new Map<number, ItemModel>();

const MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1), MIRROR_DEPTH = new THREE.Matrix4().makeScale(1, 1, -1);

/**
 * A pose na outra mão, como num espelho. A segunda reflexão impede que o modelo saia do avesso: o ícone é refletido
 * pela espessura, em que os dois lados são iguais; pela largura, o cabo da ferramenta trocaria de ponta.
 */
export function otherHand(pose: THREE.Matrix4, { icon }: ItemModel): THREE.Matrix4 {
  return pose.premultiply(MIRROR).multiply(icon ? MIRROR_DEPTH : MIRROR);
}

/** Modelo do item, montado na primeira vez e reaproveitado. Exige o atlas pronto. */
export function itemModel(id: number): ItemModel {
  let model = models.get(id);
  if (!model) {
    const item = itemDef(id);
    const block = item?.blockId === undefined ? undefined : blockDef(item.blockId);
    const solid = block && ['cube', 'cutout', 'translucent', 'shape'].includes(block.render);
    model = solid ? { icon: false, geometry: blockGeometry(block.id), ...BLOCK }
      : { icon: true, geometry: iconGeometry(item?.tile ?? 0, itemTint(block?.id ?? B.AIR)), ...(item?.kind === 'tool' ? TOOL : ICON) };
    models.set(id, model);
  }
  return model;
}

/** Material das peças que usam o atlas. A cor é a luz do lugar; um por dono, para cada um ter a sua. */
export function atlasMaterial(atlas: THREE.Texture): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, alphaTest: 0.1 });
}
