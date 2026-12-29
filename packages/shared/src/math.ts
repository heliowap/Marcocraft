// Matemática: vetores, AABB, raycast voxel (DDA), ângulos/bússola.

import { DAY_LENGTH_TICKS, PLAYER_HEIGHT, PLAYER_WIDTH } from './constants.js';

export interface AABB {
  minX: number; minY: number; minZ: number;
  maxX: number; maxY: number; maxZ: number;
}

export function playerAABB(x: number, y: number, z: number, h = PLAYER_HEIGHT): AABB {
  const w = PLAYER_WIDTH / 2;
  return { minX: x - w, minY: y, minZ: z - w, maxX: x + w, maxY: y + h, maxZ: z + w };
}

export function aabbOverlap(a: AABB, b: AABB): boolean {
  return a.minX < b.maxX && a.maxX > b.minX &&
         a.minY < b.maxY && a.maxY > b.minY &&
         a.minZ < b.maxZ && a.maxZ > b.minZ;
}

export function blockAABB(x: number, y: number, z: number): AABB {
  return { minX: x, minY: y, minZ: z, maxX: x + 1, maxY: y + 1, maxZ: z + 1 };
}

export function entityAABB(e: { x: number; y: number; z: number; width: number; height: number }, margin = 0): AABB {
  const radius = e.width / 2 + margin;
  return { minX: e.x - radius, maxX: e.x + radius, minY: e.y - margin, maxY: e.y + e.height + margin,
    minZ: e.z - radius, maxZ: e.z + radius };
}

export function distanceToBox(x: number, y: number, z: number, box: AABB): number {
  return Math.hypot(x - clamp(x, box.minX, box.maxX), y - clamp(y, box.minY, box.maxY), z - clamp(z, box.minZ, box.maxZ));
}

/** Primeiro t em origem + t × direção. Direção unitária mede blocos; deslocamento mede fração do passo. */
export function rayAABB(x: number, y: number, z: number, dx: number, dy: number, dz: number, box: AABB, limit: number): number {
  let enter = 0, exit = limit;
  for (const [origin, delta, min, max] of [
    [x, dx, box.minX, box.maxX], [y, dy, box.minY, box.maxY], [z, dz, box.minZ, box.maxZ],
  ]) {
    if (delta === 0) {
      if (origin < min || origin > max) return Infinity;
      continue;
    }
    const from = (min - origin) / delta, to = (max - origin) / delta;
    enter = Math.max(enter, Math.min(from, to));
    exit = Math.min(exit, Math.max(from, to));
    if (enter > exit) return Infinity;
  }
  return enter <= exit ? enter : Infinity;
}

/** DDA raycast voxel. Retorna bloco atingido + face normal. */
export interface RayHit {
  x: number; y: number; z: number;
  nx: number; ny: number; nz: number;
  dist: number;
  part?: AABB;
}

