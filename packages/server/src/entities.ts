// Entidades do servidor: mobs com IA (máquina de estados + A*),
// itens dropados, orbes de XP, flechas. Toda IA roda aqui.

import {
  MOB, MOBS, MobDef, PhysicsBody, stepBody, WorldGetBlock,
  isCollidable, blockDef, isFluid,
  B, mkStack, itemDef, Stack, hasGround, hash2,
  isItemEligible, isMobEligible, type WorldTheme, isNewKind,
  MOB_SPAWN_MIN_LIGHT, MOB_DESPAWN_DIST, isNetherX, raycast, playerAABB,
  CHUNK_X, CHUNK_Z, rayAABB, entityAABB, playerEye, receiveHit, knockback, SPRINT_KNOCKBACK, AIR_FRICTION, type HitWindow,
  isDarkOutside, isNight, feetInFluid, maxStack, stepDrop, stepFree,
  nextForm, MATURITY_TICKS, EVOLVE_RETRY_TICKS,
} from '@marcocraft/shared';
import { findPath } from './ai.js';
import { gaze } from './gaze.js';
import { atHome, groundAt, hover, pickHabitat, roomy, swim } from './habitat.js';
import {
  POKEMON_SPAWN_TABLE, SPAWN_ATTEMPT_INTERVAL, collectWildCounts, isWildMob,
  planPokemonSpawn, recordWildCount, spawnCaps, type SpawnDifficulty,
} from './spawn.js';
import type { ChunkManager } from './chunks.js';
import type { GameServer } from './server.js';
import { GM, type ServerPlayer } from './player.js';

export type AIState = 'idle' | 'wander' | 'flee' | 'chase' | 'attack' | 'followFood' | 'breed' | 'follow' | 'sit' | 'exploding' | 'dead';

export interface Entity {
  id: number;
  kind: number;
  x: number; y: number; z: number;
  yaw: number; pitch: number; headYaw: number;
  vx: number; vy: number; vz: number;
  health: number;
  width: number; height: number;
  flags: number;
  anim: number;
  dead: boolean;
  removeAt?: number;            // tick absoluto do servidor
  // física
  body: PhysicsBody;
  // mob
  def?: MobDef;
  riderId?: number;
  aiState?: AIState;
  path?: Array<[number, number, number]>;
  pathIdx?: number;
  repathAt?: number;
  targetId?: number;
  /** Jogador que recolheu o item ou a esfera. */
  collectedBy?: number;
  /** Tick em que a neutra esquece `targetId`, e o próximo em que ela chama o grupo. */
  angryUntil?: number;
  alarmAt?: number;
  /** Tick em que termina a fuga (`aiState` 'flee'). */
  fleeUntil?: number;
  tameOwner?: string;
  isBaby?: boolean;
  ageTicks?: number;
  sheared?: boolean;
  regrowAt?: number;
  fuseTicks?: number;
  hitWindow?: HitWindow;
  /** Recuo em curso, em blocos/s. Manda no movimento horizontal até o corpo pousar. */
  push?: { vx: number; vz: number };
  attackCd?: number;
  shootCd?: number;
  breedCd?: number;
  // item drop
  itemId?: number;
  itemCount?: number;
  itemDurability?: number;
  pickupDelay?: number;
  // orb
  xpValue?: number;
  // arrow
  ownerId?: number;
  arrowDamage?: number;
  playerShot?: boolean;
  // seed de wander
  wanderX?: number; wanderZ?: number; wanderAt?: number;
  /** Destino de quem nada ou paira. */
  swimTo?: { x: number; y: number; z: number };
  /** Lendária: onde nasceu ou foi solta. */
  home?: [number, number, number];
  /** Solta por um jogador: não some quando todos se afastam. */
  kept?: boolean;
  /** Jogador que a soltou da Esfera: ela o segue por padrão enquanto ele estiver no Mundo e na mesma Dimensão. */
  owner?: string;
  /** Seguir o dono desligado pelo gesto de agachar + interagir; o vínculo (`owner`) permanece. */
  followOff?: boolean;
  /** Ticks de simulação ativa acumulados para a próxima forma; negativo é o prazo inicial distribuído. */
  growthTicks?: number;
  /** Próximo tick em que vale tentar de novo a evolução em campo adiada por falta de espaço. */
  evolveRetryAt?: number;
  /** Próximo tick em que a criatura pode ser desafiada de novo. */
  battleReadyAt?: number;
  /** Jogador que reservou esta criatura num duelo. */
  duelPlayerId?: number;
  /** Intenção horizontal da IA, separada da velocidade atual para a inércia do passo. */
  intentX?: number;
  intentZ?: number;
}

/** Direção horizontal de um golpe, sem precisar ser unitária. `sprint` soma o recuo de quem corre. */
export interface HitDirection { dx: number; dz: number; sprint?: boolean }

/** Velocidade após o golpe. Dentro da janela de proteção só o recuo de corrida empurra. */
export function recoil(body: PhysicsBody, { dx, dz, sprint }: HitDirection, fresh: boolean) {
  let { vx, vy, vz } = body;
  if (fresh) ({ vx, vy, vz } = knockback(body, dx, dz));
  if (sprint) ({ vx, vy, vz } = knockback({ vx, vy, vz, onGround: body.onGround }, dx, dz, SPRINT_KNOCKBACK));
  return { vx, vy, vz };
}

/** Territorial = lendária ou mítica (flags separadas de F1); mora em `home` e não persegue fora dela. */
export function isTerritorialDef(def?: MobDef): boolean {
  return !!def && (def.legendary === true || def.mythical === true);
}

let nextEntityId = 1;
export function allocEntityId(): number { return nextEntityId++; }

export function makeEntity(kind: number, x: number, y: number, z: number): Entity {
  const def = MOBS[kind];
  const w = def?.width ?? 0.6, h = def?.height ?? 1.8;
  const e: Entity = {
    id: allocEntityId(), kind,
    x, y, z, yaw: 0, pitch: 0, headYaw: 0,
    vx: 0, vy: 0, vz: 0,
    health: def?.health ?? 10,
    width: w, height: h, flags: 0, anim: 0, dead: false,
    body: { x, y, z, vx: 0, vy: 0, vz: 0, width: w, height: h, onGround: false, flying: false, inWater: false, onLadder: false, noClip: false, wasInWater: false },
    def, aiState: 'idle',
    home: isTerritorialDef(def) ? [x, y, z] : undefined,
    growthTicks: 0,
  };
  return e;
}

