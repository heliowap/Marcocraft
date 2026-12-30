// Física AABB compartilhada: movimento do jogador, corpos simples e colisão eixo a eixo.

import {
  GRAVITY, TERMINAL_VELOCITY, STEP_HEIGHT, AUTO_STEP_HEIGHT, TICK_RATE,
  FLY_SPEED, FLY_SPRINT_SPEED, FLY_LIFT, MOUNT_SPEED, MOUNT_ACCEL, MOUNT_DRAG, MOUNT_LIFT_SPEED, MOUNT_LIFT_ACCEL,
  MOVE_SPEED, SPRINT_BOOST, SNEAK_FACTOR, USE_FACTOR, AIR_ACCEL, FLUID_ACCEL,
  PLAYER_GRAVITY, JUMP_STRENGTH, SPRINT_JUMP_PUSH, JUMP_DELAY_TICKS, CLIMB_LIMIT, CLIMB_RISE, FLUID_LIFT, FLUID_JUMP_DEPTH,
  AIR_FRICTION, GROUND_SLIP, SPRINT_HUNGER, MINOR_COLLISION_ANGLE,
  PLAYER_HEIGHT, PLAYER_SNEAK_HEIGHT, PLAYER_SWIM_HEIGHT, PLAYER_EYE, PLAYER_SNEAK_EYE, PLAYER_SWIM_EYE,
} from './constants.js';
import { BLOCKS, blockDef, isFluid } from './blocks.js';
import { EXHAUSTION } from './survival.js';
import type { AABB } from './math.js';

/** Posição em blocos, com Y nos pés. Velocidade em blocos/s, já com o atrito do último passo. */
export interface PhysicsBody {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  width: number; height: number;
  onGround: boolean;
  flying: boolean;
  inWater: boolean;
  onLadder: boolean;
  noClip: boolean;          // espectador
  wasInWater: boolean;
  /** Nadando na horizontal. Só o jogador usa. */
  swimming?: boolean;
  /** Bateu de frente no último passo, o que impede correr. */
  blocked?: boolean;
  /** Ticks até poder pular de novo com a tecla segurada. */
  jumpDelay?: number;
}

export type WorldGetBlock = (x: number, y: number, z: number) => number;

export const PLAYER_KEYS = { FWD: 1, BACK: 2, LEFT: 4, RIGHT: 8, JUMP: 16, SNEAK: 32, SPRINT: 64 } as const;

/** Raio em blocos que precisa estar carregado antes de simular o próximo tick. */
export function playerTerrainRadius(b: PhysicsBody): number {
  const speed = Math.max(Math.abs(b.vx), Math.abs(b.vz), b.flying || b.noClip ? FLY_SPRINT_SPEED : 0);
  // Meio bloco cobre a aceleração do passo e a procura de apoio na borda.
  return b.width / 2 + speed / TICK_RATE + 0.5;
}

/** Altura dos olhos acima dos pés, em blocos, para a pose atual do corpo. */
export function playerEye({ height }: { height: number }): number {
  return height <= PLAYER_SWIM_HEIGHT ? PLAYER_SWIM_EYE : height <= PLAYER_SNEAK_HEIGHT ? PLAYER_SNEAK_EYE : PLAYER_EYE;
}

/**
 * Um tick do jogador, igual no cliente e no servidor. Não altera `state`.
 *
 * `yaw` e `pitch` em radianos (pitch positivo olha para cima). `hunger` em pontos. `using` indica
 * item em uso contínuo, como comida. Em Montaria, `seat` é a altura do assento (`MobDef.mount`) e `flying`, verdadeiro.
 * A tecla SPRINT é a intenção de correr; o resultado diz se correu.
 *
 * Devolve o corpo novo, a pose, `distance` (blocos percorridos na horizontal) e `exhaustion` (a somar em Sobrevivência).
 * Fórmula por tick: velocidade += aceleração; move; velocidade *= atrito (minecraft.wiki/w/Player#Movement_speed).
 */
