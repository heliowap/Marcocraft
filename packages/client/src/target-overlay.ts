// Contorno do bloco mirado e rachaduras, pela forma real do bloco.

import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import type { AABB } from '@marcocraft/shared';
import { COLS, TILE } from './atlas-layout.js';
import { outlineEdges, targetBoxes } from './block-look.js';
import { CRACK_STAGES, EFFECT_TILE } from './effect-art.js';

/** Sem notícia por este tempo, quem minerava parou ou se afastou. */
const CRACK_TIMEOUT_MS = 400;
/** Aproxima as linhas da câmera para não brigarem com as faces do bloco. */
const PULL = 0.998;

export interface TargetOverlay {
  /** Contorna o bloco `id` na posição dada, ou apaga o contorno com null. */
  outline(block: { x: number; y: number; z: number; id: number } | null): void;
  /** Rachadura de 0 a 9 confirmada para um bloco; fora disso, apaga. Vários blocos podem rachar ao mesmo tempo. */
  crack(x: number, y: number, z: number, id: number, stage: number): void;
  /** Uma vez por quadro, depois da câmera. */
  update(camera: THREE.Vector3): void;
}

function crackGeometry(boxes: readonly AABB[], stage: number): THREE.BufferGeometry {
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  const tile = EFFECT_TILE.crack + stage;
  const face = (corners: number[][], u: number, v: number) => {
    const base = position.length / 3;
    for (const corner of corners) {
      position.push(...corner);
      const inset = (value: number) => 0.08 + value * (TILE - 0.16);
      uv.push(((tile % COLS) * TILE + inset(corner[u])) / (COLS * TILE),
        1 - (Math.floor(tile / COLS) * TILE + inset(1 - corner[v])) / (COLS * TILE));
    }
    index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  for (const { minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1 } of boxes) {
    face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0, 2);
    face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], 0, 2);
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0, 1);
    face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0, 1);
    face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 2, 1);
    face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], 2, 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

export function createTargetOverlay(scene: THREE.Scene, atlas: THREE.Texture): TargetOverlay {
  // Cor e espessura sem fonte na wiki: preto a 40%, 2,5 px em 1920 de largura.
  const lines = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({
    color: 0x000000, transparent: true, opacity: 0.4, linewidth: 2.5, depthWrite: false,
  }));
  lines.visible = false;
  lines.frustumCulled = false;
  lines.renderOrder = 11;
  scene.add(lines);

  // A lista de caixas é única por bloco, então serve de chave.
  const outlines = new Map<readonly AABB[], LineSegmentsGeometry>();
  const crackShapes = new Map<readonly AABB[], THREE.BufferGeometry[]>();
  const origin = new THREE.Vector3();

  const crackMaterial = new THREE.MeshBasicMaterial({
    map: atlas, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -10,
  });
  const cracks = new Map<string, { mesh: THREE.Mesh; until: number }>();
  const heal = (key: string) => {
    const old = cracks.get(key);
    if (old) scene.remove(old.mesh);
    cracks.delete(key);
  };

  return {
    outline(block) {
      const boxes = block ? targetBoxes(block.id) : [];
      lines.visible = boxes.length > 0;
      if (!block || !lines.visible) return;
      let geometry = outlines.get(boxes);
      if (!geometry) {
        geometry = new LineSegmentsGeometry().setPositions(outlineEdges(boxes).flat(2));
        outlines.set(boxes, geometry);
      }
      lines.geometry = geometry;
      origin.set(block.x, block.y, block.z);
    },
    crack(x, y, z, id, stage) {
      const key = `${x},${y},${z}`;
      const boxes = targetBoxes(id);
      if (stage < 0 || stage >= CRACK_STAGES || !boxes.length) { heal(key); return; }
      let shapes = crackShapes.get(boxes);
      if (!shapes) crackShapes.set(boxes, shapes = []);
      const geometry = shapes[stage] ??= crackGeometry(boxes, stage);
      let crack = cracks.get(key);
      if (!crack) {
        crack = { mesh: new THREE.Mesh(geometry, crackMaterial), until: 0 };
        crack.mesh.position.set(x, y, z);
        crack.mesh.renderOrder = 9;
        cracks.set(key, crack);
        scene.add(crack.mesh);
      }
      crack.mesh.geometry = geometry;
      crack.until = performance.now() + CRACK_TIMEOUT_MS;
    },
    update(camera) {
      const now = performance.now();
      for (const [key, { until }] of cracks) if (now > until) heal(key);
      if (!lines.visible) return;
      lines.position.copy(camera).lerp(origin, PULL);
      lines.scale.setScalar(PULL);
      lines.material.linewidth = Math.max(2.5, window.innerWidth / 1920 * 2.5);
    },
  };
}