export function makeItemDrop(x: number, y: number, z: number, s: Stack): Entity {
  const e = makeEntity(MOB.ITEM_DROP, x, y, z);
  e.itemId = s.id; e.itemCount = s.count;
  e.itemDurability = s.durability;
  e.width = 0.3; e.height = 0.3;
  e.body.width = 0.3; e.body.height = 0.3;
  e.pickupDelay = 10; // minecraft.wiki/w/Item_(entity)#Behavior; item jogado pelo jogador usa 40
  return e;
}

export function makeXpOrb(x: number, y: number, z: number, value: number): Entity {
  const e = makeEntity(MOB.XP_ORB, x, y, z);
  e.xpValue = value;
  e.width = 0.3; e.height = 0.3;
  e.body.width = 0.3; e.body.height = 0.3;
  return e;
}

export function makeArrow(ownerId: number, x: number, y: number, z: number, dx: number, dy: number, dz: number, dmg: number,
  options?: { speed: number; playerShot: boolean }): Entity {
  const e = makeEntity(MOB.ARROW, x, y, z);
  e.ownerId = ownerId; e.arrowDamage = dmg;
  e.playerShot = options?.playerShot;
  e.width = 0.2; e.height = 0.2;
  e.body.width = 0.2; e.body.height = 0.2;
  const sp = options?.speed ?? 18;
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
  e.vx = dx / len * sp; e.vy = dy / len * sp; e.vz = dz / len * sp;
  e.body.vx = e.vx; e.body.vy = e.vy; e.body.vz = e.vz;
  e.yaw = Math.atan2(-e.vx, -e.vz);
  return e;
}

/** O que vai para o banco, ou undefined para o que não se grava (disparos e o que já morreu). */
export function entityRecord(e: Entity, tick: number): object | undefined {
  if (e.dead) return undefined;
  const { kind, x, y, z, yaw } = e;
  if (kind === MOB.ITEM_DROP) return { kind, x, y, z, itemId: e.itemId, itemCount: e.itemCount, itemDurability: e.itemDurability, pickupDelay: e.pickupDelay, left: timeLeft(e, tick) };
  if (kind === MOB.XP_ORB) return { kind, x, y, z, xpValue: e.xpValue, left: timeLeft(e, tick) };
  return e.def && {
    kind, x, y, z, yaw, health: e.health, tameOwner: e.tameOwner, sheared: e.sheared, isBaby: e.isBaby,
    home: e.home, kept: e.kept, growthTicks: e.growthTicks, owner: e.owner, followOff: e.followOff,
  };
}

const timeLeft = (e: Entity, tick: number) => (e.removeAt ?? tick + DROP_LIFETIME) - tick;

/** Refaz a entidade de `entityRecord`, ou undefined se o registro não servir mais ou não pertencer ao tema. */
export function restoreEntity(d: Partial<Entity> & { left?: number }, tick: number, theme: WorldTheme = 'pokemon'): Entity | undefined {
  const { kind = 0, x = NaN, y = NaN, z = NaN } = d;
  if (![x, y, z].every(Number.isFinite)) return undefined;
  if (kind === MOB.ITEM_DROP || kind === MOB.XP_ORB) {
    const item = kind === MOB.ITEM_DROP;
    if (item ? !itemDef(d.itemId ?? 0) || !isItemEligible(d.itemId ?? 0, theme) || !(d.itemCount! > 0) : !(d.xpValue! > 0)) return undefined;
    const e = item ? makeItemDrop(x, y, z, { id: d.itemId!, count: d.itemCount!, durability: d.itemDurability }) : makeXpOrb(x, y, z, d.xpValue!);
    if (item) e.pickupDelay = d.pickupDelay ?? 0;
    e.removeAt = tick + (d.left ?? DROP_LIFETIME);
    return e;
  }
  // v3: kind desconhecido (sem MobDef) ou só de mundo Pokémon é descartado sem quebrar o save.
  if (!isMobEligible(kind, theme) || !MOBS[kind]) return undefined;
  const e = makeEntity(kind, x, y, z);
  if (!e.def) return undefined;
  e.yaw = e.headYaw = d.yaw ?? 0; e.health = d.health ?? e.health;
  e.tameOwner = d.tameOwner; e.sheared = d.sheared; e.isBaby = d.isBaby;
  e.home = d.home ?? e.home; e.kept = d.kept;
  e.owner = d.owner; e.followOff = d.followOff;
  // Valor explícito (inclusive zero e evolução pendente) é preservado. Save antigo sem progresso
  // distribui o primeiro prazo dos selvagens elegíveis como no nascimento natural.
  if (Number.isFinite(d.growthTicks)) e.growthTicks = d.growthTicks;
  else if (!e.kept && !e.tameOwner && !e.isBaby && nextForm(kind) !== undefined) {
    e.growthTicks = -Math.floor(Math.random() * MATURITY_TICKS);
  } else e.growthTicks = 0;
  return e;
}

// ---- tick da entidade ------------------------------------------------------

/** Itens e esferas de XP somem após 5 minutos. */
const DROP_LIFETIME = 6000;
/** Valores de esfera, do maior para o menor (minecraft.wiki/w/Experience#Experience_orbs). */
const ORB_SIZES = [2477, 1237, 617, 307, 149, 73, 37, 17, 7, 3, 1];

/** Distância em que uma criatura olha para um jogador, em blocos, e altura do olho dela, em parte da altura. Sem fonte. */
const LOOK_RANGE = 8, MOB_EYE = 0.85;

/**
 * Seguir o dono: dentro de `OWNER_NEAR` ela para e espera perto dele; além de `OWNER_TELEPORT` na
 * horizontal ela aparece ao lado, como os animais domesticados da Referência (sem fonte aqui).
 * Aquáticas puras não teleportam: fora da água morreriam ou se debateriam no seco.
 */
const OWNER_NEAR = 3.5, OWNER_TELEPORT = 30;

type Goal = { x: number; y: number; z: number };

/**
 * Passiva ferida: corre em direções aleatórias (minecraft.wiki/w/Mob#Behavior), 25% mais rápida e por alguns segundos
 * (minecraft.wiki/w/Cow#Behavior, que marca a velocidade como não verificada). Duração exata e trechos sem fonte.
 */
const FLEE_SPEED = 1.25, FLEE_TICKS = 100, FLEE_LEG = 5, FLEE_LEG_TICKS = 40;

/**
 * Raiva das neutras (minecraft.wiki/w/Zombified_Piglin#Hostility): seguem até 35 blocos, perdoam de 20 a 40 s depois de
 * perder o alvo e repetem o chamado a cada 4 a 6 s. A wiki não dá prazo para lobos e ursos; aqui é o mesmo.
 */
const FOLLOW_RANGE = 35;
const forgiveness = () => 400 + Math.floor(Math.random() * 400);
const alarmDelay = () => 80 + Math.floor(Math.random() * 41);
/** Ticks entre duas consultas da linha de visão, sem fonte. */
const SIGHT_CHECK = 10;

