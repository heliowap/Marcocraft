// Onde moram e como se movem Lambari e Brasilha (Kyogre e Zekrom no Tema Pokémon): dentro da água e no alto da montanha.

import { CHUNK_X, CHUNK_Z, SEA_LEVEL, MOB, MOBS, isCollidable, isFluid, isNetherX, type WorldGetBlock } from '@marcocraft/shared';
import type { ChunkManager } from './chunks.js';
import type { Entity } from './entities.js';

/** Chão a partir do qual um pico serve de morada: 2% do mundo. */
export const PEAK_Y = 100;
/** Quanto a lendária se afasta de casa na horizontal, e quanto o chão pode descer. */
export const HOME_RANGE = 14, HOME_DROP = 7;
/** Quantas podem estar em volta de um jogador, em 96 blocos. */
const MAX_FLIERS = 1, MAX_SWIMMERS = 6, NEAR = 96;
/** Nado e voo: parte da diferença de velocidade vencida por tick. */
const TURN = .12;

const wet = (get: WorldGetBlock, x: number, y: number, z: number) => isFluid(get(Math.floor(x), Math.floor(y), Math.floor(z))) === 'water';
/** O corpo inteiro, do pé ao alto, cabe na água neste ponto. */
export function swimmable(get: WorldGetBlock, x: number, y: number, z: number, height: number): boolean {
  for (let h = .05; h < height; h += .5) if (!wet(get, x, y + h, z)) return false;
  return wet(get, x, y + height, z);
}

/**
 * Volume de água necessário para soltar uma criatura aquática: largura inteira (bordas e centro),
 * comprimento e altura toda, não só a coluna central nem `min(altura, 0.9)`.
 */
export function swimmableVolume(get: WorldGetBlock, x: number, y: number, z: number, width: number, height: number): boolean {
  if (!(width > 0) || !(height > 0)) return false;
  const half = width / 2;
  const steps = Math.max(2, Math.ceil(width / 0.4));
  const levels = Math.max(2, Math.ceil(height / 0.4));
  for (let i = 0; i <= steps; i++) {
    const dx = -half + (width * i) / steps;
    for (let j = 0; j <= steps; j++) {
      const dz = -half + (width * j) / steps;
      for (let k = 0; k <= levels; k++) {
        const h = .01 + ((height - .01) * k) / levels;
        if (!wet(get, x + dx, y + h, z + dz)) return false;
      }
    }
  }
  return true;
}

/** Altura do chão numa coluna carregada. */
export function groundAt(world: { get(cx: number, cz: number): { heights: Uint8Array } | null | undefined }, x: number, z: number): number | undefined {
  const bx = Math.floor(x), bz = Math.floor(z), chunk = world.get(Math.floor(bx / CHUNK_X), Math.floor(bz / CHUNK_Z));
  const lx = ((bx % CHUNK_X) + CHUNK_X) % CHUNK_X, lz = ((bz % CHUNK_Z) + CHUNK_Z) % CHUNK_Z;
  return chunk?.heights?.[lz * CHUNK_X + lx];
}

/** O ponto serve para a lendária ir: perto de casa e sem descer a encosta. */
export function atHome(world: ChunkManager, e: Entity, x: number, z: number): boolean {
  const { home } = e;
  if (!home) return true;
  const ground = groundAt(world, x, z);
  return Math.hypot(x - home[0], z - home[2]) <= HOME_RANGE && ground !== undefined && ground >= home[1] - HOME_DROP;
}

type Goal = { x: number; y: number; z: number };
/** Leva a velocidade aos poucos até a direção pedida, em blocos/s; sem destino, para. */
function steer(e: Entity, goal: Goal | null, speed: number): void {
  const b = e.body;
  let wx = 0, wy = 0, wz = 0;
  if (goal) {
    const dx = goal.x - e.x, dy = goal.y - e.y, dz = goal.z - e.z, d = Math.hypot(dx, dy, dz) || 1;
    const pace = speed * Math.min(1, d);
    wx = dx / d * pace; wy = dy / d * pace; wz = dz / d * pace;
  }
  b.vx += (wx - b.vx) * TURN; b.vy += (wy - b.vy) * TURN; b.vz += (wz - b.vz) * TURN;
  if (Math.hypot(b.vx, b.vz) > .15) e.yaw = Math.atan2(b.vx, b.vz);
}

/** Nada pelo volume da água. Falso quando está fora dela: aí valem a gravidade e o chão. */
export function swim(e: Entity, get: WorldGetBlock, t: number, chase: Goal | null): boolean {
  const b = e.body, { x, y, z, height } = e;
  if (!wet(get, x, y + Math.min(.3, height / 2), z)) return false;
  const speed = e.def!.speed * (e.aiState === 'flee' ? 1.8 : chase ? 1.5 : 1);
  const hunting = !!chase && swimmable(get, chase.x, chase.y, chase.z, height);
  let goal: Goal | null = hunting ? chase : e.swimTo ?? null;
  if (!hunting && (!goal || t >= (e.wanderAt ?? 0) || Math.hypot(goal.x - x, goal.y - y, goal.z - z) < .7)) {
    goal = null;
    for (let i = 0; i < 10 && !goal; i++) {
      const a = Math.random() * Math.PI * 2, far = 3 + Math.random() * 8;
      const g = { x: x + Math.cos(a) * far, y: y + (Math.random() - .5) * 5, z: z + Math.sin(a) * far };
      if (swimmable(get, g.x, g.y, g.z, height) && swimmable(get, (x + g.x) / 2, (y + g.y) / 2, (z + g.z) / 2, height)) goal = g;
    }
    e.swimTo = goal ?? undefined;
    e.wanderAt = t + 60 + Math.floor(Math.random() * 100);
  }
  steer(e, goal, speed);
  // Não encalha: diante da margem ou da superfície, essa parte da velocidade some e outro destino é sorteado.
  const ahead = e.width / 2 + .3;
  if (b.vx && !wet(get, x + Math.sign(b.vx) * ahead, y + height / 2, z)) { b.vx = 0; e.swimTo = undefined; }
  if (b.vz && !wet(get, x, y + height / 2, z + Math.sign(b.vz) * ahead)) { b.vz = 0; e.swimTo = undefined; }
  if (!wet(get, x, y + height + .1, z)) b.vy = Math.min(b.vy, wet(get, x, y + height - .15, z) ? 0 : -.5);
  return true;
}

