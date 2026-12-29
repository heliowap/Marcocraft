// Jogador local: física preditiva, reconciliação, câmera, interação com blocos.

import {
  CHUNK_X, CHUNK_Z, PhysicsBody, stepBody, hasGround, moveRelative, WALK_SPEED, FLY_SPEED,
  PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_EYE, PLAYER_SNEAK_EYE, REACH_DISTANCE,
  raycast, RayHit, blockDef, isCollidable, itemDef, B,
  headInFluid, yawToAzimuth,
} from '@blocaria/shared';
import { ClientWorld } from './world.js';
import { Input, KEY_FWD, KEY_BACK, KEY_LEFT, KEY_RIGHT, KEY_JUMP, KEY_SNEAK, KEY_SPRINT } from './input.js';
import { NetClient } from './net.js';

export const GM = { SOBREVIVENCIA: 0, CRIATIVO: 1, ESPECTADOR: 2 } as const;
/** Nome de cada Modo de jogo na interface, pelo número do protocolo. */
export const MODE_NAMES = ['Sobrevivência', 'Criativo', 'Espectador'];

export const SPEED = { walk: WALK_SPEED, sneak: 1.3, sprint: 5.6, fly: 10.9, water: 2.2 };

const CAMERA_STEP_RATE = 14;
const CAMERA_STEP_SPEED = 4.5;
const MAX_STEP_DELTA = 1.001;
const STEP_CORRECTION_HOLD = 0.05;
/** Abaixo disso, em blocos/s, o corpo conta como parado. */
const REST_SPEED = 0.05;
/** Parte do desvio corrigida a cada estado do servidor (20 por segundo) com o jogador parado. */
const REST_CORRECTION = 0.3;

export interface PendingInput { seq: number; dt: number; keys: number; yaw: number; pitch: number }