export function stepPlayer(state: PhysicsBody, input: {
  keys: number; yaw: number; pitch?: number; hunger: number; seat?: number; creative?: boolean; using?: boolean;
}, get: WorldGetBlock) {
  const b = { ...state };
  const { keys, yaw, seat, using } = input;
  const mounted = seat !== undefined;
  const k = PLAYER_KEYS;
  const x = Number(!!(keys & k.RIGHT)) - Number(!!(keys & k.LEFT));
  const z = Number(!!(keys & k.BACK)) - Number(!!(keys & k.FWD));
  const jump = !!(keys & k.JUMP);
  const down = !!(keys & k.SNEAK);
  const free = b.flying || b.noClip;
  /** Montaria: aceleração, arrasto e limites próprios, separados do voo do Criativo. */
  const mountFlight = mounted && b.flying && !b.noClip;

  const water = free ? 0 : fluidDepth(get, b, 'water');
  const lava = free ? 0 : fluidDepth(get, b, 'lava');
  const submerged = water > 0 && headInFluid(get, b, playerEye(b)) === 'water';

  const wasSwimming = !!b.swimming && water > 0;
  const sprinting = !!(keys & k.SPRINT) && z < 0 && !mounted && (!!input.creative || input.hunger >= SPRINT_HUNGER) &&
    (wasSwimming || (!using && !b.blocked && (free || (!down && (water === 0 || submerged)))));
  const swimming = b.swimming = sprinting && (wasSwimming || submerged);

  if (!mounted) {
    const fits = (height: number) => b.noClip || height <= b.height ||
      sweepAxis(get, b, 'y', height - b.height).travel >= height - b.height - EPSILON;
    const pose = swimming ? PLAYER_SWIM_HEIGHT : down && !free ? PLAYER_SNEAK_HEIGHT : PLAYER_HEIGHT;
    b.height = fits(pose) ? pose : fits(PLAYER_SNEAK_HEIGHT) ? PLAYER_SNEAK_HEIGHT : PLAYER_SWIM_HEIGHT;
  }
  const sneaking = b.height === PLAYER_SNEAK_HEIGHT;
  const crawling = b.height === PLAYER_SWIM_HEIGHT && !swimming;
  const ladder = b.onLadder = !free && climbing(get, b);
  b.inWater = b.wasInWater = water > 0;

  // Daqui até o fim do passo, a velocidade fica em blocos/tick.
  const still = (v: number) => Math.abs(v) < 0.003 * TICK_RATE ? 0 : v / TICK_RATE;
  let vx = still(b.vx), vy = still(b.vy), vz = still(b.vz);
  const grounded = b.onGround && !free;
  const liquid = water > 0 || lava > 0;
  if (grounded && vy === 0) vy = liquid ? -PLAYER_GRAVITY / 16 : -PLAYER_GRAVITY * 0.98;

  let delay = Math.max(0, (b.jumpDelay ?? 0) - 1), jumped = false;
  let ax = 0, az = 0;
  const slip = blockDef(get(Math.floor(b.x), Math.floor(b.y - 0.5), Math.floor(b.z))).slipperiness ?? GROUND_SLIP;
  if (mountFlight) {
    const dt = 1 / TICK_RATE;
    const wishLength = Math.hypot(x, z);
    const cruise = MOUNT_SPEED / TICK_RATE;
    const maxStep = MOUNT_ACCEL / (TICK_RATE * TICK_RATE);
    if (wishLength > 0) {
      // Sem bônus diagonal: a direção é normalizada e vale a mesma velocidade em qualquer ângulo.
      const [dx, dz] = moveRelative(yaw, x, z, 1);
      const targetX = dx * cruise, targetZ = dz * cruise;
      const ddx = targetX - vx, ddz = targetZ - vz;
      const gap = Math.hypot(ddx, ddz);
      if (gap <= maxStep) { vx = targetX; vz = targetZ; }
      else { vx += ddx / gap * maxStep; vz += ddz / gap * maxStep; }
    } else {
      // Soltar freia até o repouso; inverter exige dissipar a velocidade anterior.
      const drag = Math.exp(-MOUNT_DRAG * dt);
      vx *= drag; vz *= drag;
      if (Math.hypot(vx, vz) < 0.003) vx = vz = 0;
    }
    const verticalWish = Number(jump) - Number(down);
    const liftTarget = verticalWish * MOUNT_LIFT_SPEED / TICK_RATE;
    const liftStep = MOUNT_LIFT_ACCEL / (TICK_RATE * TICK_RATE);
    if (verticalWish === 0) {
      if (Math.abs(vy) <= liftStep) vy = 0;
      else vy -= Math.sign(vy) * liftStep;
    } else {
      const gap = liftTarget - vy;
      if (Math.abs(gap) <= liftStep) vy = liftTarget;
      else vy += Math.sign(gap) * liftStep;
    }
    b.jumpDelay = 0;
  } else {
    if (free) vy += (Number(jump) - Number(down)) * FLY_LIFT;
    else if (!jump) delay = 0;
    else if (liquid && !(grounded && (water || lava) <= FLUID_JUMP_DEPTH)) vy += FLUID_LIFT;
    else if (grounded && delay === 0) {
      vy = JUMP_STRENGTH;
      delay = JUMP_DELAY_TICKS;
      jumped = true;
      if (sprinting) {
        const [px, pz] = moveRelative(yaw, 0, -1, SPRINT_JUMP_PUSH);
        vx += px; vz += pz;
      }
    }
    b.jumpDelay = delay;
    if (water > 0 && down) vy -= FLUID_LIFT;
    if (swimming) {
      const look = Math.sin(input.pitch ?? 0);
      // Sem água acima da cabeça, olhar para cima não tira o corpo da superfície.
      if (look <= 0 || jump || isFluid(get(Math.floor(b.x), Math.floor(b.y + 0.9), Math.floor(b.z)))) {
        vy += (look - vy) * (look < -0.2 ? 0.085 : 0.06);
      }
    }

    const boost = sprinting ? SPRINT_BOOST : 1;
    const accel = free ? (sprinting ? FLY_SPRINT_SPEED : FLY_SPEED) / TICK_RATE * (1 - AIR_FRICTION) / INPUT_SCALE
      : liquid ? FLUID_ACCEL
      : grounded ? MOVE_SPEED * boost * (GROUND_SLIP / slip) ** 3 : AIR_ACCEL * boost;
    const slowed = ((sneaking || crawling) && !free ? SNEAK_FACTOR : 1) * (using ? USE_FACTOR : 1);
    [ax, az] = moveRelative(yaw, x, z, Math.min(1, Math.hypot(x, z) * INPUT_SCALE * slowed) * accel);
    vx += ax; vz += az;
    if (ladder && !liquid) {
      vx = Math.max(-CLIMB_LIMIT, Math.min(CLIMB_LIMIT, vx));
      vz = Math.max(-CLIMB_LIMIT, Math.min(CLIMB_LIMIT, vz));
      vy = Math.max(down ? 0 : -CLIMB_LIMIT, vy);
    }
  }

  b.vx = vx * TICK_RATE; b.vy = vy * TICK_RATE; b.vz = vz * TICK_RATE;
  let hit = false;
  if (b.noClip) {
    b.x += vx; b.y += vy; b.z += vz;
    b.onGround = false;
  } else {
    if (mounted) {
      b.y -= seat;
      b.height += seat;
    }
    const climb = grounded && !jump && !down && !crawling && !liquid && !ladder && (x !== 0 || z !== 0);
    const contact = moveWithCollisions(get, b, 1 / TICK_RATE, down && !free, free ? 0 : climb ? AUTO_STEP_HEIGHT : STEP_HEIGHT);
    hit = contact.side;
    // Quem acabou de passar da borda ainda pode pular no tick seguinte.
    if (contact.floor) b.onGround = true;
    if (mounted) {
      b.y += seat;
      b.height = state.height;
    } else if (b.onGround) b.flying = false;
  }
  const dx = b.x - state.x, dz = b.z - state.z, distance = Math.hypot(dx, dz);
  const landed = b.onGround;
  if (mountFlight) {
    b.blocked = false;
    // O eixo bloqueado já sai com velocidade zero de `moveWithCollisions`; a Montaria não tem gravidade.
    if (landed && b.vy < 0) b.vy = 0;
    return { body: b, sprinting: false, sneaking, swimming, distance, exhaustion: 0 };
  }
  const alignment = (ax * dx + az * dz) / (Math.hypot(ax, az) * distance);
  b.blocked = hit && !(alignment > Math.cos(MINOR_COLLISION_ANGLE));

  // Atrito e gravidade preparam a velocidade do próximo passo.
  vx = b.vx / TICK_RATE; vy = b.vy / TICK_RATE; vz = b.vz / TICK_RATE;
  if (!free) {
    const factor = blockDef(get(Math.floor(b.x), Math.floor(b.y), Math.floor(b.z))).slowFactor ??
      blockDef(get(Math.floor(b.x), Math.floor(b.y - 0.5), Math.floor(b.z))).slowFactor ?? 1;
    vx *= factor; vz *= factor;
  }
  let friction = AIR_FRICTION;
  if (free) vy *= 0.6;
  else if (liquid) {
    friction = water > 0 ? (sprinting ? 0.9 : 0.8) : 0.5;
    if (hit && climbing(get, b)) vy = CLIMB_RISE;
    const deepLava = water === 0 && lava > FLUID_JUMP_DEPTH;
    vy *= deepLava ? 0.5 : 0.8;
    if (!sprinting && !deepLava) vy -= PLAYER_GRAVITY / 16;
    if (water === 0) vy -= PLAYER_GRAVITY / 4;
    // Encostar na margem ergue o corpo quando há espaço livre logo acima.
    if (hit && clearAt(get, b, vx * friction, vy + 0.6 - (b.y - state.y), vz * friction)) vy = 0.3;
  } else {
    if ((hit || jump) && climbing(get, b)) vy = CLIMB_RISE;
    vy = (vy - PLAYER_GRAVITY) * 0.98;
    if (grounded) friction *= slip;
  }
  if (landed && vy < 0) vy = 0;
  b.vx = vx * friction * TICK_RATE; b.vy = vy * TICK_RATE; b.vz = vz * friction * TICK_RATE;

  const exhaustion = free ? 0 : (jumped ? sprinting ? EXHAUSTION.sprintJump : EXHAUSTION.jump : 0) +
    (water > 0 ? EXHAUSTION.swim * (submerged ? Math.hypot(distance, b.y - state.y) : distance)
      : landed && sprinting ? EXHAUSTION.sprint * distance : 0);
  return { body: b, sprinting, sneaking, swimming, distance, exhaustion };
}