/** Caixa do jogador com 1 bloco a mais dos lados e 0,5 acima e abaixo; as bordas verticais não contam. */
function withinPickup(p: ServerPlayer, e: Entity): boolean {
  const reach = 1 + (p.body.width + e.width) / 2;
  return Math.abs(e.x - p.x) <= reach && Math.abs(e.z - p.z) <= reach
    && e.y < p.y + p.body.height + 0.5 && e.y + e.height > p.y - 0.5;
}

export class EntityManager {
  entities = new Map<number, Entity>();
  constructor(private world: ChunkManager, private server: GameServer) {}

  getBlock: WorldGetBlock = (x, y, z) => this.world.getBlock(x, y, z);
  collide: (x: number, y: number, z: number) => boolean = (x, y, z) => isCollidable(this.world.getBlock(x, y, z));

  add(e: Entity): void {
    const theme: WorldTheme = this.server.worldTheme ?? 'classic';
    if (!isMobEligible(e.kind, theme)) return;
    if (e.kind === MOB.ITEM_DROP && e.itemId !== undefined && !isItemEligible(e.itemId, theme)) return;
    if (e.kind === MOB.ITEM_DROP || e.kind === MOB.XP_ORB) e.removeAt ??= this.server.tick + DROP_LIFETIME;
    this.entities.set(e.id, e);
  }

  dropXp(x: number, y: number, z: number, points: number): void {
    for (const size of ORB_SIZES) {
      for (; points >= size; points -= size) this.add(makeXpOrb(x, y, z, size));
    }
  }

  byId(id: number): Entity | undefined { return this.entities.get(id); }

  entityNear(x: number, y: number, z: number, maxD: number, excludeId = -1, kindFilter?: number): Entity | null {
    let best: Entity | null = null, bd = maxD;
    for (const e of this.entities.values()) {
      if (e.id === excludeId || e.dead) continue;
      if (kindFilter !== undefined && e.kind !== kindFilter) continue;
      const d = Math.hypot(e.x - x, e.y - y, e.z - z);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  tick(t: number): void {
    for (const e of this.entities.values()) {
      if (e.dead) {
        if (e.removeAt !== undefined && t >= e.removeAt) this.entities.delete(e.id);
        continue;
      }
      // Longe de todos a entidade espera, e o terreno dela pode ser descarregado. Perto de alguém, ele volta
      // antes dela: sem o chunk o chão é lido como ar e tudo cairia no vazio. O relógio de sumir também para
      // (minecraft.wiki/w/Item_(entity)#Despawning).
      if (e.kind !== MOB.ARROW) {
        const cx = Math.floor(e.x / CHUNK_X), cz = Math.floor(e.z / CHUNK_Z);
        const near = this.server.hasPlayerWithin(e.x, e.z, MOB_DESPAWN_DIST);
        if (near && !this.world.has(cx, cz)) this.world.request(cx, cz);
        if (!near || !this.world.has(cx, cz)) {
          if (e.removeAt !== undefined) e.removeAt++;
          continue;
        }
      }
      if (e.removeAt !== undefined && t >= e.removeAt) { this.entities.delete(e.id); continue; }
      if (e.kind === MOB.ARROW) { this.tickArrow(e); continue; }
      // Reservada para um duelo: IA, física e crescimento ficam pausados até liberar.
      if (e.duelPlayerId !== undefined) continue;
      if (e.riderId !== undefined) {
        if (this.server.playerMap.get(e.riderId)?.mountId === e.id) {
          continue;
        }
        e.riderId = undefined;
      }
      if (e.def) this.grow(e, t);
      if (e.kind === MOB.ITEM_DROP) this.tickItemDrop(e, t);
      else if (e.kind === MOB.XP_ORB) this.tickXpOrb(e, t);
      else if (e.def) this.tickMob(e, t);
      if (e.dead) continue;
      // aplica física base
      this.applyPhysics(e, 0.05);
    }
  }

  /** Maturação autônoma por tempo de simulação ativa; suspendida em bebê, domesticada, montada, morta ou em duelo. */
  private grow(e: Entity, t: number): void {
    if (nextForm(e.kind) === undefined || e.isBaby || e.tameOwner || e.riderId !== undefined || e.dead) return;
    if ((e.growthTicks ?? 0) < MATURITY_TICKS) {
      e.growthTicks = (e.growthTicks ?? 0) + 1;
      if (e.growthTicks < MATURITY_TICKS) return;
    }
    if (e.evolveRetryAt !== undefined && t < e.evolveRetryAt) return;
    if (!this.server.evolveEntity(e)) e.evolveRetryAt = t + EVOLVE_RETRY_TICKS;
  }

  private applyPhysics(e: Entity, dt: number): void {
    const b = e.body;
    if (b.flying) stepFree(this.getBlock, b, dt);
    else if (e.def) stepBody(this.getBlock, b, dt, e.intentX ?? 0, e.intentZ ?? 0);
    else stepDrop(this.getBlock, b);
    e.x = b.x; e.y = b.y; e.z = b.z;
    if (e.y < -20) e.dead = true;
  }

  /** Quem encosta a caixa de recolher no item leva o que couber. O item não é atraído (minecraft.wiki/w/Item_(entity)#Behavior). */
  private tickItemDrop(e: Entity, t: number): void {
    if (feetInFluid(this.getBlock, e.body) === 'lava') { this.collect(e, undefined, t); return; }
    if (e.pickupDelay) e.pickupDelay--;
    if (!e.pickupDelay) for (const p of this.server.playerMap.values()) {
      if (p.dead || p.gamemode === GM.ESPECTADOR || !withinPickup(p, e)) continue;
      const rest = this.server.givePlayerItem(p.id, { id: e.itemId!, count: e.itemCount!, durability: e.itemDurability });
      if (rest.count === e.itemCount) { e.pickupDelay = 10; continue; } // mochila cheia: tenta de novo em meio segundo
      this.server.sendSoundAt(e.x, e.y, e.z, 'pickup', 0.5);
      if (rest.count <= 0) { this.collect(e, p.id, t); return; }
      e.itemCount = rest.count;
      this.server.resendEntity(e);
    }
    const moved = Math.abs(e.body.vx) + Math.abs(e.body.vy) + Math.abs(e.body.vz) > 1;
    if ((t + e.id) % (moved ? 2 : 40) === 0) this.mergeDrop(e, t);
  }

  /** Some no próximo tick; até lá, o aviso de remoção diz quem recolheu. */
  private collect(e: Entity, playerId: number | undefined, t: number): void {
    e.dead = true;
    e.collectedBy = playerId;
    e.removeAt = t + 1;
  }

  /** Junta itens iguais e próximos na pilha maior (minecraft.wiki/w/Item_(entity)#Merging). */
  private mergeDrop(e: Entity, t: number): void {
    const max = maxStack(e.itemId!);
    if (e.itemCount! >= max) return;
    for (const o of this.entities.values()) {
      if (o === e || o.dead || o.kind !== MOB.ITEM_DROP || o.itemId !== e.itemId || o.itemDurability !== e.itemDurability) continue;
      if (Math.abs(o.x - e.x) > 0.5 + e.width || Math.abs(o.z - e.z) > 0.5 + e.width || Math.abs(o.y - e.y) > 0.25) continue;
      if (o.itemCount! + e.itemCount! > max) continue;
      const [keep, gone] = o.itemCount! > e.itemCount! ? [o, e] : [e, o];
      keep.itemCount! += gone.itemCount!;
      keep.pickupDelay = Math.max(keep.pickupDelay ?? 0, gone.pickupDelay ?? 0);
      keep.removeAt = Math.max(keep.removeAt ?? 0, gone.removeAt ?? 0);
      this.collect(gone, undefined, t);
      this.server.resendEntity(keep);
      if (gone === e) return;
    }
  }

  private tickXpOrb(e: Entity, t: number): void {
    const p = this.server.nearestPlayer(e.x, e.y, e.z, 2.5, true);
    if (p) {
      const dx = p.x - e.x, dy = p.y + 1 - e.y, dz = p.z - e.z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < 0.8) {
        this.server.addXp(p.id, e.xpValue ?? 1);
        this.collect(e, p.id, t);
        return;
      }
      const pull = 10;
      e.body.vx = dx / d * pull; e.body.vy = dy / d * pull; e.body.vz = dz / d * pull;
    }
  }

  private tickArrow(e: Entity): void {
    const b = e.body;
    b.vy -= (e.playerShot ? 4 : 9) * 0.05;
    const dx = b.vx * 0.05, dy = b.vy * 0.05, dz = b.vz * 0.05;
    const length = Math.hypot(dx, dy, dz);
    const cx = Math.floor((e.x + dx) / CHUNK_X), cz = Math.floor((e.z + dz) / CHUNK_Z);
    if (!this.world.get(cx, cz)) this.world.getSync(cx, cz);
    const wall = raycast(e.x, e.y, e.z, dx / length, dy / length, dz / length, length, this.collide);
    let nearest = this.collide(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)) ? 0
      : wall ? wall.dist / length : Infinity;
    let hit: number | undefined;
    if (nearest > 0) {
      for (const mob of this.entities.values()) {
        if (!mob.def || mob.dead || mob.id === e.ownerId || mob.riderId === e.ownerId) continue;
        const distance = rayAABB(e.x, e.y, e.z, dx, dy, dz, entityAABB(mob, 0.1), 1);
        if (distance < nearest) { nearest = distance; hit = mob.id; }
      }
      if (!e.playerShot || this.server.cfg.pvp) {
        for (const p of this.server.playerMap.values()) {
          if (p.id === e.ownerId || p.dead || p.gamemode !== 0) continue;
          const distance = rayAABB(e.x, e.y, e.z, dx, dy, dz, playerAABB(p.x, p.y, p.z, p.body.height), 1);
          if (distance < nearest) { nearest = distance; hit = p.id; }
        }
      }
    }
    const step = Math.min(1, nearest);
    e.x = b.x += dx * step; e.y = b.y += dy * step; e.z = b.z += dz * step;
    e.vy = b.vy;
    if (hit !== undefined) this.server.damageEntity(hit, e.arrowDamage ?? 3, e.ownerId ?? -1,
      e.playerShot ? 'centelha' : 'flechada');
    if (nearest <= 1) this.server.sendSoundAt(e.x, e.y, e.z, 'arrow_hit', .6);
    if (nearest <= 1 || e.y < -20) { e.dead = true; e.removeAt = 0; }
  }