/** Paira perto do chão do pico, baixo o bastante para ser alcançada. */
export function hover(e: Entity, world: ChunkManager, get: WorldGetBlock, t: number, chase: Goal | null): void {
  const hunting = !!chase && atHome(world, e, chase.x, chase.z);
  let goal: Goal | null = hunting ? { ...chase!, y: chase!.y + .4 } : e.swimTo ?? null;
  if (!hunting && (!goal || t >= (e.wanderAt ?? 0) || Math.hypot(goal.x - e.x, goal.z - e.z) < .8)) {
    goal = null;
    const [hx, , hz] = e.home ?? [e.x, e.y, e.z];
    for (let i = 0; i < 10 && !goal; i++) {
      const a = Math.random() * Math.PI * 2, far = Math.random() * HOME_RANGE;
      const x = hx + Math.cos(a) * far, z = hz + Math.sin(a) * far, ground = groundAt(world, x, z);
      if (ground !== undefined && atHome(world, e, x, z)) goal = { x, y: ground + 1.6 + Math.random() * 1.6, z };
    }
    e.swimTo = goal ?? undefined;
    e.wanderAt = t + 80 + Math.floor(Math.random() * 120);
  }
  steer(e, goal, e.def!.speed * (e.aiState === 'flee' ? 1.6 : 1));
  const ahead = e.width / 2 + .4;
  const wall = [[Math.sign(e.body.vx) * ahead, 0], [0, Math.sign(e.body.vz) * ahead]].some(([dx, dz]) =>
    (dx || dz) && isCollidable(get(Math.floor(e.x + dx), Math.floor(e.y + .2), Math.floor(e.z + dz))));
  if (wall) e.body.vy = 2.5;
}

/** Quem acabou de nascer e onde, ou null. Uma tentativa para um jogador. */
export function pickHabitat(world: ChunkManager, get: WorldGetBlock, entities: Iterable<Entity>, p: { x: number; z: number }, rng: () => number = Math.random): { kind: number; x: number; y: number; z: number } | null {
  let fliers = 0, swimmers = 0;
  for (const e of entities) {
    if (e.dead || e.kept || e.tameOwner || Math.hypot(e.x - p.x, e.z - p.z) > NEAR) continue;
    if (e.kind === MOB.BRASILHA) fliers++; else if (e.kind === MOB.LAMBARI) swimmers++;
  }
  for (let i = 0; i < 12; i++) {
    const a = rng() * Math.PI * 2, r = 20 + rng() * 56;
    const wx = Math.floor(p.x + Math.cos(a) * r), wz = Math.floor(p.z + Math.sin(a) * r);
    if (isNetherX(wx)) continue;
    const ground = groundAt(world, wx, wz);
    if (ground === undefined) continue;
    const x = wx + .5, z = wz + .5;
    if (ground >= PEAK_Y && fliers < MAX_FLIERS) {
      if (isCollidable(get(wx, ground, wz)) && roomy(get, x, ground + 1, z, MOBS[MOB.BRASILHA])) return { kind: MOB.BRASILHA, x, y: ground + 1, z };
    } else if (ground < SEA_LEVEL - 2 && swimmers < MAX_SWIMMERS) {
      const { height } = MOBS[MOB.LAMBARI], y = ground + 1 + rng() * (SEA_LEVEL - ground - height - 1);
      if (swimmable(get, x, y, z, height)) return { kind: MOB.LAMBARI, x, y, z };
    }
  }
  return null;
}

/** Corpo inteiro e folga livre de colisão e fluido; usado no chão e no ar. */
export function roomy(get: WorldGetBlock, x: number, y: number, z: number, { width, height }: { width: number; height: number }): boolean {
  for (const dx of [-width / 2, width / 2]) for (const dz of [-width / 2, width / 2]) for (let h = 0; h < height; h++) {
    const id = get(Math.floor(x + dx), Math.floor(y + h), Math.floor(z + dz));
    if (isCollidable(id) || isFluid(id)) return false;
  }
  return true;
}

/** Coluna mais próxima cuja altura de terreno serve, procurada sem gerar chunks. `y` já fica acima do chão e da água. */
export function nearestColumn(world: ChunkManager, p: { x: number; z: number }, fits: (height: number) => boolean): { x: number; y: number; z: number } | undefined {
  const STEP = 12, cx = isNetherX(p.x) ? 0 : Math.floor(p.x), cz = isNetherX(p.x) ? 0 : Math.floor(p.z);
  for (let ring = 0; ring <= 200; ring++) for (let i = -ring; i <= ring; i++) {
    for (const [dx, dz] of [[i, -ring], [i, ring], [-ring, i], [ring, i]]) {
      const x = cx + dx * STEP, z = cz + dz * STEP, h = world.gen.height(x, z);
      if (fits(h)) return { x: x + .5, y: Math.max(Math.floor(h), SEA_LEVEL) + 1, z: z + .5 };
    }
  }
  return undefined;
}