/** Peso do comando em um eixo. Duas teclas em diagonal chegam a 1 (minecraft.wiki/w/Walking#Speed). */
const INPUT_SCALE = 0.98;

/** Profundidade do líquido acima dos pés, em blocos. A fonte sem líquido em cima tem 8/9 de altura. */
function fluidDepth(get: WorldGetBlock, b: PhysicsBody, kind: 'water' | 'lava'): number {
  let depth = 0;
  eachCell(shrink(bodyAABB(b)), (x, y, z) => {
    const block = BLOCKS[get(x, y, z)];
    if (block?.fluid !== kind) return;
    const top = isFluid(get(x, y + 1, z)) === kind ? 1 : (8 - (block.fluidLevel ?? 0)) / 9;
    depth = Math.max(depth, y + top - b.y);
  });
  return depth;
}

function climbing(get: WorldGetBlock, b: PhysicsBody): boolean {
  return !!BLOCKS[get(Math.floor(b.x), Math.floor(b.y), Math.floor(b.z))]?.climbable;
}

/** O corpo deslocado não toca bloco sólido nem líquido. */
function clearAt(get: WorldGetBlock, b: PhysicsBody, dx: number, dy: number, dz: number): boolean {
  const box = shrink(bodyAABB({ ...b, x: b.x + dx, y: b.y + dy, z: b.z + dz }));
  let clear = true;
  eachCell(box, (x, y, z) => {
    const block = BLOCKS[get(x, y, z)];
    if (block?.fluid) clear = false;
    if (!block?.solid || block.collide === false) return;
    for (const part of block.shape?.boxes ?? FULL_BLOCK) {
      if (box.maxX > x + part.minX && box.minX < x + part.maxX && box.maxY > y + part.minY && box.minY < y + part.maxY &&
          box.maxZ > z + part.minZ && box.minZ < z + part.maxZ) clear = false;
    }
  });
  return clear;
}

