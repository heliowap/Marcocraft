// Jogador local: física preditiva, reconciliação, câmera, interação com blocos.

import {
  PhysicsBody, stepBody, WALK_SPEED, FLY_SPEED,
  PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_EYE, PLAYER_SNEAK_EYE, REACH_DISTANCE,
  raycast, RayHit, blockDef, isCollidable, itemDef, B,
  headInFluid, yawToAzimuth,
} from '@blocaria/shared';
import { ClientWorld } from './world.js';
import { Input, KEY_FWD, KEY_BACK, KEY_LEFT, KEY_RIGHT, KEY_JUMP, KEY_SNEAK, KEY_SPRINT } from './input.js';
import { NetClient } from './net.js';

export const GM = { SOBREVIVENCIA: 0, CRIATIVO: 1, ESPECTADOR: 2 } as const;

export const SPEED = { walk: WALK_SPEED, sneak: 1.3, sprint: 5.6, fly: 10.9, water: 2.2 };

export interface PendingInput { seq: number; dt: number; keys: number; yaw: number; pitch: number }

export class ClientPlayer {
  body: PhysicsBody = {
    x: 0, y: 80, z: 0, vx: 0, vy: 0, vz: 0,
    width: PLAYER_WIDTH, height: PLAYER_HEIGHT,
    onGround: false, flying: false, inWater: false, onLadder: false,
    noClip: false, wasInWater: false,
  };
  yaw = 0; pitch = 0;
  gamemode = 0;
  health = 20; hunger = 20; saturation = 5; oxygen = 20; xp = 0; level = 0;
  hotbarSlot = 0;
  seq = 0;
  pending: PendingInput[] = [];
  camMode = 0; // 0=1a pessoa, 1=3a traseira, 2=3a frontal
  bobPhase = 0;
  fovKick = 0;
  swing = 0;         // 0..1 animação do braço
  dead = false;
  spawnSet = false;
  lastHit: RayHit | null = null;
  digProgress = 0;   // 0..1 do lado do cliente (survival display)
  using = false;
  useTicks = 0;

  constructor(private world: ClientWorld, private net: NetClient, private input: Input) {}

  get eyeY(): number { return this.body.y + (this.keysDown() & KEY_SNEAK ? PLAYER_SNEAK_EYE : PLAYER_EYE); }

  keysDown(): number {
    let k = 0;
    if (this.input.down('forward')) k |= KEY_FWD;
    if (this.input.down('back')) k |= KEY_BACK;
    if (this.input.down('left')) k |= KEY_LEFT;
    if (this.input.down('right')) k |= KEY_RIGHT;
    if (this.input.down('jump')) k |= KEY_JUMP;
    if (this.input.down('sneak')) k |= KEY_SNEAK;
    if (this.input.down('sprint')) k |= KEY_SPRINT;
    return k;
  }

  /** direção do olhar (vetor) */
  lookDir(): [number, number, number] {
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    return [-sy * cp, sp, -cy * cp];
  }

  tick(dt: number, send = true): void {
    if (this.dead) return;
    const keys = this.keysDown();
    const b = this.body;

    // física com predição
    const get = (x: number, y: number, z: number) => this.world.getBlock(x, y, z);
    let speed = SPEED.walk;
    if (b.flying) speed = SPEED.fly;
    else if (b.inWater) speed = SPEED.water;
    else if (keys & KEY_SNEAK) speed = SPEED.sneak;
    else if (keys & KEY_SPRINT) speed = SPEED.sprint;

    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    let mx = 0, mz = 0;
    if (keys & KEY_FWD) { mx -= sy; mz -= cy; }
    if (keys & KEY_BACK) { mx += sy; mz += cy; }
    if (keys & KEY_LEFT) { mx -= cy; mz += sy; }
    if (keys & KEY_RIGHT) { mx += cy; mz -= sy; }
    const len = Math.hypot(mx, mz) || 1;
    const wishX = mx / len * speed, wishZ = mz / len * speed;

    this.applyStep(get, dt, wishX, wishZ, (keys & KEY_JUMP) !== 0, (keys & KEY_SNEAK) !== 0);

    if (send) {
      this.seq++;
      this.net.sendInput(this.seq, keys, this.yaw, this.pitch, this.hotbarSlot);
      this.pending.push({ seq: this.seq, dt, keys, yaw: this.yaw, pitch: this.pitch });
      if (this.pending.length > 120) this.pending.shift();
    }

    // head bob + fov
    const hSpeed = Math.hypot(b.vx, b.vz);
    if (b.onGround && hSpeed > 0.5) this.bobPhase += dt * hSpeed * 1.6;
    this.fovKick += (((keys & KEY_SPRINT) && !b.flying ? 12 : 0) - this.fovKick) * Math.min(1, dt * 8);
    if (this.swing > 0) this.swing = Math.max(0, this.swing - dt * 6);
  }

