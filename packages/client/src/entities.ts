// Render de entidades: modelos de cubos hierárquicos p/ mobs e jogadores,
// nametags, item drops, orbes de XP, interpolação de 100ms.

import * as THREE from 'three';
import { MobDef, MOBS, MOB, BoxPart, itemDef } from '@blocaria/shared';
import { ClientWorld } from './world.js';
import { EntitySnap } from './net.js';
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

function boxMesh(p: BoxPart): THREE.Mesh {
  const geo = new THREE.BoxGeometry(p.w, p.h, p.d);
  const mesh = new THREE.Mesh(geo, tileMaterial(p.tile, p.tint));
  mesh.position.set(p.x, p.y, p.z);
  return mesh;
}

/** modelo humanóide (jogadores) */
function makePlayerModel(skinSeed: number): { group: THREE.Group; head: THREE.Mesh; armL: THREE.Mesh; armR: THREE.Mesh; legL: THREE.Mesh; legR: THREE.Mesh; heldAnchor: THREE.Group } {
  const rnd = (() => { let s = skinSeed || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const skinC = [0.55 + rnd() * 0.35, 0.45 + rnd() * 0.3, 0.35 + rnd() * 0.25] as [number, number, number];
  const shirtC = [rnd(), rnd(), rnd()].map(v => 0.3 + v * 0.6) as [number, number, number];
  const pantsC = [rnd() * 0.4, rnd() * 0.4, 0.4 + rnd() * 0.4] as [number, number, number];
  const g = new THREE.Group();

  const mk = (w: number, h: number, d: number, x: number, y: number, z: number, tile: number, tint: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tileMaterial(tile, tint));
    m.position.set(x, y, z); g.add(m); return m;
  };
  // tronco
  mk(0.5, 0.72, 0.26, 0, 1.14, 0, 227, shirtC);
  const head = mk(0.48, 0.48, 0.48, 0, 1.72, 0, 228, skinC);
  // braços (pivô no ombro): geometria deslocada
  const mkArm = (side: number) => {
    const geo = new THREE.BoxGeometry(0.2, 0.72, 0.2);
    geo.translate(0, -0.3, 0);
    const m = new THREE.Mesh(geo, tileMaterial(227, shirtC));
    m.position.set(side * 0.36, 1.44, 0);
    g.add(m); return m;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const mkLeg = (side: number) => {
    const geo = new THREE.BoxGeometry(0.22, 0.78, 0.24);
    geo.translate(0, -0.36, 0);
    const m = new THREE.Mesh(geo, tileMaterial(229, pantsC));
    m.position.set(side * 0.13, 0.78, 0);
    g.add(m); return m;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  // item na mão direita
  const heldAnchor = new THREE.Group();
  heldAnchor.position.set(0, -0.55, -0.15);
  armR.add(heldAnchor);
  return { group: g, head, armL, armR, legL, legR, heldAnchor };
}

function makeMobModel(def: MobDef): { group: THREE.Group; head?: THREE.Mesh; legs: THREE.Mesh[]; tail?: THREE.Mesh } {
  const g = new THREE.Group();
  let head: THREE.Mesh | undefined;
  const legs: THREE.Mesh[] = [];
  let tail: THREE.Mesh | undefined;
  def.bodyParts.forEach((p, i) => {
    const geo = new THREE.BoxGeometry(p.w, p.h, p.d);
    const mesh = new THREE.Mesh(geo, tileMaterial(p.tile, p.tint));
    mesh.position.set(p.x, p.y, p.z);
    // pernas: pivô no topo (convenção: índices 2-5 são pernas)
    if (i >= 2 && i <= 5 && def.bodyParts.length >= 6) {
      geo.translate(0, -p.h / 2 + 0.05, 0);
      mesh.position.y = p.y + p.h / 2 - 0.05;
      legs.push(mesh);
    }
    if (i === 1) head = mesh;
    if (i === def.bodyParts.length - 1 && def.bodyParts.length > 6) tail = mesh;
    g.add(mesh);
  });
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

export class EntityView {
  group = new THREE.Group();
  snapA = { x: 0, y: 0, z: 0, yaw: 0, t: 0 };
  snapB = { x: 0, y: 0, z: 0, yaw: 0, t: 0 };
  walkPhase = 0;
  kind: number;
  model: { head?: THREE.Mesh; legs: THREE.Mesh[]; tail?: THREE.Mesh; armL?: THREE.Mesh; armR?: THREE.Mesh; heldAnchor?: THREE.Group };
  nameTag?: THREE.Sprite;
  hurtFlash = 0;
  deathT = -1;
  itemId = 0;
  lightCol = new THREE.Color(1, 1, 1);

  constructor(public snap: EntitySnap, skinSeed = 0) {
    this.kind = snap.kind;
    if (snap.kind === MOB.PLAYER) {
      const m = makePlayerModel(skinSeed);
      this.model = { head: m.head, armL: m.armL, armR: m.armR, legs: [m.legL, m.legR], heldAnchor: m.heldAnchor };
      this.group.add(m.group);
      this.nameTag = makeNameTag(snap.name);
      this.nameTag.position.y = 2.35;
      this.group.add(this.nameTag);
    } else if (snap.kind === MOB.ITEM_DROP) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), tileMaterial(itemDef(snap.itemId)?.tile ?? 0));
      this.model = { legs: [] };
      this.group.add(m);
    } else if (snap.kind === MOB.XP_ORB) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshBasicMaterial({ color: 0x7bff6a }));
      this.model = { legs: [] };
      this.group.add(m);
    } else if (snap.kind === MOB.ARROW) {
      const geo = new THREE.BoxGeometry(0.05, 0.05, 0.7);
      const m = new THREE.Mesh(geo, tileMaterial(172));
      this.model = { legs: [] };
      this.group.add(m);
    } else {
      const def = MOBS[snap.kind];
      if (def) {
        const m = makeMobModel(def);
        this.model = m;
        this.group.add(m.group);
        if (snap.name) {
          this.nameTag = makeNameTag(snap.name);
          this.nameTag.position.y = def.height + 0.5;
          this.group.add(this.nameTag);
        }
      } else this.model = { legs: [] };
    }
    this.group.position.set(snap.x, snap.y, snap.z);
    this.snapA = { x: snap.x, y: snap.y, z: snap.z, yaw: snap.yaw, t: performance.now() };
    this.snapB = { ...this.snapA };
  }

  pushSnap(x: number, y: number, z: number, yaw: number): void {
    this.snapA = this.snapB;
    this.snapB = { x, y, z, yaw, t: performance.now() };
    const moved = Math.hypot(x - this.snapA.x, z - this.snapA.z);
    this.walkPhase += moved * 2.5;
  }

  update(world: ClientWorld, day: number): void {
    const now = performance.now() - 100; // atraso de interpolação
    const a = this.snapA, b = this.snapB;
    const span = Math.max(1, b.t - a.t);
    const t = Math.min(1.4, Math.max(0, (now - a.t) / span)); // leve extrapolação
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    let dy = b.yaw - a.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    const yaw = a.yaw + dy * t;
    this.group.position.set(x, y, z);
    this.group.rotation.y = yaw + Math.PI; // modelos olham -Z; yaw 0 = -Z

    const m = this.model;
    const swing = Math.sin(this.walkPhase) * 0.6;
    if (m.legs.length >= 2) {
      m.legs.forEach((l, i) => l.rotation.x = swing * (i % 2 === 0 ? 1 : -1));
    }
    if (m.armL && m.armR) {
      m.armL.rotation.x = swing; m.armR.rotation.x = -swing;
    }
    if (m.head && this.lastHeadYaw !== undefined) {
      m.head.rotation.y = THREE.MathUtils.clamp(this.lastHeadYaw - yaw, -1.1, 1.1) * -1;
      m.head.rotation.x = this.lastPitch ?? 0;
    }
    if (m.tail) m.tail.rotation.y = Math.sin(performance.now() / 300) * 0.5;
    if (this.kind === MOB.ITEM_DROP) {
      this.group.rotation.y = now / 500;
      this.group.position.y = y + Math.sin(now / 400) * 0.1 + 0.2;
    }
    // flash de dano / morte
    if (this.hurtFlash > 0) this.hurtFlash -= 0.05;
    const def = MOBS[this.kind];
    if (this.deathT >= 0) {
      this.deathT += 0.05;
      this.group.rotation.z = Math.min(Math.PI / 2, this.deathT * 3);
      if (this.deathT > 1) this.group.position.y -= 0.02;
    }
    // iluminação: amostra de luz na posição
    const sky = world.skyAt(Math.floor(x), Math.floor(y + (def?.height ?? 1) / 2), Math.floor(z));
    const blk = world.blkAt(Math.floor(x), Math.floor(y + 1), Math.floor(z));
    const br = Math.min(1.2, 0.08 + (sky / 15) * day + (blk / 15) * 0.9);
    const flash = this.hurtFlash > 0 ? this.hurtFlash : 0;
    this.lightCol.setRGB(br + flash * 0.8, br * (1 - flash * 0.7), br * (1 - flash * 0.7));
    this.group.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && (mesh.material as THREE.MeshBasicMaterial).color) {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        if (!mesh.userData.base) mesh.userData.base = mat.color.clone();
        (mat.color as THREE.Color).copy(mesh.userData.base as THREE.Color).multiply(this.lightCol);
      }
    });
  }

  lastHeadYaw?: number;
  lastPitch?: number;
  dispose(): void {
    this.group.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); }
    });
  }
}