  // ---- IA dos mobs --------------------------------------------------------

  /**
   * Vínculo com o dono no instante: o ponto dele se estiver longe o bastante para seguir; `null` quando
   * a criatura espera (perto dele, ou ele fora do Mundo/em outra Dimensão/espectador); `undefined` quando
   * não há vínculo ativo (sem `owner`, seguir desligado, territorial, provocada, fugindo, montada ou em duelo).
   * Com o resultado em mãos: `undefined` volta a IA de sempre; `null` ou ponto suprime o passeio.
   */
  private followBond(e: Entity): Goal | null | undefined {
    if (!e.owner || e.followOff || !e.def || isTerritorialDef(e.def) || e.home || e.tameOwner) return undefined;
    if (e.targetId !== undefined || e.aiState === 'flee' || e.aiState === 'exploding') return undefined;
    if (e.riderId !== undefined) return undefined; // em duelo o loop nem chama tickMob
    const owner = this.server.playerByName(e.owner);
    if (!owner || owner.dead || owner.gamemode === GM.ESPECTADOR) return null;
    if (isNetherX(Math.floor(owner.x)) !== isNetherX(Math.floor(e.x))) return null;
    const dx = owner.x - e.x, dz = owner.z - e.z;
    return Math.hypot(dx, dz) > OWNER_NEAR ? { x: owner.x, y: owner.y, z: owner.z } : null;
  }