function shrink(box: AABB): AABB {
  const m = 0.001;
  return { minX: box.minX + m, minY: box.minY + m, minZ: box.minZ + m, maxX: box.maxX - m, maxY: box.maxY - m, maxZ: box.maxZ - m };
}

function eachCell(box: AABB, visit: (x: number, y: number, z: number) => void): void {
  for (let y = Math.floor(box.minY); y <= Math.floor(box.maxY); y++)
    for (let z = Math.floor(box.minZ); z <= Math.floor(box.maxZ); z++)
      for (let x = Math.floor(box.minX); x <= Math.floor(box.maxX); x++) visit(x, y, z);
}

/** Converte e normaliza os eixos locais, com frente em -Z e direita em +X. */
export function moveRelative(yaw: number, x: number, z: number, speed: number): [number, number] {
  const length = Math.hypot(x, z);
  if (!length) return [0, 0];
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const scale = speed / length;
  return [(x * cos + z * sin) * scale, (z * cos - x * sin) * scale];
}

function bodyAABB(b: PhysicsBody): AABB {
  const w = b.width / 2;
  return { minX: b.x - w, minY: b.y, minZ: b.z - w, maxX: b.x + w, maxY: b.y + b.height, maxZ: b.z + w };
}

const EPSILON = 1e-8;
const FULL_BLOCK: readonly AABB[] = [{ minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 1, maxZ: 1 }];
const axisBounds = { x: ['minX', 'maxX'], y: ['minY', 'maxY'], z: ['minZ', 'maxZ'] } as const;
type Axis = keyof typeof axisBounds;

