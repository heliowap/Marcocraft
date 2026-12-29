// Mão em primeira pessoa: braço vazio, bloco ou item, com troca, golpe, balanço e comida.

import * as THREE from 'three';
import { EAT_TICKS, TICK_RATE, clamp } from '@blocaria/shared';
import { atlasMaterial, itemModel } from './item-model.js';
import { playerArm } from './player-body.js';
import { approach } from './view-effects.js';

/** O campo de visão da mão não muda com a preferência nem com a corrida. */
const HAND_FOV = 70;
const DEG = Math.PI / 180;

export interface HandFrame {
  visible: boolean;
  /** Item da mão principal; 0 = vazia. */
  itemId: number;
  /** Carga de ataque, de 0 a 1: a mão sobe conforme recarrega. */
  charge: number;
  /** Golpe do braço, de 0 a 1. */
  swing: number;
  /** Ticks desde o início do uso contínuo, ou null. */
  using: number | null;
  yaw: number; pitch: number;
  /** Luz no olho do jogador, de 0 a pouco mais de 1. */
  light: number;
  /** Balanço e inclinação da câmera. */
  shake: THREE.Matrix4;
}

export interface Hand {
  /** Cena própria, desenhada por cima do mundo com a profundidade limpa. */
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly visible: boolean;
  /** Uma vez por quadro, depois da câmera. `aspect`: largura sobre altura da tela. */
  update(dt: number, aspect: number, frame: HandFrame): void;
}

/** `skin`: a mesma semente que dá a aparência do jogador em terceira pessoa. */
export function createHand(atlas: THREE.Texture, skin: number): Hand {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(HAND_FOV, 1, 0.05, 10);
  const root = new THREE.Group();
  root.matrixAutoUpdate = false;
  scene.add(root);
  const material = atlasMaterial(atlas);
  const item = new THREE.Mesh(new THREE.BufferGeometry(), material);
  item.matrixAutoUpdate = false;
  const arm = playerArm(skin);
  const armColor = (arm.material as THREE.MeshBasicMaterial).color.clone();
  arm.matrixAutoUpdate = false;
  // Do braço pendurado no ombro para a peça de 4×12×4 px que a pose abaixo espera, com Y para baixo.
  arm.matrix.makeTranslation(-6 / 16, 2.5 / 16, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(Math.PI))
    .multiply(new THREE.Matrix4().makeScale(1.25, 1.04, 1.25));
  root.add(item, arm);

  /** Item desenhado; só troca com a mão embaixo. */
  let shown = -1;
  let height = 0;
  let lagYaw: number | undefined, lagPitch = 0;

  const move = new THREE.Matrix4();
  const translate = (x: number, y: number, z: number) => { root.matrix.multiply(move.makeTranslation(x, y, z)); };
  const rotateX = (deg: number) => { root.matrix.multiply(move.makeRotationX(deg * DEG)); };
  const rotateY = (deg: number) => { root.matrix.multiply(move.makeRotationY(deg * DEG)); };
  const rotateZ = (deg: number) => { root.matrix.multiply(move.makeRotationZ(deg * DEG)); };

  function poseArm(swing: number): void {
    const push = Math.sqrt(swing) * Math.PI;
    translate(0.64 - 0.3 * Math.sin(push), 0.4 * Math.sin(push * 2) - 0.6 - (1 - height) * 0.6, -0.72 - 0.4 * Math.sin(swing * Math.PI));
    rotateY(45 + Math.sin(push) * 70);
    rotateZ(Math.sin(swing * swing * Math.PI) * -20);
    translate(-1, 3.6, 3.5);
    rotateZ(120); rotateX(200); rotateY(-135);
    translate(5.6, 0, 0);
  }

  function poseItem(swing: number, using: number | null): void {
    if (using !== null) {
      const left = Math.max(0, EAT_TICKS - using), part = left / EAT_TICKS;
      if (part < 0.8) translate(0, Math.abs(Math.cos(left / 4 * Math.PI) * 0.1), 0);
      const mouth = 1 - part ** 27;
      translate(mouth * 0.6, mouth * -0.5, 0);
      rotateY(mouth * 90); rotateX(mouth * 10); rotateZ(mouth * 30);
    } else {
      const push = Math.sqrt(swing) * Math.PI;
      translate(-0.4 * Math.sin(push), 0.2 * Math.sin(push * 2), -0.2 * Math.sin(swing * Math.PI));
    }
    translate(0.56, -0.52 - (1 - height) * 0.6, -0.72);
    if (using !== null) return;
    const push = Math.sin(Math.sqrt(swing) * Math.PI);
    rotateY(45 - 20 * Math.sin(swing * swing * Math.PI));
    rotateZ(-20 * push); rotateX(-80 * push); rotateY(-45);
  }

  return {
    scene, camera,
    get visible() { return root.visible; },
    update(dt, aspect, { visible, itemId, charge, swing, using, yaw, pitch, light, shake }) {
      root.visible = visible;
      if (shown < 0) shown = itemId;
      // Trocar de item baixa a mão, troca embaixo e sobe de novo: 0,4 da altura por tick.
      const target = shown === itemId ? charge ** 3 : 0;
      height += clamp(target - height, -0.4 * dt * TICK_RATE, 0.4 * dt * TICK_RATE);
      if (shown !== itemId && height < 0.1) shown = itemId;

      lagYaw ??= yaw;
      lagYaw += (yaw - lagYaw) * approach(0.5, dt);
      lagPitch += (pitch - lagPitch) * approach(0.5, dt);
      if (!visible) return;

      if (camera.aspect !== aspect) {
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
      }
      root.matrix.copy(shake);
      // A mão fica um pouco para trás quando o olhar gira.
      rotateX((lagPitch - pitch) / DEG * 0.1);
      rotateY((lagYaw - yaw) / DEG * 0.1);
      item.visible = shown > 0;
      arm.visible = !item.visible;
      if (item.visible) {
        const model = itemModel(shown);
        poseItem(swing, using);
        item.geometry = model.geometry;
        item.matrix.copy(model.firstPerson);
        material.color.setScalar(light);
      } else {
        poseArm(swing);
        (arm.material as THREE.MeshBasicMaterial).color.copy(armColor).multiplyScalar(light);
      }
      root.matrixWorldNeedsUpdate = true;
    },
  };
}
