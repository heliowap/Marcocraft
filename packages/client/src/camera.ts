// Câmera da partida: posição, terceira pessoa, campo de visão, balanço e inclinação ao levar dano.

import * as THREE from 'three';
import { B, blockDef, isCollidable, playerEye, raycast, type RayHit, type WorldGetBlock } from '@marcocraft/shared';
import type { ClientPlayer } from './player.js';
import type { Settings } from './settings.js';
import { ViewEffects, approach } from './view-effects.js';

const THIRD_PERSON_DISTANCE = 4;
/** Folga do plano próximo da câmera até a parede. */
const WALL_GAP = 0.1;
const CORNER = 0.1;

export interface CameraRig {
  /** Balanço e inclinação do quadro, no espaço da câmera. A mão usa a mesma matriz. */
  readonly shake: THREE.Matrix4;
  /** Dano recebido. `direction`: ângulo do mundo até o agressor (0 = -Z), ou null sem agressor. */
  hurt(direction: number | null): void;
  /**
   * Uma vez por quadro, depois do passo do jogador. Montado, a posição fica com a montaria.
   * A mira usa só o jogador: nenhum efeito daqui a desloca.
   */
  update(dt: number, mounted: boolean): void;
}

/** Vidro não encurta a câmera; os demais blocos sólidos encurtam, pela forma real. */
function blocksCamera(getBlock: WorldGetBlock) {
  return (x: number, y: number, z: number) => {
    const id = getBlock(x, y, z);
    const def = blockDef(id);
    if (!isCollidable(id) || (def.render === 'translucent' && id !== B.ICE)) return false;
    return def.shape?.boxes ?? true;
  };
}

/** Distância livre do olho até a câmera na direção unitária dada, testando os cantos do plano próximo. */
export function cameraDistance(getBlock: WorldGetBlock, [x, y, z]: readonly number[], [dx, dy, dz]: readonly number[]): number {
  const blocked = blocksCamera(getBlock);
  let free = THIRD_PERSON_DISTANCE;
  const cast = (ox: number, oy: number, oz: number): RayHit | null =>
    raycast(x + ox, y + oy, z + oz, dx, dy, dz, THIRD_PERSON_DISTANCE, blocked);
  for (let corner = 0; corner < 8; corner++) {
    const hit = cast(corner & 1 ? CORNER : -CORNER, corner & 2 ? CORNER : -CORNER, corner & 4 ? CORNER : -CORNER);
    if (hit) free = Math.min(free, hit.dist);
  }
  const center = cast(0, 0, 0);
  if (center) free = Math.min(free, center.dist);
  return Math.max(0, free - (free < THIRD_PERSON_DISTANCE ? WALL_GAP : 0));
}

/** Aplica a pose da câmera a partir do ponto visual comum, sem efeitos de balanço ou dano. */
export function placeCamera(camera: THREE.PerspectiveCamera, player: ClientPlayer): void {
  const [x, y, z, yaw, pitch] = player.cameraPos();
  camera.position.set(x, y, z);
  camera.rotation.set(pitch, yaw, 0);
}

export function createCameraRig({ camera, player, settings }: {
  camera: THREE.PerspectiveCamera;
  player: ClientPlayer;
  settings: Readonly<Settings>;
}): CameraRig {
  const effects = new ViewEffects();
  /** Altura dos olhos na tela: agachar, deitar e levantar levam alguns ticks. A mira usa a altura real. */
  let eye = playerEye(player.body);
  const shake = new THREE.Matrix4();
  const part = new THREE.Matrix4();
  const inverse = new THREE.Matrix4();
  const axis = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3();

  return {
    shake,
    hurt(direction) { effects.hurt(direction === null ? null : direction - player.yaw); },
    update(dt, mounted) {
      const { body } = player;
      effects.step(dt, {
        sprinting: player.sprinting && !mounted, flying: body.flying && !mounted,
        onGround: body.onGround && !player.dead, speed: player.speed,
      });

      const [x, y, z, yaw, pitch] = player.cameraPos();
      const height = playerEye(player.body);
      eye = mounted ? height : eye + (height - eye) * approach(0.5, dt);
      // Montado ou não, a câmera sai do mesmo ponto visual do corpo, da mira e dos raios.
      camera.position.set(x, y + eye - height, z);
      camera.rotation.set(pitch, yaw, 0);

      const tilt = effects.tilt(settings.damageTilt);
      shake.makeRotationAxis(axis.set(tilt.axisX, 0, tilt.axisZ), tilt.angle);
      if (settings.viewBobbing && !mounted) {
        const { x: bx, y: by, roll, pitch: nod } = effects.bob;
        shake.multiply(part.makeTranslation(bx, by, 0))
          .multiply(part.makeRotationZ(roll))
          .multiply(part.makeRotationX(nod));
      }
      // O efeito move a cena diante da câmera; aqui a câmera recebe o movimento inverso.
      inverse.copy(shake).invert().decompose(offset, turn, size);
      camera.position.add(offset.applyQuaternion(camera.quaternion));
      camera.quaternion.multiply(turn);

      const fov = settings.fov * effects.fovScale(settings.fovEffects);
      if (Math.abs(camera.fov - fov) > 0.001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    },
  };
}