  applyStep(get: (x: number, y: number, z: number) => number, dt: number, wishX: number, wishZ: number, jump: boolean, sneak: boolean): void {
    stepBody(get, this.body, dt, wishX, wishZ, jump, sneak);
  }

  /** reconciliação: servidor manda posição + seqAck */
  reconcile(sx: number, sy: number, sz: number, svx: number, svy: number, svz: number, seqAck: number): void {
    this.pending = this.pending.filter(p => p.seq > seqAck);
    const err = Math.hypot(sx - this.body.x, sy - this.body.y, sz - this.body.z);
    if (err > 0.4) {
      this.body.x = sx; this.body.y = sy; this.body.z = sz;
      this.body.vx = svx; this.body.vy = svy; this.body.vz = svz;
      const get = (x: number, y: number, z: number) => this.world.getBlock(x, y, z);
      // re-simula inputs não confirmados
      for (const pin of this.pending) {
        this.yaw = pin.yaw; this.pitch = pin.pitch;
        const syy = Math.sin(pin.yaw), cyy = Math.cos(pin.yaw);
        let mx = 0, mz = 0;
        if (pin.keys & KEY_FWD) { mx -= syy; mz -= cyy; }
        if (pin.keys & KEY_BACK) { mx += syy; mz += cyy; }
        if (pin.keys & KEY_LEFT) { mx -= cyy; mz += syy; }
        if (pin.keys & KEY_RIGHT) { mx += cyy; mz -= syy; }
        const len = Math.hypot(mx, mz) || 1;
        const speed = this.body.flying ? SPEED.fly : (pin.keys & KEY_SNEAK) ? SPEED.sneak : (pin.keys & KEY_SPRINT) ? SPEED.sprint : SPEED.walk;
        stepBody(get, this.body, pin.dt, mx / len * speed, mz / len * speed, (pin.keys & KEY_JUMP) !== 0, (pin.keys & KEY_SNEAK) !== 0);
      }
    }
  }

  rayHit(maxDist = REACH_DISTANCE): RayHit | null {
    const [dx, dy, dz] = this.lookDir();
    return raycast(
      this.body.x, this.eyeY, this.body.z, dx, dy, dz, maxDist,
      (x, y, z) => {
        const id = this.world.getBlock(x, y, z);
        return id !== B.AIR && !blockDef(id).replaceable && !blockDef(id).fluid;
      });
  }

  /** posição da câmera (terceira pessoa: colisão com blocos) */
  cameraPos(): [number, number, number, number, number] {
    const b = this.body;
    const ex = b.x, ey = this.eyeY + Math.sin(this.bobPhase) * 0.05, ez = b.z;
    if (this.camMode === 0) return [ex, ey, ez, this.yaw, this.pitch];
    const [dx, dy, dz] = this.lookDir();
    const back = this.camMode === 1 ? -1 : 1;
    let d = 0;
    const maxD = 4;
    while (d < maxD) {
      const px = ex + dx * back * d, py = ey + dy * back * d, pz = ez + dz * back * d;
      if (isCollidable(this.world.getBlock(Math.floor(px), Math.floor(py), Math.floor(pz)))) break;
      d += 0.1;
    }
    return [ex + dx * back * (d - 0.2), ey + dy * back * (d - 0.2), ez + dz * back * (d - 0.2), this.yaw, this.pitch];
  }

  azimuth(): number { return yawToAzimuth(this.yaw); }

  submerged(): 'water' | 'lava' | null {
    return headInFluid((x, y, z) => this.world.getBlock(x, y, z), this.body, PLAYER_EYE);
  }
}
