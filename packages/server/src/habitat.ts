// habitat.ts — contrato F3a × F3b (ver docs/spawn.md e docs/balanceamento.md).
//
// Dono F3a (spawn.ts): tabela, seleção, posicionamento inicial, tetos, dificuldade e dimensão. Consome
// daqui os helpers puros `groundAt`, `roomy` e `swimmableVolume` (sem RNG).
// Dono F3b (entities.ts/server.ts): locomoção e IA de ambiente — `swim` (aquáticos, largura/altura
// inteiras), `hover` (todos os voadores novos e o legado Zekrom), `atHome`/`home` territorial,
// `pickHabitat` (somente spawn Clássico de Brasilha/Lambari) e validação de volume na soltura/evolução.
//
// Referência legada: Lambari (Kyogre) nada; Brasilha (Zekrom) paira no alto da montanha.

import { CHUNK_X, CHUNK_Y, CHUNK_Z, SEA_LEVEL, MOB, MOBS, isCollidable, isFluid, isNetherX, type WorldGetBlock } from '@marcocraft/shared';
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
/** Raio de passeio dos voadores não territoriais (sem `home`), em blocos. */
export const FLY_RANGE = 12;

const wet = (get: WorldGetBlock, x: number, y: number, z: number) => isFluid(get(Math.floor(x), Math.floor(y), Math.floor(z))) === 'water';
/** O corpo inteiro, do pé ao alto, cabe na água neste ponto (coluna central; use `swimmableVolume` para largura). */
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

/** Amostra os pontos cardeais/cantos e o centro do corpo (largura inteira) numa altura. */
function wetAcross(get: WorldGetBlock, x: number, z: number, y: number, width: number): boolean {
  const half = Math.max(0, width / 2 - 1e-6);
  return wet(get, x, y, z) && wet(get, x - half, y, z) && wet(get, x + half, y, z)
    && wet(get, x, y, z - half) && wet(get, x, y, z + half)
    && wet(get, x - half, y, z - half) && wet(get, x + half, y, z - half)
    && wet(get, x - half, y, z + half) && wet(get, x + half, y, z + half);
}

/** Corpo inteiro (largura × altura) dentro d'água, em amostragem leve para a locomoção por tick. */
export function wetBody(get: WorldGetBlock, x: number, y: number, z: number, width: number, height: number): boolean {
  if (!(width > 0) || !(height > 0)) return false;
  const low = y + .02, mid = y + height / 2, high = y + height - .02;
  return wetAcross(get, x, z, low, width) && wetAcross(get, x, z, mid, width) && wetAcross(get, x, z, high, width);
}

/** Altura do chão numa coluna carregada. */
export function groundAt(world: { get(cx: number, cz: number): { heights: Uint8Array } | null | undefined }, x: number, z: number): number | undefined {
  const bx = Math.floor(x), bz = Math.floor(z), chunk = world.get(Math.floor(bx / CHUNK_X), Math.floor(bz / CHUNK_Z));
  const lx = ((bx % CHUNK_X) + CHUNK_X) % CHUNK_X, lz = ((bz % CHUNK_Z) + CHUNK_Z) % CHUNK_Z;
  return chunk?.heights?.[lz * CHUNK_X + lx];
}

/** Primeira célula livre acima do chão/fluido da coluna, ou undefined se o chunk não está carregado. */
export function surfaceTop(world: { get(cx: number, cz: number): { heights: Uint8Array } | null | undefined }, get: WorldGetBlock, x: number, z: number): number | undefined {
  const ground = groundAt(world, x, z);
  if (ground === undefined) return undefined;
  let y = ground + 1;
  while (y < CHUNK_Y - 1 && isFluid(get(Math.floor(x), y, Math.floor(z))) !== null) y++;
  return y < CHUNK_Y ? y : undefined;
}

/**
 * O ponto serve para a territorial ir: perto de casa e, em terra/ar, sem descer a encosta.
 * Aquáticas (Lambari/Kyogre, Palkia etc.) têm território horizontal porque o chão do mar não
 * acompanha a coluna d'água.
 */
