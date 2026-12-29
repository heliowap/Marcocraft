// Item solto no Mundo: miniatura do bloco ou figura com espessura, com mais cópias conforme a pilha.
// Medidas em minecraft.wiki/w/Item_(entity)#Appearance.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry } from '@marcocraft/shared';
import { atlasMaterial, itemModel } from './item-model.js';

const BLOCK_SCALE = 0.25, ICON_SCALE = 0.5;
/** Modelos mais grossos que isto se espalham nos três eixos; os demais se empilham em Z. Em blocos, antes da escala. */
const THIN = 0.0625;
const HOVER_LOW = 0.0625, HOVER_HIGH = 0.2625;
/** Passos de luz por unidade: poucos materiais servem a todos os itens, em qualquer hora do dia. */
const LIGHT_STEPS = 24;

/** Cópias desenhadas para uma pilha. */
export function dropCopies(count: number): number {
  return count <= 1 ? 1 : count <= 16 ? 2 : count <= 32 ? 3 : count <= 48 ? 4 : 5;
}

const geometries = new Map<string, THREE.BufferGeometry>();

/** Todas as cópias numa malha só, com a base em y = 0. O espalhamento é o mesmo para o mesmo item e tamanho. */
function dropGeometry(itemId: number, copies: number): THREE.BufferGeometry {
  const key = `${itemId}:${copies}`;
  let geometry = geometries.get(key);
  if (geometry) return geometry;
  const { geometry: model } = itemModel(itemId);
  model.computeBoundingBox();
  const { min, max } = model.boundingBox!;
  const depth = max.z - min.z, thick = depth > THIN + 1e-6;
  const scale = thick ? BLOCK_SCALE : ICON_SCALE, step = depth * scale * 1.5;
  const random = mulberry(itemId * 31 + copies);
  const offset = (range: number) => (random() * 2 - 1) * range;
  const parts = Array.from({ length: copies }, (_, i) => {
    const part = model.clone().scale(scale, scale, scale).translate(0, -min.y * scale, 0);
    if (!thick) part.translate(0, 0, step * (i - (copies - 1) / 2));
    if (i) part.translate(offset(thick ? 0.15 : 0.075), offset(thick ? 0.15 : 0.075), thick ? offset(0.15) : 0);
    return part;
  });
  geometry = mergeGeometries(parts);
  parts.forEach(part => part.dispose());
  geometries.set(key, geometry);
  return geometry;
}

const materials = new Map<number, THREE.MeshBasicMaterial>();

function dropMaterial(atlas: THREE.Texture, light: number): THREE.MeshBasicMaterial {
  const step = Math.round(light * LIGHT_STEPS);
  let material = materials.get(step);
  if (!material) {
    material = atlasMaterial(atlas);
    material.color.setScalar(step / LIGHT_STEPS);
    materials.set(step, material);
  }
  return material;
}

/** `mesh` usa geometria e material compartilhados: tire-a da cena sem descartar nada. */
export class DroppedItem {
  readonly mesh: THREE.Mesh;
  /** Fase do giro e do balanço, para itens vizinhos não se moverem juntos. */
  private readonly phase: number;

  constructor(private readonly itemId: number, count: number, seed: number, private readonly atlas: THREE.Texture) {
    this.mesh = new THREE.Mesh(dropGeometry(itemId, dropCopies(count)), dropMaterial(atlas, 1));
    this.phase = mulberry(seed)() * Math.PI * 2;
  }

  /** A pilha mudou de tamanho. */
  restack(count: number): void { this.mesh.geometry = dropGeometry(this.itemId, dropCopies(count)); }

  /** Uma vez por quadro. `seconds`: relógio que só avança; `light`: de 0 a pouco mais de 1. */
  update(seconds: number, light: number): void {
    const angle = seconds + this.phase;
    this.mesh.rotation.y = angle;
    this.mesh.position.y = HOVER_LOW + (HOVER_HIGH - HOVER_LOW) * (Math.sin(angle * 2) + 1) / 2;
    this.mesh.material = dropMaterial(this.atlas, light);
  }
}
