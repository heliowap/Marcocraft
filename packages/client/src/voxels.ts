// Peças de cubos coloridos dos modelos de jogadores e criaturas.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tileCanvas } from './atlas.js';

const tileTexCache = new Map<number, THREE.Texture>();
function tileTexture(tile: number): THREE.Texture {
  let t = tileTexCache.get(tile);
  if (!t) {
    t = new THREE.CanvasTexture(tileCanvas(tile));
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
    tileTexCache.set(tile, t);
  }
  return t;
}

export function tileMaterial(tile: number, tint?: [number, number, number]): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ map: tileTexture(tile) });
  if (tint) m.color.setRGB(tint[0], tint[1], tint[2]);
  return m;
}

export type Voxel = { x: number; y: number; z: number; w: number; h: number; d: number; color: THREE.ColorRepresentation };
export const voxel = (x: number, y: number, z: number, w: number, h: number, d: number, color: THREE.ColorRepresentation): Voxel =>
  ({ x, y, z, w, h, d, color });

const faceLight = [0.85, 0.73, 1, 0.54, 0.7, 0.92];
export const midnight = '#142337';
export const ivory = '#fff2cd';

/** Uma malha por pivô animado, com tons por face para destacar os volumes. */
export function voxelPart(parent: THREE.Group, x: number, y: number, z: number, ...boxes: Voxel[]): THREE.Mesh {
  const geometries = boxes.map(box => {
    const geometry = new THREE.BoxGeometry(box.w, box.h, box.d);
    geometry.translate(box.x, box.y, box.z);
    const color = new THREE.Color(box.color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length / 3; i++) {
      const shade = faceLight[Math.floor(i / 4)];
      colors[i * 3] = color.r * shade;
      colors[i * 3 + 1] = color.g * shade;
      colors[i * 3 + 2] = color.b * shade;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
  const geometry = mergeGeometries(geometries);
  geometries.forEach(part => part.dispose());
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/** Luz e vermelho do dano sobre os materiais de um modelo, sem perder a cor de cada peça. */
export class LitMaterials {
  private readonly parts: { material: THREE.MeshBasicMaterial; base: THREE.Color }[] = [];
  private level = NaN;
  private hurt = false;

  /** Inclui as malhas de `root` que ainda não estavam aqui. */
  add(root: THREE.Object3D): void {
    root.traverse(object => {
      const { isMesh, material } = object as THREE.Mesh;
      if (isMesh && material instanceof THREE.MeshBasicMaterial) this.parts.push({ material, base: material.color.clone() });
    });
    this.level = NaN;
  }

  set(level: number, hurt: boolean): void {
    if (Math.abs(level - this.level) < 0.004 && hurt === this.hurt) return;
    this.level = level;
    this.hurt = hurt;
    const red = hurt ? level * 1.3 + 0.15 : level, other = hurt ? level * 0.45 : level;
    for (const { material, base } of this.parts) material.color.setRGB(base.r * red, base.g * other, base.b * other);
  }
}

/** Libera geometrias e materiais próprios do modelo. Texturas são compartilhadas e ficam. */
export function disposeModel(root: THREE.Object3D): void {
  root.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.userData.shared) mesh.geometry.dispose();
    (mesh.material as THREE.Material).dispose();
  });
}