/** Varre a face dianteira ao longo de um eixo, mantendo o encaixe exato na primeira face sólida. */
function sweepAxis(get: WorldGetBlock, body: PhysicsBody, axis: Axis, distance: number): { travel: number; hit: boolean } {
  if (distance === 0) return { travel: 0, hit: false };
  const [min, max] = axisBounds[axis];
  const box = bodyAABB(body);
  const direction = Math.sign(distance);
  const edge = distance > 0 ? box[max] : box[min];
  const destination = edge + distance;
  box[min] = Math.min(edge, destination) - 2 * EPSILON;
  box[max] = Math.max(edge, destination) + 2 * EPSILON;
  const x0 = Math.floor(box.minX + EPSILON), x1 = Math.floor(box.maxX - EPSILON);
  const y0 = Math.floor(box.minY + EPSILON), y1 = Math.floor(box.maxY - EPSILON);
  const z0 = Math.floor(box.minZ + EPSILON), z1 = Math.floor(box.maxZ - EPSILON);

  let travel = Math.abs(distance);
  let hit = false;
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const block = BLOCKS[get(x, y, z)];
    if (!block?.solid || block.collide === false) continue;
    const shape = block.shape;
    const coordinate = axis === 'x' ? x : axis === 'y' ? y : z;
    for (const part of shape?.boxes ?? FULL_BLOCK) {
      if (shape && (
        (axis !== 'x' && (box.maxX <= x + part.minX + EPSILON || box.minX >= x + part.maxX - EPSILON)) ||
        (axis !== 'y' && (box.maxY <= y + part.minY + EPSILON || box.minY >= y + part.maxY - EPSILON)) ||
        (axis !== 'z' && (box.maxZ <= z + part.minZ + EPSILON || box.minZ >= z + part.maxZ - EPSILON))
      )) continue;
      const wall = coordinate + part[direction < 0 ? max : min];
      const gap = (wall - edge) * direction;
      if (gap < -EPSILON || gap > travel + EPSILON) continue;
      travel = Math.max(0, gap);
      hit = true;
    }
  }
  return { travel: travel * direction, hit };
}

export function feetInFluid(get: WorldGetBlock, b: PhysicsBody): 'water' | 'lava' | null {
  const f = isFluid(get(Math.floor(b.x), Math.floor(b.y + 0.4), Math.floor(b.z)));
  if (f) return f;
  return isFluid(get(Math.floor(b.x), Math.floor(b.y + 0.05), Math.floor(b.z)));
}

