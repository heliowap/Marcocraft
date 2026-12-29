// Física AABB compartilhada: gravidade, colisão eixo a eixo, degraus, nado.

import {
  GRAVITY, TERMINAL_VELOCITY, JUMP_VELOCITY, STEP_HEIGHT,
  FLY_SPEED, FLY_SPRINT_SPEED, SWIM_SPEED, SNEAK_SPEED, SPRINT_SPEED, WALK_SPEED,
  PLAYER_HEIGHT, PLAYER_SNEAK_HEIGHT, TICK_RATE,
} from './constants.js';
import { BLOCKS, blockDef, isFluid } from './blocks.js';
import type { AABB } from './math.js';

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
}

export type WorldGetBlock = (x: number, y: number, z: number) => number;

export const PLAYER_KEYS = { FWD: 1, BACK: 2, LEFT: 4, RIGHT: 8, JUMP: 16, SNEAK: 32, SPRINT: 64 } as const;
export const MOUNT_SEAT_OFFSET = 1.1;

/** Raio em blocos que precisa estar carregado antes de simular o próximo tick. */
export function playerTerrainRadius(b: PhysicsBody): number {
  const maxSpeed = b.flying ? FLY_SPRINT_SPEED : SPRINT_SPEED;
  return b.width / 2 + Math.max(Math.abs(b.vx), Math.abs(b.vz), maxSpeed) / TICK_RATE;
}

