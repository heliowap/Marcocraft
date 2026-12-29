// Corpo de um jogador visto de fora: aparência, item na mão e poses. Serve aos outros e ao próprio em F5.

import * as THREE from 'three';
import { aurora } from './aurora.js';
import { TICK_RATE, clamp } from '@marcocraft/shared';
import { ArmSwing, Gait, swimStroke, turnBody } from './body-motion.js';
import { atlasMaterial, itemModel, otherHand } from './item-model.js';
import { LitMaterials, disposeModel, ivory, midnight, tileMaterial, voxel, voxelPart } from './voxels.js';

const SHOULDER_X = 0.36, SHOULDER_Y = 1.44;
const HIP_X = 0.13, HIP_Y = 0.78;
const HEAD_Y = 1.72;
const TORSO_Y = 1.14, NECK_TO_TORSO = 0.36;
const PIXEL = 1 / 16;

type Color = [number, number, number];
interface Model { group: THREE.Group; torso: THREE.Mesh; head: THREE.Mesh; armL: THREE.Mesh; armR: THREE.Mesh; legL: THREE.Mesh; legR: THREE.Mesh }

function colorsOf(skinSeed: number): { skin: Color; shirt: Color; pants: Color } {
  let s = skinSeed || 1;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const red = 0.55 + rnd() * 0.35;
  // Verde e azul abaixo do vermelho: sem o teto, algumas sementes davam pele esverdeada.
  const green = Math.min(0.45 + rnd() * 0.3, red * 0.82), blue = Math.min(0.35 + rnd() * 0.25, green * 0.85);
  const skin: Color = [red, green, blue];
  const shirt: Color = [0.3 + rnd() * 0.6, 0.3 + rnd() * 0.6, 0.3 + rnd() * 0.6];
  return { skin, shirt, pants: [rnd() * 0.4, rnd() * 0.4, 0.4 + rnd() * 0.4] };
}

/** Semente da aparência de um jogador. */
export const skinSeed = (name: string): number => [...name].reduce((sum, c) => sum + c.charCodeAt(0) * 31, 7);

/** Cor dos conjuntos do Tema Aurora. */
function jacketOf(skinSeed: number): string {
  const jackets = ['#126875', '#8f4a64', '#3d567e', '#3e745b'];
  return jackets[Math.abs(skinSeed % jackets.length)];
}

/** Braço com a origem no ombro, pendurado em -Y. É o mesmo em primeira e terceira pessoa. */
export function playerArm(skinSeed: number): THREE.Mesh {
  const { skin, shirt } = colorsOf(skinSeed);
  const parent = new THREE.Group();
  const hand = new THREE.Color().setRGB(...skin);
  return aurora
    ? voxelPart(parent, 0, 0, 0,
      voxel(0, -0.24, 0, 0.2, 0.57, 0.21, jacketOf(skinSeed)),
      voxel(0, -0.47, 0, 0.205, 0.075, 0.215, ivory),
      voxel(0, -0.58, 0, 0.17, 0.17, 0.18, hand))
    : voxelPart(parent, 0, 0, 0,
      voxel(0, -0.17, 0, 0.2, 0.46, 0.2, new THREE.Color().setRGB(...shirt)),
      voxel(0, -0.53, 0, 0.2, 0.26, 0.2, hand));
}