export function headInFluid(get: WorldGetBlock, b: PhysicsBody, eyeHeight: number): 'water' | 'lava' | null {
  return isFluid(get(Math.floor(b.x), Math.floor(b.y + eyeHeight), Math.floor(b.z)));
}

export function onClimbable(get: WorldGetBlock, b: PhysicsBody): boolean {
  const a = bodyAABB(b);
  const x0 = Math.floor(a.minX), x1 = Math.floor(a.maxX - 1e-9);
  const y0 = Math.floor(a.minY), y1 = Math.floor(a.maxY - 1e-9);
  const z0 = Math.floor(a.minZ), z1 = Math.floor(a.maxZ - 1e-9);
  for (let y = y0; y <= y1; y++)
    for (let z = z0; z <= z1; z++)
      for (let x = x0; x <= x1; x++)
        if (blockDef(get(x, y, z)).climbable) return true;
  return false;
}

/**
 * Integra um passo de física de Criatura, item ou esfera de XP, alterando `b`.
 * `wishX/wishZ`: velocidade desejada no plano, em blocos/s. O jogador usa `stepPlayer`.
 */
export function stepBody(get: WorldGetBlock, b: PhysicsBody, dt: number, wishX: number, wishZ: number): void {
  const fluid = feetInFluid(get, b);
  b.inWater = fluid === 'water';
  b.wasInWater = b.inWater;
  b.onLadder = onClimbable(get, b);

  // atrito horizontal por bloco sob os pés
  const def = blockDef(get(Math.floor(b.x), Math.floor(b.y - 0.01), Math.floor(b.z)));
  const accel = (b.onGround ? 0.4 : b.inWater ? 0.25 : 0.12) * dt * TICK_RATE;
  const grip = b.onGround ? (GROUND_SLIP / (def.slipperiness ?? GROUND_SLIP)) ** 3 : 1;
  b.vx += (wishX - b.vx) * Math.min(1, accel) * grip;
  b.vz += (wishZ - b.vz) * Math.min(1, accel) * grip;
  if (def.slowFactor && b.onGround) { b.vx *= def.slowFactor; b.vz *= def.slowFactor; }

  if (b.onLadder) b.vy = -1.5;
  else if (fluid) {
    b.vy += (-2.0 - b.vy) * Math.min(1, 0.3 * dt * TICK_RATE);
    if (b.vy < -3.5) b.vy = -3.5;
  } else b.vy = Math.max(-TERMINAL_VELOCITY, b.vy - GRAVITY * dt);

  moveWithCollisions(get, b, dt, false, STEP_HEIGHT);
}

/** Um tick de quem nada ou paira: só a velocidade pedida e as colisões. */
export function stepFree(get: WorldGetBlock, b: PhysicsBody, dt: number): void {
  b.inWater = b.wasInWater = feetInFluid(get, b) === 'water';
  b.onLadder = false;
  moveWithCollisions(get, b, dt, false, STEP_HEIGHT);
}

/**
 * Um tick de item ou esfera de XP: acelera, move e freia, com gravidade 0,04 e arrasto 0,98 por tick
 * (minecraft.wiki/w/Entity#Motion). No chão freia também pelo escorregar do bloco. Na água quase para e sobe devagar (sem fonte).
 */
export function stepDrop(get: WorldGetBlock, b: PhysicsBody): void {
  const wet = feetInFluid(get, b) !== null;
  if (wet) {
    b.vx *= 0.99; b.vz *= 0.99;
    b.vy = b.vy < 1.2 ? b.vy * 0.8 + 0.1 : b.vy * 0.99;
  } else b.vy -= 0.04 * TICK_RATE;
  moveWithCollisions(get, b, 1 / TICK_RATE, false, 0);
  const slip = b.onGround ? blockDef(get(Math.floor(b.x), Math.floor(b.y - 0.01), Math.floor(b.z))).slipperiness ?? GROUND_SLIP : 1;
  b.vx *= 0.98 * slip; b.vz *= 0.98 * slip; b.vy *= 0.98;
}