  private tickMob(e: Entity, t: number): void {
    const def = e.def!;
    if (e.attackCd !== undefined && e.attackCd > 0) e.attackCd--;
    if (e.shootCd !== undefined && e.shootCd > 0) e.shootCd--;
    if (e.breedCd !== undefined && e.breedCd > 0) e.breedCd--;
    if (e.ageTicks !== undefined) {
      e.ageTicks++;
      if (e.isBaby && e.ageTicks > 20 * 60 * 10) e.isBaby = false;
    }
    if (e.sheared && e.regrowAt !== undefined && t >= e.regrowAt) e.sheared = false;

    // sol queima hostis diurnos
    if (def.burnsInSun && this.server.isDay()) {
      const l = this.world.lightAt(Math.floor(e.x), Math.floor(e.y + e.height), Math.floor(e.z));
      if (l.sky >= 12) {
        this.server.damageEntity(e.id, 1, -1, 'sol');
        this.server.sendParticles(e.x, e.y + e.height / 2, e.z, 'smoke', 3);
      }
    }

    const target = this.pickTarget(e, t);
    const bond = this.followBond(e);
    const b = e.body;
    let wishX = 0, wishZ = 0, moving = false;

    switch (e.aiState) {
      case 'idle': case 'wander': {
        if (target) { e.aiState = 'chase'; break; }
        // Vínculo ativo: longe ela segue (ou aparece ao lado dele), perto ou à espera ela fica parada.
        if (bond !== undefined) {
          if (bond && Math.hypot(bond.x - e.x, bond.z - e.z) > OWNER_TELEPORT &&
              !(def.aquatic && !def.flying)) {
            // Chega materializando ao lado dele — mas nunca dentro de bloco, no ar
            // profundo ou em fluido: procura uma vaga livre no anel próximo do dono.
            // Sem vaga (dono voando alto, sobre lava/oceanos), ela não teleporta
            // neste tick e continua tentando — melhor que morrer materializada.
            let spot: { x: number; y: number; z: number } | undefined;
            for (const [ox, oz] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [0, 2], [-2, 0], [0, -2]] as const) {
              const tx = bond.x + ox, tz = bond.z + oz;
              for (let oy = 0; oy >= -3; oy--) {
                const ty = bond.y + oy;
                if (!roomy(this.getBlock, tx, ty, tz, { width: def.width, height: def.height })) continue;
                // Chão embaixo ou voo/nado: quem não paira nem nada precisa de apoio.
                const below = this.getBlock(Math.floor(tx), Math.floor(ty) - 1, Math.floor(tz));
                const supported = below !== 0 || def.flying || def.aquatic;
                if (supported) { spot = { x: tx, y: ty, z: tz }; break; }
              }
              if (spot) break;
            }
            if (spot) {
              e.x = spot.x; e.y = spot.y; e.z = spot.z;
              b.x = e.x; b.y = e.y; b.z = e.z; b.vx = b.vy = b.vz = 0;
            }
          } else if (bond) {
            const dx = bond.x - e.x, dz = bond.z - e.z;
            const d = Math.hypot(dx, dz) || 1;
            wishX = dx / d * def.speed; wishZ = dz / d * def.speed; moving = true;
            e.yaw = Math.atan2(dx, dz);
            this.jumpIfNeeded(e, dx / d, dz / d);
          }
          break;
        }
        if (e.wanderAt === undefined || t >= e.wanderAt) {
          // escolhe novo destino
          const r = hash2(e.id * 31 + t, 0, 0);
          if (r < 0.6) {
            const a = hash2(e.id * 131 + t, 7, 13) * Math.PI * 2;
            const dist = 3 + hash2(e.id * 137 + t, 3, 17) * 6;
            e.wanderX = e.x + Math.cos(a) * dist;
            e.wanderZ = e.z + Math.sin(a) * dist;
            if (!atHome(this.world, e, e.wanderX, e.wanderZ)) { e.wanderX = e.home![0]; e.wanderZ = e.home![2]; }
            e.aiState = 'wander';
          } else e.aiState = 'idle';
          e.wanderAt = t + 40 + Math.floor(hash2(e.id * 17 + t, 1, 2) * 100);
        }
        if (e.aiState === 'wander' && e.wanderX !== undefined && e.wanderZ !== undefined) {
          const dx = e.wanderX - e.x, dz = e.wanderZ - e.z;
          const d = Math.sqrt(dx * dx + dz * dz);
          if (d > 0.8) {
            wishX = dx / d * def.speed; wishZ = dz / d * def.speed; moving = true;
            e.yaw = Math.atan2(dx, dz);
            this.jumpIfNeeded(e, dx / d, dz / d);
          }
        }
        // seguir comida
        if (def.foodItem) {
          const holder = this.server.nearestPlayerHolding(e.x, e.y, e.z, 8, def.foodItem);
          if (holder) {
            const dx = holder.x - e.x, dz = holder.z - e.z;
            const d = Math.sqrt(dx * dx + dz * dz);
            if (d > 2) {
              wishX = dx / d * def.speed * 1.1; wishZ = dz / d * def.speed * 1.1; moving = true;
              e.yaw = Math.atan2(dx, dz);
              this.jumpIfNeeded(e, dx / d, dz / d);
            }
          }
        }
        // luvar domesticado segue dono
        if (e.tameOwner) {
          const owner = this.server.playerByName(e.tameOwner);
          if (owner) {
            const dx = owner.x - e.x, dz = owner.z - e.z;
            const d = Math.sqrt(dx * dx + dz * dz);
            if (d > 4) {
              if (d > 30) { e.x = owner.x + 1; e.y = owner.y; e.z = owner.z + 1; e.body.x = e.x; e.body.y = e.y; e.body.z = e.z; }
              else {
                wishX = dx / d * def.speed; wishZ = dz / d * def.speed; moving = true;
                e.yaw = Math.atan2(dx, dz);
                this.jumpIfNeeded(e, dx / d, dz / d);
              }
            }
          }
        }
        break;
      }
      case 'flee': {
        if (t >= (e.fleeUntil ?? 0)) { e.aiState = 'wander'; e.wanderAt = undefined; break; }
        let dx = (e.wanderX ?? e.x) - e.x, dz = (e.wanderZ ?? e.z) - e.z;
        if (e.wanderAt === undefined || t >= e.wanderAt || Math.hypot(dx, dz) < 0.8) {
          const a = hash2(e.id * 131 + t, 7, 13) * Math.PI * 2;
          dx = Math.sin(a) * FLEE_LEG; dz = Math.cos(a) * FLEE_LEG;
          if (e.home && !atHome(this.world, e, e.x + dx, e.z + dz)) { dx = e.home[0] - e.x; dz = e.home[2] - e.z; }
          e.wanderX = e.x + dx; e.wanderZ = e.z + dz;
          e.wanderAt = t + FLEE_LEG_TICKS;
        }
        const d = Math.hypot(dx, dz) || 1;
        wishX = dx / d * def.speed * FLEE_SPEED; wishZ = dz / d * def.speed * FLEE_SPEED; moving = true;
        e.yaw = Math.atan2(dx, dz);
        this.jumpIfNeeded(e, dx / d, dz / d);
        break;
      }
      case 'chase': {
        if (!target) { e.aiState = 'wander'; break; }
        const dx = target.x - e.x, dz = target.z - e.z;
        const dd = Math.sqrt(dx * dx + dz * dz);
        if (dd > FOLLOW_RANGE || (def.category === 'hostile' && target.y - e.y > 8) || (isTerritorialDef(def) && !atHome(this.world, e, target.x, target.z))) { e.aiState = 'wander'; e.targetId = undefined; break; }
        // A* ocasional
        if (e.repathAt === undefined || t >= e.repathAt) {
          e.path = findPath(this.collide, e.x, e.y, e.z, target.x, target.y, target.z) ?? undefined;
          e.pathIdx = 0;
          e.repathAt = t + 30;
        }
        let gx = target.x, gz = target.z;
        if (e.path && e.pathIdx !== undefined && e.pathIdx < e.path.length) {
          const wp = e.path[e.pathIdx];
          if (Math.abs(wp[0] - e.x) < 0.6 && Math.abs(wp[2] - e.z) < 0.6 && Math.abs(wp[1] - e.y) < 2) e.pathIdx++;
          else { gx = wp[0]; gz = wp[2]; }
        }
        const ddx = gx - e.x, ddz = gz - e.z;
        const d = Math.sqrt(ddx * ddx + ddz * ddz) || 1;
        wishX = ddx / d * def.speed; wishZ = ddz / d * def.speed; moving = true;
        e.yaw = Math.atan2(ddx, ddz);
        this.jumpIfNeeded(e, ddx / d, ddz / d);

        const pd = Math.sqrt(dx * dx + dz * dz + (target.y - e.y) ** 2);
        if (def.shootsArrows) {
          if (pd < 16 && (e.shootCd ?? 0) <= 0) {
            e.shootCd = 40;
            const eyeY = e.y + e.height * 0.8;
            const a = makeArrow(e.id, e.x, eyeY, e.z, dx, target.y + 1.2 - eyeY, dz, def.damage);
            a.removeAt = t + 80;
            this.add(a);
            this.server.sendSoundAt(e.x, e.y, e.z, 'arrow_shoot', 0.6);
          }
          if (pd < 6) { wishX = -wishX * 0.7; wishZ = -wishZ * 0.7; }
        } else if (def.explodes) {
          if (pd < 2.2) {
            e.aiState = 'exploding';
            e.fuseTicks = 30;
          }
        } else if (pd < def.width + 1.2 && (e.attackCd ?? 0) <= 0) {
          e.attackCd = 20;
          e.anim = 2;
          this.server.damageEntity(target.id, def.damage, e.id, 'ataque');
        }
        break;
      }
      case 'exploding': {
        if (e.fuseTicks !== undefined) {
          e.fuseTicks--;
          e.anim = 7; // incha
          if (e.fuseTicks <= 0) {
            this.server.explode(e.x, e.y, e.z, def.explodesRadius ?? 3, e.id);
            e.dead = true;
          }
        }
        break;
      }
      case 'sit': {
        if (target && e.tameOwner) { e.aiState = 'chase'; break; }
        break;
      }
      default: e.aiState = 'wander';
    }