export class ClientPlayer {
  /** Id da própria entidade no servidor. */
  id = 0;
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
  private cameraOffsetY = 0;
  private cameraHold = 0;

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
    const [x, z] = moveRelative(this.yaw, 0, -1, Math.cos(this.pitch));
    return [x, Math.sin(this.pitch), z];
  }

  tick(dt: number, send = true): void {
    if (this.dead) return;
    const keys = this.keysDown();
    const b = this.body;

    const beforeY = b.y;
    this.move(dt, keys);
    const rise = b.y - beforeY;
    if (b.onGround && !b.flying && !b.noClip && rise > 0 && rise <= MAX_STEP_DELTA) {
      this.offsetCameraForHeight(rise);
      this.cameraHold = 0;
    }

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
    stepBody(get, this.body, dt, wishX, wishZ, jump, sneak, { autoStep: true });
  }

  private move(dt: number, keys: number, yaw = this.yaw): void {
    const b = this.body;
    const sneak = (keys & KEY_SNEAK) !== 0;
    const speed = b.flying ? SPEED.fly : b.inWater ? SPEED.water
      : sneak ? SPEED.sneak : (keys & KEY_SPRINT) ? SPEED.sprint : SPEED.walk;
    const x = Number(!!(keys & KEY_RIGHT)) - Number(!!(keys & KEY_LEFT));
    const z = Number(!!(keys & KEY_BACK)) - Number(!!(keys & KEY_FWD));
    const [wishX, wishZ] = moveRelative(yaw, x, z, speed);
    // Um chunk ainda em trânsito não é ar. Aguarde o servidor sem interromper
    // o envio dos controles nem inventar uma queda na borda do terreno.
    if (!b.noClip) {
      const half = b.width / 2;
      const x0 = Math.floor((b.x - half + Math.min(0, b.vx, wishX) * dt) / CHUNK_X);
      const x1 = Math.floor((b.x + half + Math.max(0, b.vx, wishX) * dt) / CHUNK_X);
      const z0 = Math.floor((b.z - half + Math.min(0, b.vz, wishZ) * dt) / CHUNK_Z);
      const z1 = Math.floor((b.z + half + Math.max(0, b.vz, wishZ) * dt) / CHUNK_Z);
      for (let cx = x0; cx <= x1; cx++) {
        for (let cz = z0; cz <= z1; cz++) if (!this.world.get(cx, cz)) return;
      }
    }
    this.applyStep((wx, wy, wz) => this.world.getBlock(wx, wy, wz), dt, wishX, wishZ, (keys & KEY_JUMP) !== 0, sneak);
  }

  /** Reconciliação com o estado do servidor. Desvio acima de 0,4 bloco é corrigido na hora; o resto, com o jogador parado. */
  reconcile(sx: number, sy: number, sz: number, svx: number, svy: number, svz: number, seqAck: number): void {
    this.pending = this.pending.filter(p => p.seq > seqAck);
    const body = this.body;
    const { x, y, z, onGround } = body;
    const err = Math.hypot(sx - x, sy - y, sz - z);
    if (err > 0.4) {
      body.x = sx; body.y = sy; body.z = sz;
      body.vx = svx; body.vy = svy; body.vz = svz;
      body.onGround = !body.flying && !body.noClip && svy <= 0 && hasGround(
        (wx, wy, wz) => this.world.getBlock(wx, wy, wz), sx, sy, sz, body.width,
      );
      // re-simula inputs não confirmados
      for (const pin of this.pending) {
        this.move(pin.dt, pin.keys, pin.yaw);
      }
      // Compensa a diferença final. A volta à posição confirmada e a repetição
      // do mesmo degrau não se tornam dois movimentos visuais separados.
      const dy = body.y - y;
      if (Math.hypot(body.x - x, body.z - z) > 1.5 || Math.abs(dy) > MAX_STEP_DELTA || body.flying || body.noClip) {
        this.resetCameraSmoothing();
      } else if (dy !== 0 && (onGround || body.onGround || this.cameraOffsetY !== 0)) {
        if (dy > 0) this.cameraHold = 0;
        else if (this.cameraOffsetY < 0 && this.pending.length) this.cameraHold = STEP_CORRECTION_HOLD;
        this.offsetCameraForHeight(dy);
      }
    } else if (err > 0 && this.keysDown() === 0 && this.pending.every(p => p.keys === 0) &&
        Math.hypot(svx, svy, svz) < REST_SPEED && Math.hypot(body.vx, body.vy, body.vz) < REST_SPEED) {
      // Em movimento, um desvio pequeno é só a latência. Com os dois lados parados, ele nunca sairia sozinho.
      const part = err < 0.005 ? 1 : REST_CORRECTION;
      body.x = part === 1 ? sx : x + (sx - x) * part;
      body.y = part === 1 ? sy : y + (sy - y) * part;
      body.z = part === 1 ? sz : z + (sz - z) * part;
    }
  }

  private offsetCameraForHeight(dy: number): void {
    this.cameraOffsetY = Math.max(-1.35, Math.min(1.35, this.cameraOffsetY - dy));
  }

  /** Avança a câmera uma vez por quadro usando o tempo real em segundos. */
  advanceCamera(dt: number): void {
    if (!(dt > 0) || (this.cameraOffsetY === 0 && this.cameraHold === 0)) return;
    if (this.dead || this.body.flying || this.body.noClip) {
      this.resetCameraSmoothing();
      return;
    }
    const elapsed = Math.max(0, dt - this.cameraHold);
    this.cameraHold = Math.max(0, this.cameraHold - dt);
    const distance = Math.abs(this.cameraOffsetY);
    const decelerationDistance = CAMERA_STEP_SPEED / CAMERA_STEP_RATE;
    // Integra primeiro o trecho com velocidade limitada, depois o amortecimento exponencial.
    const linearTime = Math.min(elapsed, Math.max(0, (distance - decelerationDistance) / CAMERA_STEP_SPEED));
    const dampedDistance = (distance - CAMERA_STEP_SPEED * linearTime) * Math.exp(-CAMERA_STEP_RATE * (elapsed - linearTime));
    this.cameraOffsetY = Math.sign(this.cameraOffsetY) * dampedDistance;
    if (Math.abs(this.cameraOffsetY) < 0.001) this.cameraOffsetY = 0;
  }

  resetCameraSmoothing(): void {
    this.cameraOffsetY = 0;
    this.cameraHold = 0;
  }

  rayHit(maxDist = REACH_DISTANCE, includeSources = false): RayHit | null {
    const [dx, dy, dz] = this.lookDir();
    return raycast(
      this.body.x, this.visualEyeY, this.body.z, dx, dy, dz, maxDist,
      (x, y, z) => {
        const id = this.world.getBlock(x, y, z);
        const def = blockDef(id);
        if (def.shape) return def.shape.boxes;
        return (includeSources && (id === B.WATER_0 || id === B.LAVA_0)) ||
          (id !== B.AIR && !def.replaceable && !def.fluid);
      });
  }

  private readonly solid = (x: number, y: number, z: number) => isCollidable(this.world.getBlock(x, y, z));

  /** A mira e a câmera acompanham o mesmo ponto durante a subida. */
  get visualEyeY(): number {
    const b = this.body;
    const ex = b.x, ez = b.z;
    const eye = this.eyeY + Math.sin(this.bobPhase) * 0.05;
    let ey = Math.max(b.y + 0.1, eye + this.cameraOffsetY);
    if (ey > eye) {
      const ceiling = raycast(ex, eye, ez, 0, 1, 0, ey - eye, this.solid);
      if (ceiling) ey = eye + Math.max(0, ceiling.dist - 0.02);
    }
    return ey;
  }

  /** posição da câmera (terceira pessoa: colisão com blocos) */
  cameraPos(): [number, number, number, number, number] {
    const b = this.body;
    const ex = b.x, ez = b.z;
    const ey = this.visualEyeY;
    if (this.camMode === 0 || this.solid(Math.floor(ex), Math.floor(ey), Math.floor(ez))) return [ex, ey, ez, this.yaw, this.pitch];
    const [dx, dy, dz] = this.lookDir();
    const back = this.camMode === 1 ? -1 : 1;
    const maxD = 4;
    const hit = raycast(ex, ey, ez, dx * back, dy * back, dz * back, maxD, this.solid);
    const distance = Math.max(0, (hit?.dist ?? maxD) - 0.2);
    return [ex + dx * back * distance, ey + dy * back * distance, ez + dz * back * distance, this.yaw, this.pitch];
  }

  azimuth(): number { return yawToAzimuth(this.yaw); }

  submerged(): 'water' | 'lava' | null {
    return headInFluid((x, y, z) => this.world.getBlock(x, y, z), this.body, PLAYER_EYE);
  }
}
