// Construtor dos modelos voxel das espécies novas: agrupa caixas por pivô,
// compartilha geometria por espécie/tema e cria um material por indivíduo.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ModelBox, ModelPart, SpeciesModelSpec } from '@marcocraft/shared';
import { ATLAS_SIZE, TILE, atlasX, atlasY } from '../atlas-layout.js';
import {
  acquireSharedGeometry, cloneModelMaterial,
  type ModelTheme,
} from '../voxels.js';

export interface ModelPartGroup {
  id: string;
  kind: ModelPart;
  pivot: [number, number, number];
  boxes: ModelBox[];
}

export interface CreatureModel {
  wings?: THREE.Mesh[];
  group: THREE.Group;
  head?: THREE.Object3D;
  legs: THREE.Mesh[];
  tail?: THREE.Mesh;
}

/** Tile neutro do atlas para a representação clássica (tingido pela cor da caixa). */
export const CLASSIC_TILE = 236;
const FACE_LIGHT = [0.85, 0.73, 1, 0.54, 0.7, 0.92];

function clamp01(v: number): number { return Math.max(0.15, Math.min(1, v)); }

function classicTint(color: string): [number, number, number] {
  const v = color.trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(v)) return [1, 1, 1];
  const r = parseInt(v.slice(0, 2), 16) / 255, g = parseInt(v.slice(2, 4), 16) / 255, b = parseInt(v.slice(4, 6), 16) / 255;
  return [clamp01(r), clamp01(g), clamp01(b)];
}

function boundsOf(boxes: readonly ModelBox[]): { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const b of boxes) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
    minZ = Math.min(minZ, b.z - b.d / 2); maxZ = Math.max(maxZ, b.z + b.d / 2);
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

/** Separa as caixas em corpo, cabeça, membros, cauda e asas com pivôs estáveis. */
export function groupModelBoxes(spec: SpeciesModelSpec): ModelPartGroup[] {
  const all = spec.boxes;
  const groups: ModelPartGroup[] = [];
  const part = (b: ModelBox): ModelPart => b.part ?? 'body';
  const body = all.filter(b => part(b) === 'body');
  if (body.length) groups.push({ id: 'body', kind: 'body', pivot: [0, 0, 0], boxes: body });

  const head = all.filter(b => part(b) === 'head');
  if (head.length) {
    const b = boundsOf(head);
    groups.push({
      id: 'head', kind: 'head',
      pivot: [(b.minX + b.maxX) / 2, b.minY + (b.maxY - b.minY) * 0.3, b.maxZ - (b.maxZ - b.minZ) * 0.12],
      boxes: head,
    });
  }

  const tail = all.filter(b => part(b) === 'tail');
  if (tail.length) {
    const b = boundsOf(tail);
    groups.push({
      id: 'tail', kind: 'tail',
      pivot: [(b.minX + b.maxX) / 2, b.minY + (b.maxY - b.minY) * 0.55, b.minZ],
      boxes: tail,
    });
  }

  const wings = all.filter(b => part(b) === 'wing');
  for (const side of [-1, 1] as const) {
    const boxes = wings.filter(b => (side > 0 ? b.x >= 0 : b.x < 0));
    if (!boxes.length) continue;
    const b = boundsOf(boxes);
    const innerX = side > 0 ? b.minX : b.maxX;
    groups.push({
      id: `wing:${side > 0 ? 'R' : 'L'}`, kind: 'wing',
      pivot: [innerX, b.maxY - (b.maxY - b.minY) * 0.15, (b.minZ + b.maxZ) / 2],
      boxes,
    });
  }

  const limbs = all.filter(b => part(b) === 'limb');
  if (limbs.length) {
    const halfW = Math.max(0.05, spec.width * 0.08);
    const yMid = spec.height * 0.38;
    const zSpread = Math.max(...limbs.map(b => b.z)) - Math.min(...limbs.map(b => b.z));
    const splitZ = zSpread > spec.height * 0.22;
    const zMid = limbs.reduce((s, b) => s + b.z, 0) / limbs.length;
    const clusters = new Map<string, ModelBox[]>();
    for (const box of limbs) {
      const side = box.x < -halfW ? 'L' : box.x > halfW ? 'R' : 'C';
      const level = box.y > yMid ? 'U' : 'D';
      const row = splitZ ? (box.z < zMid ? 'F' : 'B') : 'M';
      const key = `${side}${level}${row}`;
      const list = clusters.get(key);
      if (list) list.push(box); else clusters.set(key, [box]);
    }
    const left = [...clusters.entries()].filter(([k]) => k.startsWith('L')).sort(([a], [b]) => a.localeCompare(b));
    const right = [...clusters.entries()].filter(([k]) => k.startsWith('R')).sort(([a], [b]) => a.localeCompare(b));
    const center = [...clusters.entries()].filter(([k]) => k.startsWith('C')).sort(([a], [b]) => a.localeCompare(b));
    const ordered: [string, ModelBox[]][] = [];
    const maxLR = Math.max(left.length, right.length);
    for (let i = 0; i < maxLR; i++) {
      if (left[i]) ordered.push(left[i]!);
      if (right[i]) ordered.push(right[i]!);
    }
    ordered.push(...center);
    for (const [key, boxes] of ordered) {
      const b = boundsOf(boxes);
      groups.push({
        id: `limb:${key}`, kind: 'limb',
        pivot: [(b.minX + b.maxX) / 2, b.maxY, (b.minZ + b.maxZ) / 2],
        boxes,
      });
    }
  }
  return groups;
}

