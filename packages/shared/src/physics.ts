// Física AABB compartilhada: gravidade, colisão eixo a eixo, degraus, nado.

import {
  GRAVITY, TERMINAL_VELOCITY, JUMP_VELOCITY, STEP_HEIGHT,
} from './constants.js';
import { isCollidable, blockDef, isFluid } from './blocks.js';
import { AABB, aabbOverlap, blockAABB } from './math.js';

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

/** Coleta blocos sólidos que colidem com a AABB expandida. */
function colliders(get: WorldGetBlock, a: AABB): AABB[] {
  const out: AABB[] = [];
  const x0 = Math.floor(a.minX), x1 = Math.floor(a.maxX - 1e-9);
  const y0 = Math.floor(a.minY), y1 = Math.floor(a.maxY - 1e-9);
  const z0 = Math.floor(a.minZ), z1 = Math.floor(a.maxZ - 1e-9);
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const id = get(x, y, z);
        if (isCollidable(id)) out.push(blockAABB(x, y, z));
      }
    }
  }
  return out;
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
 */
export function stepBody(get: WorldGetBlock, b: PhysicsBody, dt: number, wishX: number, wishZ: number, jump: boolean, sneak: boolean): void {
  const fluid = feetInFluid(get, b);
  b.inWater = fluid === 'water';
  b.wasInWater = b.inWater;
  b.onLadder = onClimbable(get, b);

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

  moveWithCollisions(get, b, dt, sneak);
}

function moveWithCollisions(get: WorldGetBlock, b: PhysicsBody, dt: number, sneak: boolean): void {
  const a = () => bodyAABB(b);
  b.onGround = false;

  // eixo Y primeiro
  b.y += b.vy * dt;
  let box = a();
  for (const c of colliders(get, box)) {
    if (!aabbOverlap(a(), c)) continue;
    if (b.vy <= 0 && box.minY < c.maxY) {
      b.y = c.maxY;
      b.vy = 0;
      b.onGround = true;
    } else if (b.vy > 0 && box.maxY > c.minY) {
      b.y = c.minY - b.height;
      b.vy = 0;
    }
    box = a();
  }

  // X
  moveAxis(get, b, dt, 'x', sneak);
  // Z
  moveAxis(get, b, dt, 'z', sneak);
}

function moveAxis(get: WorldGetBlock, b: PhysicsBody, dt: number, axis: 'x' | 'z', sneak: boolean): void {
  const v = axis === 'x' ? b.vx : b.vz;
  if (v === 0) return;
  const a = () => bodyAABB(b);
  const prev = axis === 'x' ? b.x : b.z;
  const wasOnGround = b.onGround;
  if (axis === 'x') b.x += v * dt; else b.z += v * dt;
  let box = a();
  let blocked = false;
  for (const c of colliders(get, box)) {
    if (!aabbOverlap(a(), c)) continue;
    blocked = true;
    if (axis === 'x') {
      b.x = v > 0 ? c.minX - b.width / 2 - 1e-6 : c.maxX + b.width / 2 + 1e-6;
    } else {
      b.z = v > 0 ? c.minZ - b.width / 2 - 1e-6 : c.maxZ + b.width / 2 + 1e-6;
    }
    box = a();
  }

  // Edge-guard do sneak: se ia cair da borda e está no chão, volta.
  // Amostra o chão sob a posição candidata (b.x/b.z já incluem o passo).
  if (sneak && wasOnGround && !blocked) {
    const fy0 = Math.floor(b.y - 0.4), fy1 = Math.floor(b.y - 1.4);
    if (!isCollidable(get(Math.floor(b.x), fy0, Math.floor(b.z)))
      && !isCollidable(get(Math.floor(b.x), fy1, Math.floor(b.z)))) {
      if (axis === 'x') { b.x = prev; b.vx = 0; } else { b.z = prev; b.vz = 0; }
    }
  }

  // Degrau: se bloqueado e no chão, tenta subir STEP_HEIGHT
  if (blocked && wasOnGround) {
    const bx = b.x, bz = b.z;
    if (axis === 'x') b.x = prev + v * dt; else b.z = prev + v * dt;
    const oldY = b.y;
    b.y += STEP_HEIGHT;
    let ok = true;
    for (const c of colliders(get, a())) {
      if (aabbOverlap(a(), c)) { ok = false; break; }
    }
    if (ok) {
      // aterrissa no degrau
      const oldVy = b.vy; b.vy = -9.8 * dt;
      b.y = oldY + STEP_HEIGHT;
      // cair até encostar
      let y = b.y;
      while (y > oldY) {
        b.y = y;
        let hitG = false;
        for (const c of colliders(get, a())) {
          if (aabbOverlap(a(), c)) { hitG = true; break; }
        }
        if (hitG) break;
        y -= 0.05;
      }
      b.y = y;
      b.vy = oldVy;
      b.onGround = true;
    } else {
      if (axis === 'x') b.x = bx; else b.z = bz;
      if (axis === 'x') b.vx = 0; else b.vz = 0;
    }
  } else if (blocked) {
    if (axis === 'x') b.vx = 0; else b.vz = 0;
  }
}

/** Testa se há chão em (x, y-ε, z) para um corpo de largura w. */
export function hasGround(get: WorldGetBlock, x: number, y: number, z: number, w: number): boolean {
  const yy = Math.floor(y - 0.1);
  for (const dx of [-w / 2 + 0.05, w / 2 - 0.05]) {
    for (const dz of [-w / 2 + 0.05, w / 2 - 0.05]) {
      if (isCollidable(get(Math.floor(x + dx), yy, Math.floor(z + dz)))) return true;
    }
  }
  return false;
}
