// Estado do jogador no servidor: física, inventário, crafting, containers.

import {
  Stack, emptyStack, isEmpty, INV_SIZE, HOTBAR_SIZE, ARMOR_SLOTS,
  MAX_HEALTH, MAX_HUNGER, OXYGEN_MAX, PhysicsBody,
  PLAYER_HEIGHT, PLAYER_WIDTH, addToSlots, craftResult,
  itemDef, CRAFT2_SIZE, type DuelState,
} from '@marcocraft/shared';
import type { WebSocket } from 'ws';
import type { Furnace } from './containers.js';

export type GameMode = 0 | 1 | 2; // sobrevivencia, criativo, espectador
export const GM = { SOBREVIVENCIA: 0, CRIATIVO: 1, ESPECTADOR: 2 } as const;

/** Janela de um bloco. O inventário pessoal não conta: sem bloco aberto, `container` fica indefinido. */
export interface OpenContainer {
  kind: 'chest' | 'furnace' | 'workbench';
  x: number; y: number; z: number;
  /** Listas vivas de slots, na ordem da Janela. Altere-as no lugar: outros jogadores podem vê-las. */
  parts: Stack[][];
  furnace?: Furnace;
}

/** Duelo ativo de um jogador; não é gravado no banco (sai do mundo zerado num reinício). */
export interface BattleSession {
  duelId: number;
  duel: DuelState;
  enemyId: number;
  /** Slot da Barra rápida que guarda a Esfera do aliado. */
  allySlot: number;
  allyKind: number;
  /** Identidade da pilha original: substituir por outra Esfera idêntica não vale como posse. */
  allyStack: Stack;
  lastActionTick: number;
  feedback: string;
}

export interface ServerPlayer {
  id: number;                  // entity id
  ws: WebSocket;
  name: string;
  x: number; y: number; z: number;
  yaw: number; pitch: number;
  vx: number; vy: number; vz: number;
  health: number;
  hunger: number;
  saturation: number;
  exhaustion: number;
  foodTicks: number;           // ver HungerState
  oxygen: number;
  drowningTicks: number;
  xp: number;
  level: number;
  gamemode: GameMode;
  op: boolean;
  dead: boolean;
  mountId?: number;
  flightBeforeMount?: boolean;
  respawnAt?: number;
  lastAttackerId?: number;
  /** Onde estava antes do último teletransporte, e o tick em que pode pedir outro. */
  cameFrom?: { x: number; y: number; z: number };
  teleportAt?: number;
  body: PhysicsBody;
  inventory: Stack[];          // 36
  armor: Stack[];              // 4: head,chest,legs,feet
  offhand: Stack;
  hotbarSlot: number;
  craftGrid: Stack[];          // 2x2 ou 3x3
  craftResult: Stack;
  container?: OpenContainer;
  cursorItem: Stack;
  heldShown: number;           // itens das mãos já enviados aos outros
  offhandShown: number;
  swings: number;              // golpes do braço, módulo 256
  seqAck: number;              // último input processado
  keys: number;                // bitmask de teclas
  sprinting: boolean;
  sneaking: boolean;
  /** Já usou o recuo de corrida e ainda não parou de correr. */
  sprintSpent: boolean;
  moved: number;               // blocos andados na horizontal no último tick
  ping: number;
  lastMsgTimes: number[];
  viewDist: number;
  /** O cliente informou que joga por toque: Alcance de bloco do Bedrock. */
  touch: boolean;
  sentChunks: Set<number>;
  spawnX: number; spawnY: number; spawnZ: number;
  bedX?: number; bedY?: number; bedZ?: number;
  digPos?: [number, number, number, number]; // x, y, z, bloco inicial
  digProgress: number;
  digReadyAt: number;
  eating?: { slot: number; stack: Stack; started: number };
  fallStartY?: number;
  skinPng?: string;            // base64 opcional
  sleeping: boolean;
  knownEntities: Set<number>;
  portalT: number;             // ticks parado dentro de um portal
  duel?: BattleSession;
}

export { PLAYER_KEYS as KEY } from '@marcocraft/shared';

export function newPlayer(id: number, ws: WebSocket, name: string): ServerPlayer {
  return {
    id, ws, name,
    x: 0.5, y: 80, z: 0.5, yaw: 0, pitch: 0,
    vx: 0, vy: 0, vz: 0,
    health: MAX_HEALTH, hunger: MAX_HUNGER, saturation: 5, exhaustion: 0, foodTicks: 0, oxygen: OXYGEN_MAX, drowningTicks: 0,
    xp: 0, level: 0, gamemode: GM.SOBREVIVENCIA, op: false, dead: false,
    body: { x: 0.5, y: 80, z: 0.5, vx: 0, vy: 0, vz: 0, width: PLAYER_WIDTH, height: PLAYER_HEIGHT, onGround: false, flying: false, inWater: false, onLadder: false, noClip: false, wasInWater: false },
    inventory: Array.from({ length: INV_SIZE }, emptyStack),
    armor: Array.from({ length: ARMOR_SLOTS }, emptyStack),
    offhand: emptyStack(),
    hotbarSlot: 0,
    craftGrid: Array.from({ length: CRAFT2_SIZE }, emptyStack),
    craftResult: emptyStack(),
    cursorItem: emptyStack(),
    heldShown: 0, offhandShown: 0, swings: 0,
    seqAck: 0, keys: 0, sprinting: false, sneaking: false, sprintSpent: false, moved: 0, ping: 0,
    lastMsgTimes: [], viewDist: 8, touch: false, sentChunks: new Set(),
    spawnX: 0, spawnY: 80, spawnZ: 0,
    digProgress: 0, digReadyAt: 0,
    sleeping: false,
    knownEntities: new Set(),
    portalT: 0,
  };
}

/** Item na mão: hotbar ocupa os últimos 9 slots do inventário (27-35). */
export function heldItem(p: ServerPlayer): Stack {
  return p.inventory[INV_SIZE - HOTBAR_SIZE + p.hotbarSlot] ?? emptyStack();
}

/** Recalcula o resultado da grade de fabricação. */
export function updateCraftResult(p: ServerPlayer): void {
  p.craftResult = craftResult(p.craftGrid);
}

export function giveItem(p: ServerPlayer, s: Stack): Stack {
  // hotbar primeiro (slots 27-35? nossa ordem: 0-26 main, 27-35 hotbar)
  const rest = addToSlots(p.inventory, s);
  return rest;
}

export function armorValue(p: ServerPlayer): number {
  let v = 0;
  for (const s of p.armor) if (!isEmpty(s)) v += itemDef(s.id)?.armor ?? 0;
  return v;
}

/** Dano aplicado com redução de armadura. Retorna dano real. */
export function applyArmor(p: ServerPlayer, dmg: number): number {
  const a = armorValue(p);
  const reduced = dmg * (1 - Math.min(0.8, a * 0.04));
  return Math.max(0.5, Math.round(reduced * 2) / 2);
}