/** Um tick. Y nos pés do jogador, velocidades em blocos/s e yaw em radianos. */
export function stepPlayer(state: PhysicsBody, input: {
  keys: number; yaw: number; hunger: number; mounted?: boolean; creative?: boolean;
}, get: WorldGetBlock) {
  const b = { ...state };
  const { keys, mounted } = input;
  const k = PLAYER_KEYS;
  const x = Number(!!(keys & k.RIGHT)) - Number(!!(keys & k.LEFT));
  const z = Number(!!(keys & k.BACK)) - Number(!!(keys & k.FWD));
  const jump = !!(keys & k.JUMP);
  const down = !!(keys & k.SNEAK);
  const crouch = down && !b.flying && !b.noClip;
  if (crouch) b.height = PLAYER_SNEAK_HEIGHT;
  else if (b.height < PLAYER_HEIGHT && (b.noClip ||
      sweepAxis(get, b, 'y', PLAYER_HEIGHT - b.height).travel >= PLAYER_HEIGHT - b.height - EPSILON)) {
    b.height = PLAYER_HEIGHT;
  }
  const sneaking = b.height === PLAYER_SNEAK_HEIGHT;
  const sprinting = !!(keys & k.SPRINT) && z < 0 && !sneaking && !mounted &&
    (b.flying || !!input.creative || input.hunger >= 7);
  const speed = b.noClip ? 8 : b.flying ? (sprinting ? FLY_SPRINT_SPEED : FLY_SPEED)
    : feetInFluid(get, b) === 'water' ? SWIM_SPEED
    : sneaking ? SNEAK_SPEED : sprinting ? SPRINT_SPEED : WALK_SPEED;
  const [vx, vz] = moveRelative(input.yaw, x, z, speed);
  if (mounted) {
    b.y -= MOUNT_SEAT_OFFSET;
    b.height += MOUNT_SEAT_OFFSET;
  }
  stepBody(get, b, 1 / TICK_RATE, vx, vz, jump, down || sneaking, { autoStep: !mounted });
  if (mounted) {
    b.y += MOUNT_SEAT_OFFSET;
    b.height = state.height;
  } else if (b.flying && b.onGround && down) b.flying = false;
  return { body: b, sprinting, sneaking };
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
 * Integra um passo de física.
 * `wishX/wishZ`: velocidade desejada no plano (já com speed aplicada).
 * `jump`: pedido de pulo; `sneak`: agachado (edge-guard).
 * `autoStep`: permite ao jogador subir um bloco inteiro ao caminhar.
 */
export function stepBody(get: WorldGetBlock, b: PhysicsBody, dt: number, wishX: number, wishZ: number, jump: boolean, sneak: boolean,
  options?: { autoStep: boolean }): void {
  const fluid = feetInFluid(get, b);
  b.inWater = fluid === 'water';
  b.wasInWater = b.inWater;
  b.onLadder = onClimbable(get, b);
  let stepHeight = STEP_HEIGHT;
  if (options?.autoStep) {
    const walking = !b.flying && !fluid && !b.onLadder && !jump && !sneak && (wishX !== 0 || wishZ !== 0);
    stepHeight = walking && b.vy <= 0 && hasGround(get, b.x, b.y, b.z, b.width) ? 1 : 0;
  }

  // atrito horizontal por bloco sob os pés
  const under = get(Math.floor(b.x), Math.floor(b.y - 0.01), Math.floor(b.z));
  const def = blockDef(under);
  const slip = b.onGround ? (def.slipperiness ?? 1) : 1;
  const accel = b.onGround ? 0.4 : (b.inWater ? 0.25 : 0.12);
  b.vx += (wishX - b.vx) * Math.min(1, accel * dt * 20) * (b.onGround ? slip : 1);
  b.vz += (wishZ - b.vz) * Math.min(1, accel * dt * 20) * (b.onGround ? slip : 1);
  if (def.slowFactor && b.onGround) { b.vx *= def.slowFactor; b.vz *= def.slowFactor; }

  if (b.noClip) {
    b.x += b.vx * dt; b.z += b.vz * dt;
    b.y += (jump ? 1 : 0) * dt * 8 + (sneak ? -1 : 0) * dt * 8;
    b.onGround = false;
    return;
  }

  if (b.flying) {
    const fy = jump ? 6 : sneak ? -6 : 0;
    b.vy += (fy - b.vy) * Math.min(1, 0.5 * dt * 20);
  } else if (b.onLadder) {
    b.vy = jump ? 2.2 : (sneak ? 0 : -1.5);
    if (wishX === 0 && wishZ === 0 && !jump && !sneak) b.vy = Math.max(b.vy, -1.5);
  } else if (b.inWater || fluid === 'lava') {
    const targetVy = jump ? 3.5 : -2.0;
    b.vy += (targetVy - b.vy) * Math.min(1, 0.3 * dt * 20);
    if (b.vy < -3.5) b.vy = -3.5;
  } else {
    b.vy -= GRAVITY * dt;
    if (b.vy < -TERMINAL_VELOCITY) b.vy = -TERMINAL_VELOCITY;
    if (jump && b.onGround) {
      b.vy = JUMP_VELOCITY;
      b.onGround = false;
    }
  }

  moveWithCollisions(get, b, dt, sneak, stepHeight);
}

function moveWithCollisions(get: WorldGetBlock, b: PhysicsBody, dt: number, sneak: boolean, stepHeight: number): void {
  const dy = b.vy * dt;
  const vertical = sweepAxis(get, b, 'y', dy);
  b.y += vertical.travel;
  if (vertical.hit) b.vy = 0;
  b.onGround = (dy < 0 && vertical.hit) || (dy === 0 && !b.flying && hasGround(get, b.x, b.y, b.z, b.width));
  const standingY = b.y;
  moveAxis(get, b, dt, 'x', sneak, stepHeight);
  moveAxis(get, b, dt, 'z', sneak, Math.max(0, stepHeight - (b.y - standingY)));
  if (!b.onGround && dy <= 0 && !b.flying && hasGround(get, b.x, b.y, b.z, b.width)) {
    b.onGround = true;
    b.vy = 0;
  }
}

function moveAxis(get: WorldGetBlock, b: PhysicsBody, dt: number, axis: 'x' | 'z', sneak: boolean, stepHeight: number): void {
  const velocity = axis === 'x' ? 'vx' : 'vz';
  const distance = b[velocity] * dt;
  if (distance === 0) return;
  const start = b[axis], startY = b.y;
  const wasOnGround = b.onGround;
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
  if (sneak && wasOnGround && !hasGround(get, b.x, b.y, b.z, 0)) {
    b[axis] = start;
    b.y = startY;
    b[velocity] = 0;
    return;
  }
  if (motion.hit) b[velocity] = 0;
  if (wasOnGround) b.onGround = hasGround(get, b.x, b.y, b.z, b.width);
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
