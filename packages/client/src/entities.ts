// Render de entidades: modelos de cubos hierárquicos p/ mobs e jogadores,
// nametags, item drops, orbes de XP, interpolação de 100ms.

import * as THREE from 'three';
import { MobDef, MOBS, MOB, SPECIES, TICK_RATE, PLAYER_HEIGHT, PLAYER_SNEAK_HEIGHT, PLAYER_SWIM_HEIGHT, PLAYER_WIDTH, PLAYER_EYE, ENTITY_RIDDEN, blockDef, entityAABB, type AABB } from '@marcocraft/shared';
import { ClientWorld } from './world.js';
import { EntitySnap } from './net.js';
import { aurora, dex } from './aurora.js';
import { SHOULDER, assemble, rasterize, type AuroraCreature } from './creature-parts.js';
import { creatureModels } from './creatures/index.js';
import { models as pokemonModels } from './pokemon/first.js';
import { Gait, crumbsDue } from './body-motion.js';
import { DroppedItem } from './dropped-item.js';
import { approach } from './view-effects.js';
import type { Particles } from './particles.js';
import { PlayerBody } from './player-body.js';
import { LitMaterials, disposeModel, tileMaterial, voxel, voxelPart } from './voxels.js';

type MobModel = { wings?: THREE.Mesh[]; group: THREE.Group; head?: THREE.Object3D; legs: THREE.Mesh[]; tail?: THREE.Mesh };
const themed = new Map<number, string>(dex.map(([kind, , name]) => [kind, name]));
/** Modelo de caixas coloridas: o das criaturas próprias vale nos dois Temas; o das outras, só no Aurora. */
function voxelModel(kind: number): AuroraCreature | undefined {
  const own = SPECIES.get(kind);
  return own ? creatureModels[own.name] : aurora ? pokemonModels[themed.get(kind) ?? ''] : undefined;
}

/** Retrato dos mesmos voxels do mundo, sem contexto WebGL. */
export function portrait(kind: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d')!, image = ctx.createImageData(96, 96);
  image.data.set(rasterize(assemble(voxelModel(kind)!), 96));
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function makeAuroraMob(parts: AuroraCreature): MobModel {
  const group = new THREE.Group();
  voxelPart(group, 0, 0, 0, ...parts.body);
  const { head, tail, feet, wingAt: shoulder = SHOULDER } = parts;
  const legs: THREE.Mesh[] = [];
  if (feet) {
    for (const z of feet.z ? [-feet.z, feet.z] : [0]) {
      for (const x of [-feet.x, feet.x]) {
        legs.push(voxelPart(group, x, feet.h, z,
          voxel(0, -feet.h / 2, 0, feet.w, feet.h, feet.w, feet.color),
          voxel(0, -feet.h + 0.04, -0.025, feet.w * 1.14, 0.08, feet.w + 0.07, feet.tip)));
      }
    }
  }
  for (const limb of parts.limbs ?? []) {
    const isFlat = limb.w > limb.h;
    const pivotX = isFlat ? limb.x * 0.77 : limb.x;
    const pivotY = isFlat ? limb.y : limb.y + limb.h * 0.4;
    legs.push(voxelPart(group, pivotX, pivotY, limb.z,
      voxel(limb.x - pivotX, limb.y - pivotY, 0, limb.w, limb.h, limb.d, limb.color)));
  }
  return {
    group, legs,
    wings: parts.wing && [-1, 1].map(side => voxelPart(group, side * shoulder[0], shoulder[1], shoulder[2],
      ...parts.wing!.map(box => ({ ...box, x: side * box.x })))),
    head: head && voxelPart(group, 0, head.y, head.z, ...head.boxes),
    tail: tail && voxelPart(group, 0, tail.y, tail.z, ...tail.boxes),
  };
}

function makeMobModel(def: MobDef): MobModel {
  const alternate = voxelModel(def.kind);
  if (alternate) {
    const model = makeAuroraMob(alternate);
    // As próprias são desenhadas em escala livre e ajustadas à altura da Espécie.
    if (SPECIES.has(def.kind)) model.group.scale.setScalar(def.height / Math.max(...assemble(alternate).map(b => b.y + b.h / 2)));
    return model;
  }
  const g = new THREE.Group();
  const meshes = def.bodyParts.map(p => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), tileMaterial(p.tile, p.tint));
    mesh.position.set(p.x, p.y, p.z);
    g.add(mesh);
    return mesh;
  });
  const legs = def.limbs.map(i => {
    // O eixo fica no topo do membro.
    const { h } = def.bodyParts[i], mesh = meshes[i];
    mesh.geometry.translate(0, -h / 2 + 0.05, 0);
    mesh.position.y += h / 2 - 0.05;
    return mesh;
  });
  let head: THREE.Group | undefined;
  if (def.head.length) {
    head = new THREE.Group();
    head.position.copy(meshes[def.head[0]].position);
    for (const i of def.head) { meshes[i].position.sub(head.position); head.add(meshes[i]); }
    g.add(head);
  }
  const tail = def.tail === undefined ? undefined : meshes[def.tail];
  return { group: g, head, legs, tail };
}