function buildAuroraGeometry(boxes: readonly ModelBox[], pivot: readonly [number, number, number]): THREE.BufferGeometry {
  const [px, py, pz] = pivot;
  const geometries = boxes.map(box => {
    const geometry = new THREE.BoxGeometry(box.w, box.h, box.d);
    geometry.translate(box.x - px, box.y - py, box.z - pz);
    const color = new THREE.Color(box.color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length / 3; i++) {
      const shade = FACE_LIGHT[Math.floor(i / 4)] ?? 1;
      colors[i * 3] = color.r * shade;
      colors[i * 3 + 1] = color.g * shade;
      colors[i * 3 + 2] = color.b * shade;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
  const merged = mergeGeometries(geometries);
  geometries.forEach(g => g.dispose());
  return merged;
}

function buildClassicGeometry(boxes: readonly ModelBox[], pivot: readonly [number, number, number]): THREE.BufferGeometry {
  const [px, py, pz] = pivot;
  const geometries = boxes.map(box => {
    const geometry = new THREE.BoxGeometry(box.w, box.h, box.d).translate(box.x - px, box.y - py, box.z - pz);
    const { uv, position } = geometry.attributes;
    const edge = 0.02;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i,
        (atlasX(CLASSIC_TILE) + edge + uv.getX(i) * (TILE - 2 * edge)) / ATLAS_SIZE,
        1 - (atlasY(CLASSIC_TILE) + edge + (1 - uv.getY(i)) * (TILE - 2 * edge)) / ATLAS_SIZE);
    }
    const tint = classicTint(box.color);
    const colors = new Float32Array(position.count * 3);
    for (let i = 0; i < colors.length / 3; i++) {
      colors[i * 3] = tint[0]; colors[i * 3 + 1] = tint[1]; colors[i * 3 + 2] = tint[2];
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
  const merged = mergeGeometries(geometries);
  geometries.forEach(g => g.dispose());
  return merged;
}

const specKeys = new WeakMap<SpeciesModelSpec, string>();

/** Impressão estável da spec para a chave do cache de geometria. */
export function modelSpecKey(spec: SpeciesModelSpec): string {
  let key = specKeys.get(spec);
  if (key) return key;
  let hash = 2166136261;
  const mix = (v: number | string) => {
    const s = String(v);
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    hash ^= 124;
    hash = Math.imul(hash, 16777619);
  };
  mix(spec.width); mix(spec.height); mix(spec.seed); mix(spec.boxes.length);
  for (const b of spec.boxes) {
    mix(b.x); mix(b.y); mix(b.z); mix(b.w); mix(b.h); mix(b.d);
    mix(b.color); mix(b.part ?? ''); mix(b.floating ? 1 : 0);
  }
  key = (hash >>> 0).toString(36);
  specKeys.set(spec, key);
  return key;
}

/** Constrói a hierarquia de malhas de uma espécie (Aurora ou Clássico). */
export function buildSpeciesMobModel(
  spec: SpeciesModelSpec,
  options: { kind: number; theme: ModelTheme; atlas?: THREE.Texture },
): CreatureModel {
  const group = new THREE.Group();
  const material = cloneModelMaterial(options.theme, options.atlas);
  const prefix = `${options.kind}:${options.theme}:${modelSpecKey(spec)}`;
  const legs: THREE.Mesh[] = [];
  const wings: THREE.Mesh[] = [];
  let head: THREE.Mesh | undefined;
  let tail: THREE.Mesh | undefined;
  for (const part of groupModelBoxes(spec)) {
    const geometry = acquireSharedGeometry(`${prefix}:${part.id}`, () => (
      options.theme === 'aurora'
        ? buildAuroraGeometry(part.boxes, part.pivot)
        : buildClassicGeometry(part.boxes, part.pivot)
    ));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = part.id;
    mesh.userData.part = part.kind;
    mesh.position.set(part.pivot[0], part.pivot[1], part.pivot[2]);
    group.add(mesh);
    if (part.kind === 'head') head = mesh;
    else if (part.kind === 'tail') tail = mesh;
    else if (part.kind === 'limb') legs.push(mesh);
    else if (part.kind === 'wing') wings.push(mesh);
  }
  return {
    group, legs,
    head: head as THREE.Object3D | undefined,
    tail,
    wings: wings.length ? wings : undefined,
  };
}