    // Aquatic / flying adjustments (F3b). Legado: Pirrê continua sem pairado (reserva antiga);
    // Brasilha/Zekrom segue pairando; todos os novos com `flying` pairam; aquáticos+voadores
    // (Gyarados, Wingull etc.) nadam na água e pairam fora dela.
    // O vínculo passa o ponto do dono ao nado/pairado; quem caça segue priorizando a presa (`target`).
    const follow = bond === undefined ? undefined : bond;
    const swims = def.aquatic ? swim(e, this.getBlock, t, target, follow) : false;
    const hovers = def.flying && (isNewKind(e.kind) || isTerritorialDef(def) || def.kind === MOB.BRASILHA);
    let free = false;
    if (swims) free = true;
    else if (hovers) { hover(e, this.world, this.getBlock, t, target, follow); free = true; }
    b.flying = free;
    if (def.aquatic && !def.flying && !free) {
      // Fora d'água: debate-se e seca. A que alguém soltou não morre por isso.
      if (b.onGround && (t + e.id) % 20 === 0) b.vy = 5;
      if (!e.kept && t % 40 === 0) this.server.damageEntity(e.id, 1, -1, 'seco');
    }
    if (free) {
      if (e.push) { b.vx = e.push.vx; b.vz = e.push.vz; e.push = undefined; }
      e.anim = e.anim === 2 || e.anim === 7 ? e.anim : 1;
      Object.assign(e, gaze(e, this.lookTarget(e, target?.id), false));
      return;
    }
    if (def.flying) {
      b.vy = Math.sin(t * 0.1 + e.id) * 0.8;
      if (!this.getBlock(Math.floor(e.x), Math.floor(e.y - 3), Math.floor(e.z))) {
        b.vy -= 0.2;
      }
    }

