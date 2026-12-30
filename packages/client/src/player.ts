// Jogador local: física preditiva, reconciliação, câmera, interação com blocos.

import {
  CHUNK_X, CHUNK_Z, PhysicsBody, stepPlayer, hasGround, moveRelative, TICK_RATE, playerEye,
  PLAYER_WIDTH, PLAYER_HEIGHT, reach, attackStrength, meleeAttack,
  raycast, RayHit, blockDef, isCollidable, itemDef, B,
  headInFluid, yawToAzimuth, playerTerrainRadius,
} from '@marcocraft/shared';
import { ClientWorld } from './world.js';
import { Input, KEY_FWD, KEY_BACK, KEY_LEFT, KEY_RIGHT, KEY_JUMP, KEY_SNEAK, KEY_SPRINT } from './input.js';
import { NetClient } from './net.js';
import { cameraDistance } from './camera.js';
import { isFullTarget, targetBoxes } from './block-look.js';

export const GM = { SOBREVIVENCIA: 0, CRIATIVO: 1, ESPECTADOR: 2 } as const;
/** Nome de cada Modo de jogo na interface, pelo número do protocolo. */
export const MODE_NAMES = ['Sobrevivência', 'Criativo', 'Espectador'];

const CAMERA_STEP_RATE = 14;
const CAMERA_STEP_SPEED = 4.5;
const MAX_STEP_DELTA = 1.001;
const STEP_CORRECTION_HOLD = 0.05;
/** Abaixo disso, em blocos/s, o corpo conta como parado. */
const REST_SPEED = 0.05;
/** Parte do desvio corrigida a cada estado do servidor (20 por segundo) com o jogador parado. */
const REST_CORRECTION = 0.3;
/** Duração linear entre duas confirmações do servidor (20 Hz = 50 ms). */
const MOUNT_VISUAL_DURATION = 1 / TICK_RATE;
/** Defasagem máxima do ponto visual em relação ao último estado recebido, em blocos. */
const MOUNT_VISUAL_LAG = 1.5;
/** Acima disto é teletransporte ou troca de entidade: o ponto visual salta. */
const MOUNT_VISUAL_SNAP = 4;

/** Raio em coordenadas do Mundo; `dir` é unitária. */
export interface Ray { origin: number[]; dir: number[] }

/** minecraft.wiki/w/Melee_attack#Attack_knockback */
const SPRINT_HIT_SLOWDOWN = 0.6;