/** `floor`: tocou o chão ao descer. `side`: bateu em algo na horizontal. */
function moveWithCollisions(get: WorldGetBlock, b: PhysicsBody, dt: number, sneak: boolean, stepHeight: number) {
  const dy = b.vy * dt;
  const vertical = sweepAxis(get, b, 'y', dy);
  b.y += vertical.travel;
  if (vertical.hit) b.vy = 0;
  const floor = dy < 0 && vertical.hit;
  b.onGround = floor || (dy === 0 && !b.flying && hasGround(get, b.x, b.y, b.z, b.width));
  const standingY = b.y;
  const hitX = moveAxis(get, b, dt, 'x', sneak, stepHeight);
  const hitZ = moveAxis(get, b, dt, 'z', sneak, Math.max(0, stepHeight - (b.y - standingY)));
  if (!b.onGround && dy <= 0 && !b.flying && hasGround(get, b.x, b.y, b.z, b.width)) {
    b.onGround = true;
    b.vy = 0;
  }
  return { floor, side: hitX || hitZ };
}

/** Devolve true se bateu em algo. */
function moveAxis(get: WorldGetBlock, b: PhysicsBody, dt: number, axis: 'x' | 'z', sneak: boolean, stepHeight: number): boolean {
  const velocity = axis === 'x' ? 'vx' : 'vz';
  let distance = b[velocity] * dt;
  if (distance === 0) return false;
  const wasOnGround = b.onGround;
  if (sneak && wasOnGround) {
    // Agachado, recua em passos de 0,05 até haver apoio a no máximo um degrau abaixo.
    const supported = () => sweepAxis(get, { ...b, [axis]: b[axis] + distance }, 'y', -STEP_HEIGHT).hit;
    while (distance !== 0 && !supported()) distance = Math.abs(distance) <= 0.05 ? 0 : distance - Math.sign(distance) * 0.05;
    b[velocity] = distance / dt;
    if (distance === 0) return false;
  }
  let motion = sweepAxis(get, b, axis, distance);
  if (motion.hit && wasOnGround && stepHeight > EPSILON) {
    // Subir, atravessar e descer pela mesma varredura evita pousar dentro do bloco.
    const rise = sweepAxis(get, b, 'y', stepHeight).travel;
    const step = { ...b, y: b.y + rise };
    const across = sweepAxis(get, step, axis, distance);
    if (Math.abs(across.travel) > Math.abs(motion.travel) + EPSILON) {
      step[axis] += across.travel;
      const down = sweepAxis(get, step, 'y', -rise);
      if (down.hit) {
        b.y = step.y + down.travel;
        motion = across;
      }
    }
  }

  b[axis] += motion.travel;
  if (motion.hit) b[velocity] = 0;
  if (wasOnGround) b.onGround = hasGround(get, b.x, b.y, b.z, b.width);
  return motion.hit;
}

/** Testa se há chão em (x, y-ε, z) para um corpo de largura w. */
export function hasGround(get: WorldGetBlock, x: number, y: number, z: number, w: number): boolean {
  const floor = Math.round(y * 2) / 2;
  if (Math.abs(y - floor) > EPSILON) return false;
  const yy = Math.ceil(floor) - 1;
  const floorY = floor - yy;
  const atBlockTop = floorY === 1;
  const half = w / 2;
  const x0 = Math.floor(x - half + EPSILON), x1 = Math.max(x0, Math.floor(x + half - EPSILON));
  const z0 = Math.floor(z - half + EPSILON), z1 = Math.max(z0, Math.floor(z + half - EPSILON));
  for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) {
    const block = BLOCKS[get(xx, yy, zz)];
    if (!block?.solid || block.collide === false) continue;
    if (!block.shape) {
      if (atBlockTop) return true;
      continue;
    }
    for (const part of block.shape.boxes) {
      if (Math.abs(floorY - part.maxY) > EPSILON) continue;
      const overlaps = w > 0
        ? x + half > xx + part.minX + EPSILON && x - half < xx + part.maxX - EPSILON &&
          z + half > zz + part.minZ + EPSILON && z - half < zz + part.maxZ - EPSILON
        : x >= xx + part.minX && x < xx + part.maxX && z >= zz + part.minZ && z < zz + part.maxZ;
      if (overlaps) return true;
    }
  }
  return false;
}