function makeNameTag(name: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 24;
  const ctx = c.getContext('2d')!;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(0, 4, 128, 18);
  ctx.fillStyle = '#fff';
  ctx.fillText(name, 64, 13);
  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(1.6, 0.3, 1);
  return s;
}

const HURT_TICKS = 10;
/** Tábuas de Trau: a haste da flecha. */
const WOOD_TILE = 21;
/** Quanto o cavaleiro afunda nas costas, como na sela do Charizard: topo a 1,15 e assento a 1,1. */
const SEAT_SINK = 0.05;
/** Bits de `flags` dos jogadores. */
const SPRINTING = 1, SNEAKING = 2, SWIMMING = 4, EATING = 8;

/** Menor giro de um ângulo a outro, de -π a π. */
const turnTo = (from: number, to: number): number => THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;

export class EntityView {
  group = new THREE.Group();
  snapA = { x: 0, y: 0, z: 0, yaw: 0, headYaw: 0, pitch: 0, t: 0 };
  snapB = { ...this.snapA };
  kind: number;
  nameTag?: THREE.Sprite;
  /** Ticks de vermelho que faltam. */
  hurtFlash = 0;
  deathT = -1;
  /** Só em jogadores. */
  readonly player?: PlayerBody;
  private readonly model?: MobModel;
  private readonly drop?: DroppedItem;
  private readonly gait = new Gait();
  private readonly lit = new LitMaterials();
  private flags = 0;
  private swings?: number;
  private itemId = 0;
  private eaten = 0;
  /** Quanto o modelo está acima do lugar da criatura, para encostar no cavaleiro. */
  private lift = 0;
  private clock = 0;
  private lastX = NaN;
  private lastZ = NaN;