export interface PendingInput { seq: number; dt: number; keys: number; yaw: number; pitch: number; using: boolean }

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
  dead = false;
  spawnSet = false;
  lastHit: RayHit | null = null;
  digProgress = 0;   // 0..1 do lado do cliente (survival display)
  /** Comendo o item da mão, o que deixa o passo lento. A interação liga, desliga, conta o tempo e avisa o servidor. */
  using = false;
  useTicks = 0;      // ticks desde o início do uso
  /** Corrida confirmada pelo último passo, não a tecla. */
  sprinting = false;
  private cameraOffsetY = 0;
  private cameraHold = 0;
  private fraction = 0;
  private jumpQueued = false;
  /** Joga por toque. Avise o servidor junto (`net.setSettings`): ele valida o Alcance. */
  touch = false;
  private lastSlot = 0;
  /** Teclas do último INPUT: o servidor continua com elas até receber outro. */
  private sentKeys = 0;
  /** Ticks desde o último golpe, bloco quebrado ou troca de item. */
  private sinceAttack = Infinity;
  private heldItem?: number;
  private dx = 0;
  private dz = 0;
  private sprintSpent = false;
  /** Ponto visual único do cavaleiro, da Montaria, do olho, da mira e dos raios. */
  private mountVisualActive = false;
  private mountVisual = {
    x: 0, y: 0, z: 0,
    fromX: 0, fromY: 0, fromZ: 0,
    toX: 0, toY: 0, toZ: 0,
    elapsed: 0, ready: false,
  };

  constructor(private world: ClientWorld, private net: NetClient, private input: Input) {}

  get eyeY(): number { return this.body.y + playerEye(this.body); }

  /** Alcance em blocos no Modo de jogo atual, igual ao do servidor. `itemId` é o item na mão (0 = vazia). */
  reach(itemId = 0) { return reach(this.gamemode === GM.CRIATIVO, itemId, this.touch); }

  /** Carga de ataque de 0 a 1, para o indicador. */
  charge(itemId: number): number { return attackStrength(this.sinceAttack, itemId); }

  /**
   * Uma vez por quadro, também montado ou morto: avança a Carga em tempo real e a zera quando muda o item da mão.
   * Como no servidor, só o ID conta: ir para outro slot com o mesmo item não zera, e o primeiro item começa carregado.
   */
  hold(itemId: number, seconds: number): void {
    this.sinceAttack += seconds * TICK_RATE;
    if (this.heldItem !== undefined && this.heldItem !== itemId) this.resetCharge();
    this.heldItem = itemId;
  }

  /** Zera a Carga: chame quando um bloco quebrar. */
  resetCharge(): void { this.sinceAttack = 0; }

  /** Chame ao enviar um ataque. Prevê a perda de velocidade e o fim da corrida que o servidor aplica. */
  attack(itemId: number): void {
    const { kind } = meleeAttack(this.sinceAttack, itemId, { sprinting: this.sprinting && !this.sprintSpent });
    this.sinceAttack = 0;
    if (kind !== 'knockback') return;
    this.body.vx *= SPRINT_HIT_SLOWDOWN; this.body.vz *= SPRINT_HIT_SLOWDOWN;
    this.sprintSpent = true;
    this.input.endSprint();
  }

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
    if (this.dead || !Number.isFinite(dt) || dt <= 0) return;
    const keys = this.keysDown();
    const b = this.body;
    this.fraction += dt * TICK_RATE;
    this.jumpQueued ||= !!(keys & KEY_JUMP);
    if (send && this.fraction < 1 - 1e-9 && this.aimChanged) this.send(keys);
    while (this.fraction >= 1 - 1e-9) {
      this.fraction = Math.max(0, this.fraction - 1);
      this.predict(this.jumpQueued ? keys | KEY_JUMP : keys, send);
      this.jumpQueued = false;
    }
  }

  /** O slot e o olhar de um clique precisam chegar antes da ação, sem esperar o tick. */
  private get aimChanged(): boolean {
    return this.lastSlot !== this.hotbarSlot || this.input.hit('use') || this.input.hit('attack');
  }

  private send(keys: number): void {
    this.sentKeys = keys;
    this.lastSlot = this.hotbarSlot;
    this.net.sendInput(++this.seq, keys, this.yaw, this.pitch, this.hotbarSlot);
  }

  /**
   * Montado, só o servidor move: envia os comandos sem prever, uma vez por tick como a pé, e na hora quando muda
   * uma tecla ou o slot ou há um clique. Enviar por quadro passaria do limite de pacotes do servidor em telas rápidas.
   */
  steer(dt: number): void {
    const keys = this.keysDown();
    this.jumpQueued = false;
    this.fraction += dt * TICK_RATE;
    const due = this.fraction >= 1 - 1e-9;
    if (due) this.fraction = Math.max(0, this.fraction - 1) % 1;
    if (due || keys !== this.sentKeys || this.aimChanged) this.send(keys);
  }

  /** Descarta o pulo pendente e solta as teclas no servidor na hora. Com a aba oculta não há outro quadro para isso. */
  release(): void {
    this.jumpQueued = false;
    if (this.sentKeys) this.send(0);
  }

  private predict(keys: number, send: boolean): void {
    const b = this.body;
    const { x, y: beforeY, z } = b;
    this.move(keys);
    if (keys & KEY_SPRINT && !this.sprinting) this.input.endSprint();
    this.sprintSpent &&= this.sprinting;
    this.dx = b.x - x;
    this.dz = b.z - z;
    const rise = b.y - beforeY;
    if (b.onGround && !b.flying && !b.noClip && rise > 0 && rise <= MAX_STEP_DELTA) {
      this.offsetCameraForHeight(rise);
      this.cameraHold = 0;
    }

    if (send) {
      this.send(keys);
      this.pending.push({ seq: this.seq, dt: 1 / TICK_RATE, keys, yaw: this.yaw, pitch: this.pitch, using: this.using });
      if (this.pending.length > 120) this.pending.shift();
    }

  }

  private move(keys: number, yaw = this.yaw, pitch = this.pitch, using = this.using): void {
    const b = this.body;
    if (!b.noClip) {
      const r = playerTerrainRadius(b);
      for (let cx = Math.floor((b.x - r) / CHUNK_X); cx <= Math.floor((b.x + r) / CHUNK_X); cx++)
        for (let cz = Math.floor((b.z - r) / CHUNK_Z); cz <= Math.floor((b.z + r) / CHUNK_Z); cz++)
          if (!this.world.get(cx, cz)) return;
    }
    const result = stepPlayer(b, { keys, yaw, pitch, using, hunger: this.hunger, creative: this.gamemode === GM.CRIATIVO },
      (x, y, z) => this.world.getBlock(x, y, z));
    Object.assign(b, result.body);
    this.sprinting = result.sprinting;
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
        this.move(pin.keys, pin.yaw, pin.pitch, pin.using);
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
    this.dx = this.dz = 0;
    this.cameraOffsetY = 0;
    this.cameraHold = 0;
  }

  /** Entra ou sai do conjunto montado: descarta a transição e começa no estado confirmado. */
  setMountVisual(active: boolean): void {
    this.mountVisualActive = active;
    this.resetMountVisual();
    this.resetCameraSmoothing();
  }

  /** Volta o ponto visual ao estado confirmado: montar, desmontar, morrer, teletransportar ou trocar de dimensão. */
  resetMountVisual(): void {
    const { x, y, z } = this.body;
    const finite = Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z);
    this.mountVisual = {
      x: finite ? x : 0, y: finite ? y : 0, z: finite ? z : 0,
      fromX: x, fromY: y, fromZ: z, toX: x, toY: y, toZ: z,
      elapsed: MOUNT_VISUAL_DURATION, ready: finite,
    };
  }

  /**
   * Amostra o conjunto montado uma vez por quadro: interpolação linear de 50 ms entre confirmações
   * regulares do servidor, sem extrapolar, com defasagem limitada e transição descartada em teleporte.
   * O servidor continua autoritativo: `body` é o estado confirmado.
   */
  advanceMountVisual(dt: number): void {
    if (!this.mountVisualActive) return;
    const target = this.body, visual = this.mountVisual;
    if (!visual.ready || ![target.x, target.y, target.z].every(Number.isFinite)) {
      this.resetMountVisual();
      return;
    }
    if (target.x !== visual.toX || target.y !== visual.toY || target.z !== visual.toZ) {
      const dx = target.x - visual.x, dy = target.y - visual.y, dz = target.z - visual.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > MOUNT_VISUAL_SNAP) {
        this.resetMountVisual();
        return;
      }
      if (dist > MOUNT_VISUAL_LAG) {
        // Defasagem limitada a poucos ticks: o ponto visual parte do limite atrás do alvo.
        const keep = MOUNT_VISUAL_LAG / dist;
        visual.x = target.x - dx * keep;
        visual.y = target.y - dy * keep;
        visual.z = target.z - dz * keep;
      }
      visual.fromX = visual.x; visual.fromY = visual.y; visual.fromZ = visual.z;
      visual.toX = target.x; visual.toY = target.y; visual.toZ = target.z;
      visual.elapsed = 0;
    }
    if (visual.elapsed < MOUNT_VISUAL_DURATION && dt > 0) {
      visual.elapsed = Math.min(MOUNT_VISUAL_DURATION, visual.elapsed + dt);
      const t = visual.elapsed / MOUNT_VISUAL_DURATION;
      visual.x = visual.fromX + (visual.toX - visual.fromX) * t;
      visual.y = visual.fromY + (visual.toY - visual.fromY) * t;
      visual.z = visual.fromZ + (visual.toZ - visual.fromZ) * t;
    }
  }

  /** Sem `ray`, segue o olhar. Com ele, o alcance continua contado a partir dos olhos. */
  rayHit(maxDist = this.reach().block, includeSources = false, ray?: Ray): RayHit | null {
    const eye = [this.visualX, this.visualEyeY, this.visualZ];
    const { origin, dir } = ray ?? { origin: eye, dir: this.lookDir() };
    return raycast(
      origin[0], origin[1], origin[2], dir[0], dir[1], dir[2],
      maxDist + Math.hypot(origin[0] - eye[0], origin[1] - eye[1], origin[2] - eye[2]),
      (x, y, z) => {
        const id = this.world.getBlock(x, y, z);
        if (isFullTarget(id)) return true;
        return (includeSources && (id === B.WATER_0 || id === B.LAVA_0)) || targetBoxes(id);
      });
  }

  private readonly solid = (x: number, y: number, z: number) => isCollidable(this.world.getBlock(x, y, z));

  /** Velocidade horizontal percebida, em blocos/s: a do último deslocamento, porque `vx` e `vz` já trazem o atrito. */
  get speed(): number { return Math.hypot(this.dx, this.dz) * TICK_RATE; }

  /** A mira e a câmera acompanham o mesmo ponto durante a subida. Montado, o ponto visual é o do conjunto suavizado. */
  get visualX(): number { return this.mountVisualActive ? this.mountVisual.x : this.body.x - this.dx * (1 - this.fraction); }
  get visualZ(): number { return this.mountVisualActive ? this.mountVisual.z : this.body.z - this.dz * (1 - this.fraction); }
  /** Pés visuais do jogador; no conjunto montado é o ponto confirmado amortecido. */
  get visualY(): number { return this.mountVisualActive ? this.mountVisual.y : this.body.y; }
  get visualEyeY(): number {
    const b = this.body;
    if (this.mountVisualActive) return this.mountVisual.y + playerEye(b);
    const ex = this.visualX, ez = this.visualZ;
    const eye = this.eyeY;
    let ey = Math.max(b.y + 0.1, eye + this.cameraOffsetY);
    if (ey > eye) {
      const ceiling = raycast(ex, eye, ez, 0, 1, 0, ey - eye, this.solid);
      if (ceiling) ey = eye + Math.max(0, ceiling.dist - 0.02);
    }
    return ey;
  }

  /** Posição e giro da câmera, sem efeitos. Em terceira pessoa a distância encurta diante de blocos. */
  cameraPos(): [x: number, y: number, z: number, yaw: number, pitch: number] {
    const eye = [this.visualX, this.visualEyeY, this.visualZ] as const;
    const [ex, ey, ez] = eye;
    if (this.camMode === 0) return [ex, ey, ez, this.yaw, this.pitch];
    const front = this.camMode === 2;
    // De frente, a câmera olha de volta para o jogador: gira meia volta e inverte a inclinação.
    const yaw = front ? this.yaw + Math.PI : this.yaw, pitch = front ? -this.pitch : this.pitch;
    if (this.solid(Math.floor(ex), Math.floor(ey), Math.floor(ez))) return [ex, ey, ez, yaw, pitch];
    const back = this.lookDir().map(v => front ? v : -v);
    const distance = cameraDistance((x, y, z) => this.world.getBlock(x, y, z), eye, back);
    return [ex + back[0] * distance, ey + back[1] * distance, ez + back[2] * distance, yaw, pitch];
  }

  azimuth(): number { return yawToAzimuth(this.yaw); }

  submerged(): 'water' | 'lava' | null {
    return headInFluid((x, y, z) => this.world.getBlock(x, y, z), this.body, playerEye(this.body));
  }
}