    // A intenção vai separada da velocidade atual: `stepBody` acelera e freia com inércia.
    e.intentX = wishX; e.intentZ = wishZ;
    if (e.aiState === 'flee') {
      // A fuga mantém a velocidade imediata da IA, como antes.
      b.vx = wishX; b.vz = wishZ;
    }
    if (e.push && !b.onGround) {
      b.vx = e.push.vx; b.vz = e.push.vz;
      e.intentX = b.vx; e.intentZ = b.vz;
      e.push.vx *= AIR_FRICTION; e.push.vz *= AIR_FRICTION;
    } else e.push = undefined;
    if (moving) e.anim = e.aiState === 'flee' ? 1 : 1;
    else if (e.anim !== 2 && e.anim !== 7) e.anim = 0;
    if (!moving && e.anim === 1) e.anim = 0;
    Object.assign(e, gaze(e, this.lookTarget(e, target?.id), !moving));
  }

  /** Do olho da criatura ao de quem ela persegue ou, sem isso, ao do jogador mais próximo. Quem foge e os peixes olham em frente. */
  private lookTarget(e: Entity, targetId?: number): { dx: number; dy: number; dz: number } | null {
    if (e.aiState === 'flee' || (e.def!.aquatic && !e.def!.flying)) return null;
    const prey = targetId === undefined ? undefined : this.entities.get(targetId);
    const p = prey ? null : this.server.playerMap.get(targetId ?? -1) ?? this.server.nearestPlayer(e.x, e.y, e.z, LOOK_RANGE, true);
    if (!prey && !p) return null;
    const { x, y, z } = prey ?? p!;
    const eye = prey ? prey.height * MOB_EYE : playerEye(p!.body);
    return { dx: x - e.x, dy: y + eye - e.y - e.height * MOB_EYE, dz: z - e.z };
  }

  /** Reação a um golpe, já descontado da vida: a passiva foge, a neutra revida e chama o grupo. */
  private react(e: Entity, fromId: number): void {
    const { def } = e;
    // A domesticada não reage ao dono.
    if (!def || def.category === 'hostile' || (e.tameOwner && this.server.playerMap.get(fromId)?.name === e.tameOwner)) return;
    // Explosivos não hostis (Voltorb/Electrode novos): acendem o pavio ao serem atingidos.
    if (def.explodes) {
      e.aiState = 'exploding';
      e.fuseTicks = 30;
      return;
    }
    if (!def.provokedOnly) {
      e.aiState = 'flee';
      e.fleeUntil = this.server.tick + FLEE_TICKS;
      e.wanderAt = undefined;
      return;
    }
    this.anger(e, fromId, this.server.tick);
    // Quem morre no golpe não avisa os outros.
    if (e.health > 0) this.rally(e, fromId, this.server.tick);
  }

  private anger(e: Entity, foeId: number, t: number): void {
    if (!this.canFight(e, foeId)) return;
    e.targetId = foeId;
    e.angryUntil = t + forgiveness();
    e.alarmAt = t + alarmDelay();
  }

  /** As da mesma Espécie em volta, ainda calmas e de pé, se voltam contra `foeId`. */
  private rally(e: Entity, foeId: number, t: number): void {
    const area = e.def!.rally;
    if (!area) return;
    for (const mate of this.entities.values()) {
      if (mate.kind !== e.kind || mate === e || mate.dead || mate.id === foeId || mate.targetId !== undefined || mate.aiState === 'sit') continue;
      if (Math.max(Math.abs(mate.x - e.x), Math.abs(mate.z - e.z)) > area.across || Math.abs(mate.y - e.y) > area.up) continue;
      this.anger(mate, foeId, t);
    }
  }

  /** Falso para quem morreu ou saiu, para jogador fora da Sobrevivência ou no Pacífico, e para o dono. */
  private canFight(e: Entity, foeId: number): boolean {
    const p = this.server.playerMap.get(foeId);
    if (!p) return this.entities.get(foeId)?.dead === false;
    return !p.dead && p.gamemode === 0 && this.server.difficulty !== 0 && p.name !== e.tameOwner;
  }

  /** De quem a neutra tem raiva, se estiver ao alcance. O prazo do perdão só corre com o alvo longe ou fora da vista. */
  private foeOf(e: Entity, t: number): { id: number; x: number; y: number; z: number } | null {
    if (e.targetId === undefined) return null;
    if (t >= (e.angryUntil ?? 0) || !this.canFight(e, e.targetId)) { e.targetId = undefined; return null; }
    const p = this.server.playerMap.get(e.targetId), foe = p ?? this.entities.get(e.targetId)!;
    const dx = foe.x - e.x, dy = foe.y - e.y, dz = foe.z - e.z;
    if (Math.hypot(dx, dy, dz) > FOLLOW_RANGE) return null;
    if ((t + e.id) % SIGHT_CHECK === 0) {
      const rise = dy + (p ? playerEye(p.body) : (foe as Entity).height * MOB_EYE) - e.height * MOB_EYE;
      const far = Math.hypot(dx, rise, dz) || 1;
      if (!raycast(e.x, e.y + e.height * MOB_EYE, e.z, dx / far, rise / far, dz / far, far, this.collide)) {
        e.angryUntil = t + forgiveness();
        if (e.def!.rally?.alarm && t >= (e.alarmAt ?? 0)) {
          this.rally(e, e.targetId, t);
          e.alarmAt = t + alarmDelay();
        }
      }
    }
    return { id: foe.id, x: foe.x, y: foe.y, z: foe.z };
  }

  private pickTarget(e: Entity, t: number): { id: number; x: number; y: number; z: number } | null {
    const def = e.def!;
    // provocado: ataca quem bateu
    if (def.provokedOnly) {
      const foe = this.foeOf(e, t);
      if (foe) return foe;
      // luvar domesticado defende o dono
      if (e.tameOwner) {
        const owner = this.server.playerByName(e.tameOwner);
        if (owner?.lastAttackerId !== undefined) {
          const atk = this.entities.get(owner.lastAttackerId);
          if (atk && !atk.dead && atk.kind !== MOB.PLAYER) return { id: atk.id, x: atk.x, y: atk.y, z: atk.z };
        }
      }
      return null;
    }
    if (def.category !== 'hostile') return null;
    // Noturnos novos só iniciam a caça à noite ou no escuro; os legados preservam o comportamento antigo.
    if (isNewKind(e.kind) && def.nightSpawn && this.server.isDay()) {
      const l = this.world.lightAt(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z));
      if (l.sky > 7) return null;
    }
    // hostis: jogador sobrevivência mais próximo, à noite ou no escuro
    const p = this.server.nearestSurvivalPlayer(e.x, e.y, e.z, 24);
    if (!p) return null;
    return { id: p.id, x: p.x, y: p.y, z: p.z };
  }

  private jumpIfNeeded(e: Entity, dirX: number, dirZ: number): void {
    const fx = Math.floor(e.x + dirX), fz = Math.floor(e.z + dirZ);
    const fy = Math.floor(e.y);
    // Escaladores novos (insetos com `climbs`) sobem paredes também em movimento contínuo.
    if (e.def?.climbs && isNewKind(e.kind) &&
        (isCollidable(this.getBlock(fx, fy, fz)) || isCollidable(this.getBlock(fx, fy + 1, fz)))) {
      e.body.vy = Math.max(e.body.vy, 6);
      e.body.onGround = false;
      return;
    }
    if (!e.body.onGround) return;
    if (isCollidable(this.getBlock(fx, fy, fz)) || isCollidable(this.getBlock(fx, fy + 1, fz))) {
      if (!isCollidable(this.getBlock(fx, fy + 2, fz))) e.body.vy = 8;
    }
    // climbs legado: tecenho sobe paredes
    if (e.def?.climbs && isCollidable(this.getBlock(fx, fy, fz))) e.body.vy = 6;
  }

  /** `view`: direção do golpe corpo a corpo; sem ela o recuo afasta de quem causou o dano. */
  damage(e: Entity, amount: number, fromId: number, view?: HitDirection): boolean {
    if (e.dead || e.duelPlayerId !== undefined) return false;
    const hit = receiveHit(e.hitWindow, this.server.tick, amount);
    if (!hit.damage) return false;
    e.hitWindow = hit.window;
    e.health -= hit.damage;
    e.anim = 3;
    if (fromId >= 0) {
      this.react(e, fromId);
      const from = this.server.playerMap.get(fromId) ?? this.entities.get(fromId);
      if (from && e.riderId === undefined) {
        const { vx, vy, vz } = recoil(e.body, view ?? { dx: e.x - from.x, dz: e.z - from.z }, hit.fresh);
        e.push = { vx, vz };
        e.body.vy = vy;
        if (vy > 0) e.body.onGround = false;
      }
    }
    this.server.sendEffect(e.id, 1); // flash
    if (e.health <= 0) {
      e.dead = true;
      const rider = e.riderId === undefined ? undefined : this.server.playerMap.get(e.riderId);
      if (rider?.mountId === e.id) this.server.dismountPlayer(rider);
      e.removeAt = this.server.tick + 20; // corpo fica 1s
      this.dropLoot(e);
      this.server.sendSoundAt(e.x, e.y, e.z, `mob_die_${e.kind}`, 0.6);
    } else {
      this.server.sendSoundAt(e.x, e.y, e.z, `mob_hurt_${e.kind}`, 0.5);
    }
    return true;
  }

  private dropLoot(e: Entity): void {
    const def = e.def;
    if (!def) return;
    for (const d of def.drops) {
      if (Math.random() > d.chance) continue;
      const n = d.min + Math.floor(Math.random() * (d.max - d.min + 1));
      if (n <= 0) continue;
      this.add(makeItemDrop(e.x, e.y + 0.3, e.z, mkStack(d.item, n)));
    }
    this.dropXp(e.x, e.y + 0.5, e.z, def.xpDrop);
  }

  /** Selvagem nascida no mundo: começa uma forma inicial com prazo distribuído, sem converter todas juntas. */
  private spawnWild(kind: number, x: number, y: number, z: number): Entity {
    const rng = this.server.rng ?? Math.random;
    const e = makeEntity(kind, x, y, z);
    if (nextForm(kind) !== undefined) e.growthTicks = -Math.floor(rng() * MATURITY_TICKS);
    this.add(e);
    return e;
  }

  /** Spawn natural perto de jogadores: legado no Clássico, tabela das 1025 no Pokémon. */
  trySpawn(t: number): void {
    const difficulty = this.server.difficulty;
    if (difficulty === 0) return;
    if (this.server.worldTheme === 'pokemon') this.trySpawnPokemon(t, difficulty);
    else this.trySpawnClassic(t);
    this.despawnFar();
  }

  /**
   * Mundo Clássico: preserva os 15 mobs originais (12 espécies legadas kinds 1–8/12–15 e
   * Esquálido/Ossarco/Surrão 9–11), com as mesmas escolhas e probabilidades. Só corrige a
   * contagem: drops/orbes/mortos e kept/domesticados não ocupam vaga e o teto é 24 (não 25).
   */
  private trySpawnClassic(t: number): void {
    const rng = this.server.rng ?? Math.random;
    for (const p of this.server.players()) {
      const day = !isDarkOutside(this.server.worldTime);
      if ((t + p.id) % SPAWN_ATTEMPT_INTERVAL !== 0) continue;
      const native = pickHabitat(this.world, this.getBlock, this.entities.values(), p, rng);
      if (native) this.spawnWild(native.kind, native.x, native.y, native.z);
      // contar mobs selvagens no raio
      let count = 0;
      for (const e of this.entities.values()) {
        if (!isWildMob(e) || e.def?.aquatic || isTerritorialDef(e.def)) continue; // têm conta própria
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        if (d < 128) count++;
      }
      if (count >= 24) continue;
      const a = rng() * Math.PI * 2;
      const r = 24 + rng() * 56;
      const wx = Math.floor(p.x + Math.cos(a) * r), wz = Math.floor(p.z + Math.sin(a) * r);
      const chunk = this.world.get(Math.floor(wx / 16), Math.floor(wz / 16));
      if (!chunk) continue;
      const lx = ((wx % 16) + 16) % 16, lz = ((wz % 16) + 16) % 16;
      const h = chunk.heights[lz * 16 + lx];
      const ground = this.world.getBlock(wx, h, wz);
      if (!isCollidable(ground)) continue;
      const y = h + 1;
      const light = this.world.lightAt(wx, y, wz);
      const biome = chunk.biomes[lz * 16 + lx];

      if (isNetherX(wx)) {
        // nether: só o porção neutro, sem regra de luz
        this.spawnWild(MOB.PORCAO, wx + 0.5, y, wz + 0.5);
      } else if (!day || light.sky <= 7) {
        // hostis à noite ou no escuro
        if (light.blk + light.sky > MOB_SPAWN_MIN_LIGHT && light.sky > MOB_SPAWN_MIN_LIGHT) continue;
        const pick = rng();
        const kind = pick < 0.4 ? MOB.ESQUALIDO : pick < 0.65 ? MOB.OSSARCO : pick < 0.85 ? MOB.TECENHO : MOB.SURRAO;
        this.spawnWild(kind, wx + 0.5, y, wz + 0.5);
      } else {
        // passivos de dia por bioma
        const m = rng();
        let kind = 0;
        if (biome === 3) kind = m < 0.3 ? MOB.GELURSO : MOB.LUVAR;
        else if (m < 0.25) kind = MOB.VUVU;
        else if (m < 0.5) kind = MOB.BUVANA;
        else if (m < 0.7) kind = MOB.PINPIM;
        else if (m < 0.9) kind = MOB.FOFAO;
        else if (m < 0.97) kind = MOB.CAPIVARA;
        else kind = MOB.PIRRE;
        if (isFluid(this.getBlock(wx, y, wz))) continue; // no fundo d'água só nascem as que nadam
        this.spawnWild(kind, wx + 0.5, y, wz + 0.5);
      }
    }
  }

  /** Mundo Pokémon: tabela das 1025, com tetos locais por grupo/global e RNG controlável. */
  private trySpawnPokemon(t: number, difficulty: Exclude<SpawnDifficulty, 0>): void {
    const players = this.server.players();
    if (!players.length) return;
    const due = players.filter(p => (t + p.id) % SPAWN_ATTEMPT_INTERVAL === 0);
    if (!due.length) return;
    const caps = spawnCaps(difficulty);
    const counts = collectWildCounts(this.entities.values(), players);
    const night = isNight(this.server.worldTime);
    const rng = this.server.rng ?? Math.random;
    for (const p of due) {
      const plan = planPokemonSpawn({
        world: this.world, get: this.getBlock, table: POKEMON_SPAWN_TABLE,
        players, player: p, counts, caps, difficulty, night, rng,
      });
      if (!plan) continue;
      const e = this.spawnWild(plan.kind, plan.x, plan.y, plan.z);
      // Territoriais novas (lendárias/míticas) usam o chão como referência de casa, mesmo
      // quando o posicionamento aéreo as põe alguns blocos acima da superfície.
      if (isNewKind(plan.kind) && isTerritorialDef(e.def)) {
        const ground = groundAt(this.world, plan.x, plan.z);
        if (ground !== undefined) e.home = [plan.x, ground + 1, plan.z];
      }
      if (this.entities.has(e.id)) recordWildCount(counts, plan.group, plan.x, plan.z, players);
    }
  }

  /** Longe de todos, as selvagens somem; quem tem dono espera por ele. */
  private despawnFar(): void {
    for (const e of this.entities.values()) {
      if (!e.def || e.dead || e.tameOwner || e.kept || e.duelPlayerId !== undefined) continue;
      const p = this.server.nearestPlayer(e.x, e.y, e.z, MOB_DESPAWN_DIST + 16);
      if (!p) { this.entities.delete(e.id); }
    }
  }
}