function auroraModel(seed: number): Omit<Model, 'armL' | 'armR'> {
  const group = new THREE.Group();
  const skin = new THREE.Color().setRGB(...colorsOf(seed).skin);
  const jacket = jacketOf(seed);
  const gold = '#efba62';
  const leather = '#47415b';
  const lens = '#6ed3d1';
  const torso = voxelPart(group, 0, TORSO_Y, 0,
    voxel(0, 0, 0, 0.5, 0.68, 0.28, jacket),
    voxel(0, 0.23, -0.03, 0.41, 0.13, 0.28, ivory),
    voxel(0, -0.23, -0.14, 0.51, 0.075, 0.035, leather),
    voxel(0, -0.23, -0.17, 0.11, 0.085, 0.035, gold),
    voxel(0.13, 0.01, -0.16, 0.095, 0.095, 0.035, gold),
    voxel(0, 0.02, 0.19, 0.39, 0.49, 0.23, leather),
    voxel(0, 0.18, 0.32, 0.4, 0.12, 0.08, gold),
    voxel(0, -0.08, 0.31, 0.29, 0.13, 0.05, jacket));
  const head = voxelPart(group, 0, HEAD_Y, 0,
    voxel(0, 0, 0, 0.44, 0.43, 0.41, skin),
    voxel(0, 0.2, 0.02, 0.48, 0.11, 0.48, jacket),
    voxel(0, 0.16, -0.22, 0.5, 0.05, 0.19, leather),
    voxel(0, 0.06, -0.18, 0.46, 0.13, 0.09, midnight),
    voxel(-0.11, 0.065, -0.23, 0.17, 0.08, 0.04, lens),
    voxel(0.11, 0.065, -0.23, 0.17, 0.08, 0.04, lens),
    voxel(-0.148, 0.085, -0.253, 0.055, 0.027, 0.008, '#d5fff1'));
  const leg = (side: number) => voxelPart(group, side * HIP_X, HIP_Y, 0,
    voxel(0, -0.28, 0, 0.21, 0.62, 0.22, midnight),
    voxel(0, -0.5, -0.115, 0.15, 0.11, 0.035, jacket),
    voxel(0, -0.65, -0.04, 0.225, 0.2, 0.31, leather),
    voxel(0, -0.74, -0.045, 0.23, 0.07, 0.32, gold));
  return { group, torso, head, legL: leg(-1), legR: leg(1) };
}

const HAIR = ['#2b1d16', '#5a3520', '#8a5a2c', '#c79a4b', '#7a2f1f', '#3b3a42'];
const IRIS = ['#3f6fa8', '#4d7a45', '#5b3a22', '#54606b'];

/** Cabeça do Tema clássico, de frente para -Z. As medidas seguem uma grade de 8×8, com 0,06 bloco por quadrado. */
function classicHead(parent: THREE.Group, seed: number): THREE.Mesh {
  const tone = new THREE.Color().setRGB(...colorsOf(seed).skin);
  const hair = HAIR[Math.abs(seed) % HAIR.length], iris = IRIS[Math.abs(seed >> 3) % IRIS.length];
  const both = (x: number, y: number, z: number, w: number, h: number, d: number, color: THREE.ColorRepresentation) =>
    [voxel(-x, y, z, w, h, d, color), voxel(x, y, z, w, h, d, color)];
  return voxelPart(parent, 0, HEAD_Y, 0,
    voxel(0, 0, 0, 0.48, 0.48, 0.48, tone),
    voxel(0, 0.2, 0.01, 0.51, 0.11, 0.51, hair),
    voxel(0, 0.03, 0.22, 0.51, 0.3, 0.07, hair),
    ...both(0.235, 0.09, 0.07, 0.04, 0.18, 0.3, hair),
    voxel(-0.09, 0.13, -0.235, 0.3, 0.06, 0.03, hair),
    ...both(0.15, -0.03, -0.238, 0.06, 0.06, 0.012, '#f4f1ea'),
    ...both(0.09, -0.03, -0.238, 0.06, 0.06, 0.012, iris),
    ...both(0.12, 0.035, -0.238, 0.12, 0.025, 0.014, hair),
    voxel(0, -0.09, -0.245, 0.1, 0.05, 0.03, tone.clone().multiplyScalar(0.88)),
    voxel(0, -0.165, -0.238, 0.15, 0.03, 0.012, tone.clone().multiplyScalar(0.5)));
}

function classicModel(seed: number): Omit<Model, 'armL' | 'armR'> {
  const { shirt, pants } = colorsOf(seed);
  const group = new THREE.Group();
  const box = (w: number, h: number, d: number, x: number, y: number, tile: number, tint: Color, drop = 0) => {
    const geometry = new THREE.BoxGeometry(w, h, d).translate(0, drop, 0);
    const mesh = new THREE.Mesh(geometry, tileMaterial(tile, tint));
    mesh.position.set(x, y, 0);
    group.add(mesh);
    return mesh;
  };
  const leg = (side: number) => box(0.22, 0.78, 0.24, side * HIP_X, HIP_Y, 229, pants, -0.36);
  return {
    group, torso: box(0.5, 0.72, 0.26, 0, TORSO_Y, 227, shirt), head: classicHead(group, seed),
    legL: leg(-1), legR: leg(1),
  };
}