  constructor(public snap: EntitySnap, skinSeed: number, atlas: THREE.Texture) {
    this.kind = snap.kind;
    if (snap.kind === MOB.PLAYER) {
      this.player = new PlayerBody(skinSeed, atlas);
      this.hold(snap.itemId, snap.offhandId);
      this.nameTag = makeNameTag(snap.name);
      this.group.add(this.player.group, this.nameTag);
    } else if (snap.kind === MOB.ITEM_DROP) {
      this.drop = new DroppedItem(snap.itemId, snap.itemCount, snap.id, atlas);
      this.group.add(this.drop.mesh);
    } else if (snap.kind === MOB.XP_ORB) {
      this.group.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshBasicMaterial({ color: 0x7bff6a })));
    } else if (snap.kind === MOB.ARROW) {
      this.group.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.7), tileMaterial(WOOD_TILE)));
    } else {
      const def = MOBS[snap.kind];
      if (def) {
        this.model = makeMobModel(def);
        this.group.add(this.model.group);
        if (snap.name) {
          this.nameTag = makeNameTag(snap.name);
          this.nameTag.position.y = def.height + 0.5;
          this.group.add(this.nameTag);
        }
      }
    }
    if (!this.player && !this.drop) this.lit.add(this.group);
    this.group.position.set(snap.x, snap.y, snap.z);
    this.snapA = { x: snap.x, y: snap.y, z: snap.z, yaw: snap.yaw, headYaw: snap.yaw, pitch: snap.pitch, t: performance.now() };
    this.snapB = { ...this.snapA };
  }

  /** Pés e tamanho da Espécie ou do jogador, na posição desenhada. */
  get volume(): { x: number; y: number; z: number; width: number; height: number } {
    const { x, z } = this.group.position, y = this.group.position.y + this.lift;
    const def = MOBS[this.kind];
    return this.player
      ? { x, y, z, width: PLAYER_WIDTH, height: this.playerHeight }
      : { x, y, z, width: def?.width ?? 0.25, height: def?.height ?? 0.25 };
  }

  /** Caixa para a mira. */
  get box(): AABB { return entityAABB(this.volume); }

  /** Itens nas mãos de um jogador; 0 = vazia. */
  hold(itemId: number, offhandId: number): void {
    this.itemId = itemId;
    this.player?.hold(itemId, offhandId);
  }

  /** O servidor mandou de novo uma entidade já vista: a pilha no chão mudou de tamanho. */
  restack(count: number): void { this.drop?.restack(count); }

  /** No Tema Aurora as costas já ficam na altura do assento. */
  private get riddenLift(): number {
    const mount = MOBS[this.kind]?.mount;
    return !aurora && mount?.back !== undefined && this.flags & ENTITY_RIDDEN ? mount.seat + SEAT_SINK - mount.back : 0;
  }

  /** Altura da caixa na pose atual. */
  private get playerHeight(): number {
    return this.flags & SWIMMING ? PLAYER_SWIM_HEIGHT : this.flags & SNEAKING ? PLAYER_SNEAK_HEIGHT : PLAYER_HEIGHT;
  }

  /** Um golpe acertou: vermelho por 10 ticks (minecraft.wiki, Damage#Immunity). */
  hurt(): void { this.hurtFlash = HURT_TICKS; }

  /** Estado do servidor. `anim` de jogadores conta os golpes do braço. */
  pushSnap({ x, y, z, yaw, pitch, headYaw, flags, anim }: Pick<EntitySnap, 'x' | 'y' | 'z' | 'yaw' | 'pitch' | 'headYaw' | 'flags' | 'anim'>): void {
    this.snapA = this.snapB;
    this.snapB = { x, y, z, yaw, headYaw, pitch, t: performance.now() };
    this.flags = flags;
    if (this.player && this.swings !== undefined && this.swings !== anim) this.player.arm.start();
    this.swings = anim;
  }

  /** Uma vez por quadro. `dt` em segundos. */
  update(dt: number, world: ClientWorld, day: number, particles: Particles): void {
    const now = performance.now() - 100; // atraso de interpolação
    const a = this.snapA, b = this.snapB;
    const span = Math.max(1, b.t - a.t);
    const t = Math.min(1.4, Math.max(0, (now - a.t) / span)); // leve extrapolação
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    const yaw = a.yaw + turnTo(a.yaw, b.yaw) * t;
    const { position } = this.group;
    const moved = Number.isNaN(this.lastX) ? 0 : Math.hypot(x - this.lastX, z - this.lastZ);
    this.lastX = x; this.lastZ = z;
    position.set(x, y, z);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * TICK_RATE);

    if (this.player) {
      this.nameTag!.position.y = this.playerHeight + 0.55;
      // O corpo gira dentro do grupo, para a etiqueta e a caixa ficarem retas.
      this.player.update(dt, {
        x, y, z, yaw, pitch: b.pitch, sneaking: !!(this.flags & SNEAKING), prone: !!(this.flags & SWIMMING), riding: false,
        inWater: blockDef(world.getBlock(Math.floor(x), Math.floor(y + 0.3), Math.floor(z))).fluid === 'water',
        light: world.brightness(x, y + 1, z, day), hurt: this.hurtFlash > 0,
      });
      this.player.group.position.sub(position);
      this.shed(dt, moved, yaw, world, particles);
      return;
    }

    if (this.drop) {
      this.drop.update(performance.now() / 1000, world.brightness(x, y + 0.25, z, day));
      return;
    }

    this.group.rotation.y = yaw + Math.PI; // modelos olham -Z; o yaw das criaturas aponta para +Z
    const m = this.model;
    if (m) {
      this.lift += (this.riddenLift - this.lift) * approach(0.5, dt);
      m.group.position.y = this.lift;
      this.gait.advance(dt, moved);
      if (m.wings) {
        const flap = Math.sin(now * .005 + this.snap.id) * .36;
        m.wings[0].rotation.z = -flap;
        m.wings[1].rotation.z = flap;
      }
      if (m.legs.length >= 2) m.legs.forEach((leg, i) => { leg.rotation.x = this.gait.leg * (i % 2 === 0 ? 1 : -1); });
      if (m.head) {
        const headYaw = a.headYaw + turnTo(a.headYaw, b.headYaw) * t;
        m.head.rotation.set(a.pitch + (b.pitch - a.pitch) * t, turnTo(yaw, headYaw), 0, 'YXZ');
      }
      if (m.tail) m.tail.rotation.y = Math.sin(performance.now() / 300) * 0.5;
    }
    const middle = y + (MOBS[this.kind]?.height ?? 1) / 2;
    this.lit.set(world.brightness(x, middle, z, day), this.hurtFlash > 0);
  }

  /** Migalhas de quem come e poeira de quem corre. */
  private shed(dt: number, moved: number, yaw: number, world: ClientWorld, particles: Particles): void {
    const { x, y, z } = this.group.position;
    const before = this.eaten;
    this.eaten = this.flags & EATING ? before + dt * TICK_RATE : 0;
    const crumbs = this.eaten && crumbsDue(before, this.eaten);
    if (crumbs) particles.crumbs({ x, y: y + PLAYER_EYE, z }, yaw, this.snapB.pitch, this.itemId, crumbs);

    const ticks = Math.floor(this.clock + dt * TICK_RATE);
    this.clock += dt * TICK_RATE - ticks;
    if (!(this.flags & SPRINTING) || moved < dt) return;
    const under = world.getBlock(Math.floor(x), Math.floor(y - 0.1), Math.floor(z));
    for (let i = 0; i < ticks; i++) particles.sprint({ x, y, z, width: PLAYER_WIDTH, height: PLAYER_HEIGHT }, under);
  }

  dispose(): void {
    if (!this.drop) disposeModel(this.group);
    // Cada etiqueta tem textura própria; a geometria dos sprites é uma só para todos e fica.
    this.nameTag?.material.map?.dispose();
    this.nameTag?.material.dispose();
  }
}