export function raycast(
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  maxDist: number,
  hit: (x: number, y: number, z: number) => boolean | readonly AABB[],
): RayHit | null {
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const stepX = dx > 0 ? 1 : -1, stepY = dy > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
  const tDeltaX = dx !== 0 ? Math.abs(1 / dx) : Infinity;
  const tDeltaY = dy !== 0 ? Math.abs(1 / dy) : Infinity;
  const tDeltaZ = dz !== 0 ? Math.abs(1 / dz) : Infinity;
  let tMaxX = dx !== 0 ? (stepX > 0 ? (x + 1 - ox) : (ox - x)) * tDeltaX : Infinity;
  let tMaxY = dy !== 0 ? (stepY > 0 ? (y + 1 - oy) : (oy - y)) * tDeltaY : Infinity;
  let tMaxZ = dz !== 0 ? (stepZ > 0 ? (z + 1 - oz) : (oz - z)) * tDeltaZ : Infinity;
  let nx = 0, ny = 0, nz = 0, dist = 0;
  for (let i = 0; i < 512; i++) {
    if (tMaxX < tMaxY && tMaxX < tMaxZ) {
      x += stepX; dist = tMaxX; tMaxX += tDeltaX; nx = -stepX; ny = 0; nz = 0;
    } else if (tMaxY < tMaxZ) {
      y += stepY; dist = tMaxY; tMaxY += tDeltaY; nx = 0; ny = -stepY; nz = 0;
    } else {
      z += stepZ; dist = tMaxZ; tMaxZ += tDeltaZ; nx = 0; ny = 0; nz = -stepZ;
    }
    if (dist > maxDist) return null;
    const volume = hit(x,y,z);
    if (volume === true) return { x, y, z, nx, ny, nz, dist };
    if (!volume) continue;
    // Um raio pode atravessar o espaço vazio acima de uma laje.
    let nearest: RayHit | null = null;
    for (const part of volume) {
      let near = -Infinity, far = Infinity, axis = 0;
      const clip = (start: number, step: number, low: number, high: number, index: number) => {
        if (step === 0) return start >= low && start < high;
        const a = (low - start) / step, b = (high - start) / step;
        const enter = Math.min(a,b);
        if (enter > near) { near = enter; axis = index; }
        far = Math.min(far, Math.max(a,b));
        return near < far;
      };
      if (!clip(ox-x, dx, part.minX, part.maxX, 0) || !clip(oy-y, dy, part.minY, part.maxY, 1) ||
          !clip(oz-z, dz, part.minZ, part.maxZ, 2) || near < 0 || near > maxDist ||
          (nearest && nearest.dist <= near)) continue;
      nearest = { x, y, z, dist: near, part, nx: axis === 0 ? -Math.sign(dx) : 0,
        ny: axis === 1 ? -Math.sign(dy) : 0, nz: axis === 2 ? -Math.sign(dz) : 0 };
    }
    if (nearest) return nearest;
  }
  return null;
}

// ---- ângulos / bússola -----------------------------------------------------

/** yaw (rad, 0 = -Z/Norte) -> azimute em graus 0..360 sentido horário. */
export function yawToAzimuth(yaw: number): number {
  let deg = (-yaw * 180 / Math.PI) % 360;
  if (deg < 0) deg += 360;
  return deg;
}

const CARDINALS = ['N', 'NO', 'O', 'SO', 'S', 'SE', 'L', 'NE'] as const;
export function azimuthToCardinal(deg: number): string {
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  // 0=N,45=NE? No nosso sistema 0=N e sentido horário: 90=L... ajustar:
  const order = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'] as const;
  void CARDINALS;
  return order[idx] ?? 'N';
}

export function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
export function clamp(v: number, a: number, b: number): number { return v < a ? a : v > b ? b : v; }
export function lerpAngle(a: number, b: number, t: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

// Relógio do Java: 0 amanhecer, 6000 meio-dia, 12000 pôr do sol, 18000 meia-noite.
// Horários e ângulo de https://minecraft.wiki/w/Daylight_cycle, com tempo limpo.
const wrapDay = (ticks: number) => ((ticks % DAY_LENGTH_TICKS) + DAY_LENGTH_TICKS) % DAY_LENGTH_TICKS;

/** Horas que `/time set` aceita pelo nome. */
export const NAMED_TIMES: Readonly<Record<string, number>> = { dia: 1000, 'meio-dia': 6000, noite: 13000, 'meia-noite': 18000 };

/** Ângulo do sol em radianos: 0 no Leste, π/2 a pino. Corre mais ao meio-dia e menos no horizonte. */
export function sunAngle(timeTicks: number): number {
  const sinceNoon = wrapDay(timeTicks - 6000) / DAY_LENGTH_TICKS;
  return Math.PI / 2 + (1 - Math.cos(Math.PI * sinceNoon) + 4 * sinceNoon) * Math.PI / 3;
}

/** Luz do céu de 0,12 (nível 4, noite) a 1 (nível 15, de 23961 a 12040). */
export function dayLightFactor(timeTicks: number): number {
  const t = wrapDay(timeTicks);
  const dark = Math.min((t - 12040) / (13670 - 12040), (23961 - t) / (23961 - 22331));
  return 1 - 0.88 * clamp(dark, 0, 1);
}

/** Dá para dormir, e os mortos-vivos não queimam. */
export function isNight(timeTicks: number): boolean {
  const t = wrapDay(timeTicks);
  return t >= 12542 && t < 23460;
}

/** Escuro o bastante para criaturas hostis surgirem a céu aberto. */
export function isDarkOutside(timeTicks: number): boolean {
  const t = wrapDay(timeTicks);
  return t >= 13188 && t <= 22812;
}