export interface PlayerPose {
  /** Pés, em blocos. */
  x: number; y: number; z: number;
  /** Olhar, em radianos: yaw 0 = -Z, pitch positivo para cima. */
  yaw: number; pitch: number;
  sneaking: boolean;
  /** Deitado, nadando ou rastejando. */
  prone: boolean;
  /** Na água, o corpo deitado acompanha a inclinação do olhar. */
  inWater: boolean;
  riding: boolean;
  /** Luz do lugar, de 0 a pouco mais de 1. */
  light: number;
  /** Vermelho do dano. */
  hurt: boolean;
}

/** Modelo em pé, sem luz do Mundo nem item na mão. Os braços vêm na posição de descanso. */
export function playerModel(skinSeed: number): Model {
  const base = aurora ? auroraModel(skinSeed) : classicModel(skinSeed);
  const armL = playerArm(skinSeed), armR = playerArm(skinSeed);
  armL.position.set(-SHOULDER_X, SHOULDER_Y, 0);
  armR.position.set(SHOULDER_X, SHOULDER_Y, 0);
  base.group.add(armL, armR);
  base.head.rotation.order = 'YXZ';
  return { ...base, armL, armR };
}

/** Parte do caminho entre em pé e deitado por tick. */
const LIE_RATE = 0.09;
const LYING = new THREE.Vector3();

export class PlayerBody {
  readonly group: THREE.Group;
  /** Golpe do braço direito. Inicie com `start()`; o tempo avança em `update`. */
  readonly arm = new ArmSwing();
  private readonly model: Model;
  private readonly gait = new Gait();
  private readonly lit = new LitMaterials();
  /** Mão principal, à direita, e secundária. */
  private readonly hands: { mesh: THREE.Mesh; itemId: number }[];
  private bodyYaw?: number;
  /** De 0, em pé, a 1, deitado. */
  private lying = 0;
  private x = 0;
  private z = 0;

