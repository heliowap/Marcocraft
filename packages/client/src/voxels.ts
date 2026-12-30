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

// ---- Recursos compartilhados por espécie/tema (F2a) ------------------------
// Geometrias são divididas por todas as criaturas da mesma espécie/tema e
// liberadas por contagem de referências; materiais são clones de um modelo
// base por tema (um material por indivíduo, porque LitMaterials altera a cor
// de cada criatura). Nunca há um material único por espécie no atlas.

export type ModelTheme = 'aurora' | 'classic';
const sharedGeometryCache = new Map<string, { geometry: THREE.BufferGeometry; refs: number }>();
const idleGeometryKeys: string[] = [];
/** Quantas geometrias sem uso ficam em cache para reutilização antes de serem liberadas. */
export const SHARED_GEOMETRY_IDLE_LIMIT = 192;

export function acquireSharedGeometry(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let entry = sharedGeometryCache.get(key);
  if (!entry) {
    const geometry = build();
    geometry.userData.shared = true;
    geometry.userData.cacheKey = key;
    entry = { geometry, refs: 0 };
    sharedGeometryCache.set(key, entry);
  }
  entry.refs++;
  return entry.geometry;
}

export function releaseSharedGeometry(geometry: THREE.BufferGeometry): void {
  const key = geometry.userData.cacheKey as string | undefined;
  if (!key) return;
  const entry = sharedGeometryCache.get(key);
  if (!entry || entry.geometry !== geometry) return;
  entry.refs = Math.max(0, entry.refs - 1);
  if (entry.refs === 0) {
    idleGeometryKeys.push(key);
    evictIdleGeometry();
  }
}

function evictIdleGeometry(): void {
  while (idleGeometryKeys.length > SHARED_GEOMETRY_IDLE_LIMIT) {
    const key = idleGeometryKeys.shift()!;
    const entry = sharedGeometryCache.get(key);
    if (!entry || entry.refs !== 0) continue;
    entry.geometry.dispose();
    sharedGeometryCache.delete(key);
  }
}

export function sharedGeometryStats(): {
  cached: number; active: number; idle: number; activeRefs: number;
} {
  let active = 0, idle = 0, activeRefs = 0;
  for (const entry of sharedGeometryCache.values()) {
    if (entry.refs > 0) { active++; activeRefs += entry.refs; } else idle++;
  }
  return { cached: sharedGeometryCache.size, active, idle, activeRefs };
}

/** Limpa geometrias ociosas; `force` descarta também as ativas (só para testes após dispose). */
export function clearSharedGeometryCache(force = false): void {
  for (const [key, entry] of [...sharedGeometryCache]) {
    if (!force && entry.refs > 0) continue;
    entry.geometry.dispose();
    sharedGeometryCache.delete(key);
  }
  idleGeometryKeys.length = 0;
}

const materialTemplates = new WeakMap<object, Partial<Record<ModelTheme, THREE.MeshBasicMaterial>>>();
const noAtlasKey: object = {};

function templateFor(theme: ModelTheme, atlas?: THREE.Texture): THREE.MeshBasicMaterial {
  const key: object = atlas ?? noAtlasKey;
  let byTheme = materialTemplates.get(key);
  if (!byTheme) {
    byTheme = {};
    materialTemplates.set(key, byTheme);
  }
  let template = byTheme[theme];
  if (!template) {
    template = theme === 'aurora'
      ? new THREE.MeshBasicMaterial({ vertexColors: true })
      : new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, alphaTest: 0.1 });
    template.userData.shared = true;
    byTheme[theme] = template;
  }
  return template;
}

/** Material do indivíduo: clone raso do modelo do tema, para LitMaterials ter cor própria. */
export function cloneModelMaterial(theme: ModelTheme, atlas?: THREE.Texture): THREE.MeshBasicMaterial {
  const material = templateFor(theme, atlas).clone();
  material.userData = {};
  return material;
}

/** Luz e vermelho do dano sobre os materiais de um modelo, sem perder a cor de cada peça. */
export class LitMaterials {
  private readonly parts = new Map<THREE.MeshBasicMaterial, THREE.Color>();
  private level = NaN;
  private hurt = false;

  /** Inclui as malhas de `root` que ainda não estavam aqui. */
  add(root: THREE.Object3D): void {
    root.traverse(object => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of list) {
        if (material instanceof THREE.MeshBasicMaterial && !this.parts.has(material)) {
          this.parts.set(material, material.color.clone());
        }
      }
    });
    this.level = NaN;
  }

  /** Solta materiais de um modelo substituído, para não atualizar objetos já descartados. */
  remove(root: THREE.Object3D): void {
    root.traverse(object => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of list) {
        if (material instanceof THREE.MeshBasicMaterial) this.parts.delete(material);
      }
    });
    this.level = NaN;
  }

  clear(): void {
    this.parts.clear();
    this.level = NaN;
  }

  get size(): number { return this.parts.size; }

  set(level: number, hurt: boolean): void {
    if (Math.abs(level - this.level) < 0.004 && hurt === this.hurt) return;
    this.level = level;
    this.hurt = hurt;
    const red = hurt ? level * 1.3 + 0.15 : level, other = hurt ? level * 0.45 : level;
    for (const [material, base] of this.parts) {
      material.color.setRGB(base.r * red, base.g * other, base.b * other);
    }
  }
}

/** Libera geometrias e materiais próprios do modelo. Texturas são compartilhadas e ficam. */
export function disposeModel(root: THREE.Object3D): void {
  const disposed = new Set<THREE.Material>();
  root.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry as THREE.BufferGeometry | undefined;
    if (geometry) {
      if (geometry.userData.shared) releaseSharedGeometry(geometry);
      else geometry.dispose();
    }
    if (!mesh.material) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of list) {
      if (!material || material.userData?.shared === true || disposed.has(material)) continue;
      disposed.add(material);
      material.dispose();
    }
  });
}