export function atHome(world: ChunkManager, e: Entity, x: number, z: number): boolean {
  const { home } = e;
  if (!home) return true;
  if (Math.hypot(x - home[0], z - home[2]) > HOME_RANGE) return false;
  if (e.def?.aquatic) return true;
  const ground = groundAt(world, x, z);
  return ground !== undefined && ground >= home[1] - HOME_DROP;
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

/**
 * Nada pelo volume da água respeitando largura e altura inteiras do corpo.
 * Falso quando está fora dela: aí valem a gravidade, o chão ou o voo (voadores aquáticos).
 * `follow` é o vínculo com o dono: o ponto dele, ou `null` quando ela deve apenas esperar — com o dono
 * presente ela não passeia. A caça (`chase`) sempre vem antes; na borda da água `forwardWet` a detém.
 */
export function swim(e: Entity, get: WorldGetBlock, t: number, chase: Goal | null, follow?: Goal | null): boolean {
  const b = e.body, { x, y, z, width, height } = e;
  if (!wet(get, x, y + Math.min(.3, height / 2), z)) return false;
  const speed = e.def!.speed * (e.aiState === 'flee' ? 1.8 : chase ? 1.5 : 1);
  const hunting = !!chase && wetBody(get, chase.x, chase.y, chase.z, width, height);
  let goal: Goal | null = hunting ? chase : follow !== undefined ? follow : (e.swimTo ?? null);
  if (follow === undefined && !hunting && (!goal || t >= (e.wanderAt ?? 0) || Math.hypot(goal.x - x, goal.y - y, goal.z - z) < .7)) {
    goal = null;
    for (let i = 0; i < 10 && !goal; i++) {
      const a = Math.random() * Math.PI * 2, far = 3 + Math.random() * 8;
      const g = { x: x + Math.cos(a) * far, y: y + (Math.random() - .5) * 5, z: z + Math.sin(a) * far };
      if (wetBody(get, g.x, g.y, g.z, width, height) &&
          wetBody(get, (x + g.x) / 2, (y + g.y) / 2, (z + g.z) / 2, width, height)) goal = g;
    }
    e.swimTo = goal ?? undefined;
    e.wanderAt = t + 60 + Math.floor(Math.random() * 100);
  }
  steer(e, goal, speed);
  // Não encalha: testa a frente com a largura inteira (centro e bordas) em três alturas.
  const half = width / 2;
  const ahead = half + .3;
  const forwardWet = (dx: number, dz: number): boolean => {
    const nx = x + dx * ahead, nz = z + dz * ahead;
    // Perpendicular à direção do movimento.
    const px = dz === 0 ? 0 : 1, pz = dx === 0 ? 0 : 1;
    for (const s of [-half, 0, half]) {
      for (const h of [.05, height / 2, Math.max(.05, height - .05)]) {
        if (!wet(get, nx + px * s, y + h, nz + pz * s)) return false;
      }
    }
    return true;
  };
  if (b.vx && !forwardWet(Math.sign(b.vx), 0)) { b.vx = 0; e.swimTo = undefined; }
  if (b.vz && !forwardWet(0, Math.sign(b.vz))) { b.vz = 0; e.swimTo = undefined; }
  // Teto/superfície e fundo: o corpo (largura toda) não sai da água.
  if (!wetAcross(get, x, z, y + height + .1, width)) {
    b.vy = Math.min(b.vy, wetAcross(get, x, z, y + height - .15, width) ? 0 : -.5);
  }
  if (!wetAcross(get, x, z, y + .05, width) && b.vy < 1) b.vy = 1;
  return true;
}

/**
 * Paira sobre o chão/água. Territoriais (com `home`: lendárias/míticas e Zekrom legado)
 * ficam perto de casa e caçam quem entra no território; os demais voadores passeiam
 * num raio de `FLY_RANGE` e perseguem o alvo dentro do alcance normal.
 * `follow` é o vínculo com o dono, como em `swim`: ponto dele um pouco acima dos pés, ou `null` para esperar.
 */
export function hover(e: Entity, world: ChunkManager, get: WorldGetBlock, t: number, chase: Goal | null, follow?: Goal | null): void {
  const territorial = !!e.home;
  const hunting = !!chase && (!territorial || atHome(world, e, chase.x, chase.z));
  let goal: Goal | null = hunting ? { ...chase!, y: chase!.y + .4 }
    : follow !== undefined ? (follow ? { ...follow, y: follow.y + .6 } : null)
    : (e.swimTo ?? null);
  if (follow === undefined && !hunting && (!goal || t >= (e.wanderAt ?? 0) || Math.hypot(goal.x - e.x, goal.z - e.z) < .8)) {
    goal = null;
    const anchorX = e.home ? e.home[0] : e.x, anchorZ = e.home ? e.home[2] : e.z;
    const range = e.home ? HOME_RANGE : FLY_RANGE;
    for (let i = 0; i < 10 && !goal; i++) {
      const a = Math.random() * Math.PI * 2, far = Math.random() * range;
      const x = anchorX + Math.cos(a) * far, z = anchorZ + Math.sin(a) * far;
      if (e.home && !atHome(world, e, x, z)) continue;
      const top = surfaceTop(world, get, x, z);
      if (top === undefined) continue;
      const y = top + .6 + Math.random() * 1.6;
      if (!roomy(get, x, y, z, e.def!)) continue;
      goal = { x, y, z };
    }
    e.swimTo = goal ?? undefined;
    e.wanderAt = t + 80 + Math.floor(Math.random() * 120);
  }
  steer(e, goal, e.def!.speed * (e.aiState === 'flee' ? 1.6 : 1));
  // Parede à frente: testa centro e bordas (largura inteira) em duas alturas; sobe se houver bloco.
  const half = e.width / 2;
  const ahead = half + .4;
  const wallAt = (dx: number, dz: number): boolean => {
    if (!dx && !dz) return false;
    const px = dz === 0 ? 0 : 1, pz = dx === 0 ? 0 : 1;
    for (const s of [-half, 0, half]) {
      for (const h of [.2, Math.max(.2, e.height / 2)]) {
        if (isCollidable(get(Math.floor(e.x + dx + px * s), Math.floor(e.y + h), Math.floor(e.z + dz + pz * s)))) return true;
      }
    }
    return false;
  };
  if (wallAt(Math.sign(e.body.vx) * ahead, 0) || wallAt(0, Math.sign(e.body.vz) * ahead)) e.body.vy = 2.5;
}

/** Quem acabou de nascer e onde, ou null. Uma tentativa para um jogador (spawn Clássico: Brasilha/Lambari). */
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
      const { width, height } = MOBS[MOB.LAMBARI], y = ground + 1 + rng() * (SEA_LEVEL - ground - height - 1);
      if (swimmableVolume(get, x, y, z, width, height)) return { kind: MOB.LAMBARI, x, y, z };
    }
  }
  return null;
}

/** Corpo inteiro (largura × altura) e folga livres de colisão e fluido; usado no chão e no ar. */
export function roomy(get: WorldGetBlock, x: number, y: number, z: number, { width, height }: { width: number; height: number }): boolean {
  if (!(width > 0) || !(height > 0)) return false;
  const half = width / 2;
  const levels = Math.max(1, Math.ceil(height / 0.5));
  for (let k = 0; k <= levels; k++) {
    const h = Math.min(height - 1e-6, (height * k) / levels);
    const by = Math.floor(y + Math.max(0, h));
    for (const dx of [-half, 0, half]) for (const dz of [-half, 0, half]) {
      const id = get(Math.floor(x + dx), by, Math.floor(z + dz));
      if (isCollidable(id) || isFluid(id)) return false;
    }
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