  /** `skinSeed` define a aparência; use a mesma para o mesmo nome. */
  constructor(skinSeed: number, atlas: THREE.Texture) {
    this.model = playerModel(skinSeed);
    this.group = this.model.group;
    this.hands = [this.model.armR, this.model.armL].map(arm => {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), atlasMaterial(atlas));
      mesh.matrixAutoUpdate = false;
      mesh.visible = false;
      mesh.userData.shared = true;
      arm.add(mesh);
      return { mesh, itemId: 0 };
    });
    this.lit.add(this.group);
  }

  /** Itens da mão principal e da secundária; 0 = vazia. */
  hold(...itemIds: [main: number, off: number]): void {
    this.hands.forEach((hand, side) => {
      const itemId = itemIds[side], { mesh } = hand;
      if (itemId === hand.itemId) return;
      hand.itemId = itemId;
      mesh.visible = itemId > 0;
      if (!itemId) return;
      const model = itemModel(itemId);
      mesh.geometry = model.geometry;
      mesh.matrix.copy(GRIP).multiply(model.thirdPerson);
      if (side) otherHand(mesh.matrix, model);
      mesh.matrixWorldNeedsUpdate = true;
    });
  }

  /** Uma vez por quadro, com a posição já interpolada. */
  update(dt: number, pose: PlayerPose): void {
    const { x, y, z, yaw, pitch, riding, prone, inWater } = pose;
    const sneaking = pose.sneaking && !prone;
    const first = this.bodyYaw === undefined;
    const dx = first ? 0 : x - this.x, dz = first ? 0 : z - this.z;
    this.x = x; this.z = z;
    this.arm.advance(dt);
    this.gait.advance(dt, riding ? 0 : Math.hypot(dx, dz));
    const swing = this.arm.progress;
    this.bodyYaw = first || riding ? yaw : turnBody(this.bodyYaw!, yaw, dx, dz, swing > 0, dt);
    this.group.position.set(x, y - (sneaking ? 0.125 : 0), z);
    this.group.rotation.y = this.bodyYaw;

    const { torso, head, armL, armR, legL, legR } = this.model;
    const drop = sneaking ? 3.2 * PIXEL : 0, lean = sneaking ? -0.5 : 0;
    head.rotation.set(pitch, yaw - this.bodyYaw, 0);
    head.position.y = HEAD_Y - (sneaking ? 4.2 * PIXEL : 0);

    const twist = -Math.sin(Math.sqrt(swing) * Math.PI * 2) * 0.2;
    torso.rotation.set(lean, twist, 0);
    torso.position.set(0, TORSO_Y + NECK_TO_TORSO - drop - NECK_TO_TORSO * Math.cos(lean), -NECK_TO_TORSO * Math.sin(lean));

    const leg = this.gait.leg, breath = performance.now() / 50;
    const sway = Math.cos(breath * 0.09) * 0.05 + 0.05, nod = Math.sin(breath * 0.067) * 0.05;
    const reach = riding ? 0.8 : 0;
    const [right, left] = this.hands.map(({ itemId }) => itemId ? { stride: 0.5, raise: Math.PI / 10 } : { stride: 1, raise: 0 });
    armR.rotation.set(reach - leg / 1.4 * right.stride + right.raise + nod, twist, sway);
    armL.rotation.set(reach + leg / 1.4 * left.stride + left.raise - nod, twist, -sway);
    if (swing > 0) {
      const lift = Math.sin((1 - (1 - swing) ** 4) * Math.PI), arc = Math.sin(swing * Math.PI);
      armR.rotation.x += lift * 1.2 + arc * (pitch + 0.7) * 0.75;
      armR.rotation.y += twist * 2;
      armR.rotation.z -= arc * 0.4;
    }
    if (sneaking) { armR.rotation.x -= 0.4; armL.rotation.x -= 0.4; }
    armR.position.set(SHOULDER_X * Math.cos(twist), SHOULDER_Y - drop, -SHOULDER_X * Math.sin(twist));
    armL.position.set(-SHOULDER_X * Math.cos(twist), SHOULDER_Y - drop, SHOULDER_X * Math.sin(twist));

    legR.rotation.set(riding ? 1.14 : leg, 0, riding ? 0.38 : 0);
    legL.rotation.set(riding ? 1.14 : -leg, 0, riding ? -0.38 : 0);
    legR.position.z = legL.position.z = sneaking ? 4 * PIXEL : 0;

    this.lie(prone, inWater ? pitch : 0, dt);
    this.lit.set(pose.light, pose.hurt);
  }

  /** Deita o corpo já posado, aos poucos, com as braçadas e a batida de pernas. */
  private lie(prone: boolean, tilt: number, dt: number): void {
    const step = LIE_RATE * dt * TICK_RATE;
    this.lying += clamp(Number(prone) - this.lying, -step, step);
    const amount = this.lying;
    const { head, armL, armR, legL, legR } = this.model;
    const { group } = this;
    group.rotation.set((tilt - Math.PI / 2) * amount, this.bodyYaw!, 0, 'YXZ');
    armL.rotation.order = armR.rotation.order = amount ? 'ZYX' : 'XYZ';
    if (!amount) return;
    // O eixo do corpo passa pelo meio dele, a 0,3 bloco do chão.
    group.position.add(LYING.set(0, -1, 0.3).multiplyScalar(amount).applyEuler(group.rotation));
    const blend = (from: number, to: number) => from + (to - from) * amount;
    head.rotation.x = blend(head.rotation.x, Math.PI / 4);
    const { x, z } = swimStroke(this.gait.phase);
    if (!this.arm.progress) {
      armR.rotation.set(blend(armR.rotation.x, x), blend(armR.rotation.y, -Math.PI), blend(armR.rotation.z, z));
      armL.rotation.set(blend(armL.rotation.x, x), blend(armL.rotation.y, Math.PI), blend(armL.rotation.z, -z));
    }
    const kick = 0.3 * Math.cos(this.gait.phase / 3);
    legR.rotation.x = blend(legR.rotation.x, kick);
    legL.rotation.x = blend(legL.rotation.x, -kick);
  }

  dispose(): void { disposeModel(this.group); }
}

/** Do ombro até a palma, no espaço do braço pendurado em -Y. */
const GRIP = new THREE.Matrix4().makeRotationZ(Math.PI)
  .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2))
  .multiply(new THREE.Matrix4().makeRotationY(Math.PI))
  .multiply(new THREE.Matrix4().makeTranslation(0, 0.125, -0.625));
