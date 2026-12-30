// Protocolo binário do Marcocraft: 1 byte de opcode + payload.
// Chunks comprimidos com RLE + pako (deflate).

import { deflate, inflate } from 'pako';
import { Stack } from './items.js';
import { WINDOW_MODES, type SlotRef, type WindowAction } from './window.js';

// ---- opcodes ------------------------------------------------------------
export const C2S = {
  HELLO: 0x01,
  INPUT: 0x02,
  DIG_START: 0x03,
  DIG_STOP: 0x04,
  BREAK_BLOCK: 0x05,      // criativo: quebra instantânea
  PLACE_BLOCK: 0x06,
  USE_ITEM: 0x07,         // comer, beber, balde
  CHAT: 0x08,
  // 0x09 e 0x11 foram aposentados na versão 2: não reutilize.
  INV_CLOSE: 0x0a,
  DROP_ITEM: 0x0b,
  ATTACK: 0x0c,           // atacar entidade
  INTERACT_ENTITY: 0x0d,  // domesticar, tosquiar, etc
  RESPAWN: 0x0e,
  USE_BLOCK: 0x0f,        // abrir baú/fornalha/porta/cama/mesa
  SET_SETTINGS: 0x10,     // u8 distância de visão; u8 opcional: 1 se joga por toque
  PICK_BLOCK: 0x12,       // botão do meio no mundo
  FLIGHT_TOGGLE: 0x13,
  WINDOW_ACTION: 0x14,    // qualquer gesto numa janela (msgWindowAction)
  SWAP_HANDS: 0x15,       // F no jogo: mão principal ↔ secundária
  USE_STOP: 0x16,         // sem carga: cancela o uso contínuo iniciado por USE_ITEM
  SWING: 0x17,            // sem carga: o braço golpeou; os outros veem pelo contador `anim`
  BATTLE_ACTION: 0x18,    // u32 duelId, u16 turno, u8 ação do duelo (BATTLE.*); exatamente 7 bytes
} as const;

export const S2C = {
  INIT: 0x01,
  CHUNK: 0x02,
  UNLOAD_CHUNK: 0x03,
  BLOCK_UPDATE: 0x04,
  ENTITY_SPAWN: 0x05,     // repetido para uma entidade já vista: a pilha no chão mudou de tamanho
  ENTITY_DELTA: 0x06,     // batch de entidades; `flags` em docs/regras-compartilhadas.md
  ENTITY_REMOVE: 0x07,
  PLAYER_STATE: 0x08,     // oxygen: u16 em pontos (0–20; 2 por bolha), não ticks
  INVENTORY: 0x09,        // inventário completo do jogador
  CONTAINER_OPEN: 0x0a,
  CONTAINER_UPDATE: 0x0b,
  CONTAINER_CLOSE: 0x0c,
  CHAT: 0x0d,             // str; fala de jogador acrescenta nome e texto crus; os dois vazios: aviso acima da barra rápida
  WORLD_STATE: 0x0e,      // tempo, clima, spawn
  SOUND: 0x0f,
  PARTICLES: 0x10,
  DIG_PROGRESS: 0x11,
  DAMAGE: 0x12,           // f32 dano, str causa, f32 ângulo até o agressor (NaN sem agressor)
  DEATH: 0x13,
  RESPAWN_OK: 0x14,
  PLAYER_LIST: 0x15,
  KICK: 0x16,
  EFFECT: 0x17,           // efeito em entidade (flash, swing, ovelha tosquiada...)
  XP: 0x18,
  MAP_DATA: 0x19,
  SLEEP: 0x1a,
  SET_GAMEMODE: 0x1b,
  HELD_SLOT: 0x1c,        // u8: o servidor mudou o slot ativo; nos outros casos quem escolhe é o cliente
  WINDOW_ACK: 0x1d,       // u16 com o seq da última WINDOW_ACTION processada
  HELD_ITEM: 0x1e,        // u32 jogador, u16 item na mão principal, u16 na secundária; só quando um deles muda
  DIG_ABORT: 0x1f,        // i32 x, i16 y, i32 z: o servidor desistiu desta mineração; só para quem minerava
  BATTLE_STATE: 0x20,     // estado do duelo e feedback do último golpe
  BATTLE_END: 0x21,       // resultado, formas, evolução, dano final e PV finais do duelo
} as const;

/** Bit de `ENTITY_DELTA.flags` de uma criatura que leva um cavaleiro. */
export const ENTITY_RIDDEN = 1;

// ---- Writer/Reader -------------------------------------------------------

export class Writer {
  private buf: number[] = [];
  u8(v: number): this { this.buf.push(v & 255); return this; }
  i8(v: number): this { this.buf.push(v & 255); return this; }
  u16(v: number): this { this.buf.push(v & 255, (v >> 8) & 255); return this; }
  i16(v: number): this { this.buf.push(v & 255, (v >> 8) & 255); return this; }
  u32(v: number): this { this.buf.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255); return this; }
  i32(v: number): this { this.buf.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255); return this; }
  f32(v: number): this {
    const a = new DataView(new ArrayBuffer(4)); a.setFloat32(0, v, true);
    for (let i = 0; i < 4; i++) this.buf.push(a.getUint8(i));
    return this;
  }
  bool(v: boolean): this { return this.u8(v ? 1 : 0); }
  str(s: string): this {
    const b = new TextEncoder().encode(s);
    this.u16(b.length);
    for (const c of b) this.buf.push(c);
    return this;
  }
  bytes(a: Uint8Array): this { for (const c of a) this.buf.push(c); return this; }
  stack(s: Stack | null): this {
    if (!s || s.id === 0 || s.count <= 0) { this.u16(0); return this; }
    this.u16(s.id).u8(s.count).u16(s.durability ?? 0);
    return this;
  }
  out(): Uint8Array { return new Uint8Array(this.buf); }
}

export class Reader {
  private dv: DataView;
  private pos = 0;
  constructor(buf: ArrayBuffer | Uint8Array) {
    this.dv = buf instanceof Uint8Array ? new DataView(buf.buffer, buf.byteOffset, buf.byteLength) : new DataView(buf);
  }
  get remaining(): number { return this.dv.byteLength - this.pos; }
  u8(): number { return this.dv.getUint8(this.pos++); }
  i8(): number { return this.dv.getInt8(this.pos++); }
  u16(): number { const v = this.dv.getUint16(this.pos, true); this.pos += 2; return v; }
  i16(): number { const v = this.dv.getInt16(this.pos, true); this.pos += 2; return v; }
  u32(): number { const v = this.dv.getUint32(this.pos, true); this.pos += 4; return v; }
  i32(): number { const v = this.dv.getInt32(this.pos, true); this.pos += 4; return v; }
  f32(): number { const v = this.dv.getFloat32(this.pos, true); this.pos += 4; return v; }
  bool(): boolean { return this.u8() !== 0; }
  str(): string {
    return new TextDecoder().decode(this.view(this.u16()));
  }
  bytes(n: number): Uint8Array { return new Uint8Array(this.view(n)); }
  /** O tamanho vem de quem enviou: passar do fim leria a memória vizinha do buffer. */
  private view(n: number): Uint8Array {
    if (n > this.remaining) throw new RangeError('pacote cortado');
    const b = new Uint8Array(this.dv.buffer, this.dv.byteOffset + this.pos, n);
    this.pos += n;
    return b;
  }
  stack(): Stack {
    const id = this.u16();
    if (id === 0) return { id: 0, count: 0 };
    const count = this.u8();
    const durability = this.u16();
    return { id, count, durability: durability || undefined };
  }
}

// ---- chunks: RLE + deflate ------------------------------------------------

/** Codifica Uint16Array de blocos como RLE: pares [valor u16, run u16]. */
export function rleEncode(blocks: Uint16Array): Uint8Array {
  const out = new Uint8Array(blocks.length * 2);
  let o = 0;
  let i = 0;
  while (i < blocks.length) {
    const v = blocks[i];
    let run = 1;
    while (i + run < blocks.length && blocks[i + run] === v && run < 65535) run++;
    out[o++] = v & 255; out[o++] = (v >> 8) & 255;
    out[o++] = run & 255; out[o++] = (run >> 8) & 255;
    i += run;
  }
  return out.subarray(0, o);
}

export function rleDecode(data: Uint8Array, length: number): Uint16Array {
  const out = new Uint16Array(length);
  let i = 0, o = 0;
  while (o < length && i + 3 < data.length + 1) {
    const v = data[i] | (data[i + 1] << 8);
    const run = data[i + 2] | (data[i + 3] << 8);
    out.fill(v, o, o + run);
    o += run; i += 4;
  }
  return out;
}

export function compressChunk(blocks: Uint16Array): Uint8Array {
  return deflate(rleEncode(blocks), { level: 6 });
}

export function decompressChunk(data: Uint8Array, length: number): Uint16Array {
  return rleDecode(inflate(data), length);
}

// ---- mensagens de alto nível ----------------------------------------------

export function msgInit(w: Writer, payload: {
  allowSelfModeChange?: boolean;
  allowSelfTeleport?: boolean;
  playerId: number; seed: number; spawnX: number; spawnY: number; spawnZ: number;
  gamemode: number; time: number; difficulty: number; motd: string;
  health: number; hunger: number; saturation: number; xp: number; level: number;
  posX: number; posY: number; posZ: number; yaw: number; pitch: number;
  worldTheme?: 'classic' | 'pokemon';
}): void {
  w.u32(payload.playerId).u32(payload.seed >>> 0)
    .f32(payload.spawnX).f32(payload.spawnY).f32(payload.spawnZ)
    .u8(payload.gamemode).u32(payload.time).u8(payload.difficulty).str(payload.motd)
    .u8(payload.health).u8(payload.hunger).u8(Math.round(payload.saturation)).u16(payload.xp).u16(payload.level)
    .f32(payload.posX).f32(payload.posY).f32(payload.posZ).f32(payload.yaw).f32(payload.pitch);
  if (payload.allowSelfModeChange !== undefined) w.bool(payload.allowSelfModeChange).bool(payload.allowSelfTeleport === true);
  w.u8(payload.worldTheme === 'pokemon' ? 1 : 0);
}

export function msgChunk(w: Writer, cx: number, cz: number, biomes: Uint8Array, compressed: Uint8Array): void {
  w.i32(cx).i32(cz);
  w.bytes(biomes); // 256 bytes
  w.u32(compressed.length);
  w.bytes(compressed);
}

export function msgBlockUpdate(w: Writer, updates: Array<[number, number, number, number]>): void {
  w.u16(updates.length);
  for (const [x, y, z, id] of updates) {
    w.i32(x).i16(y).i32(z).u16(id);
  }
}

export function msgEntitySpawn(w: Writer, e: {
  id: number; kind: number; x: number; y: number; z: number; yaw: number; pitch: number;
  name?: string; itemId?: number; itemCount?: number; offhandId?: number;
}): void {
  w.u32(e.id).u16(e.kind).f32(e.x).f32(e.y).f32(e.z).f32(e.yaw).f32(e.pitch);
  w.str(e.name ?? '');
  w.u16(e.itemId ?? 0).u8(e.itemCount ?? 0).u16(e.offhandId ?? 0);
}

export function msgEntityDelta(w: Writer, list: Array<{
  id: number; x: number; y: number; z: number; yaw: number; pitch: number;
  flags: number; anim: number; headYaw: number;
}>): void {
  w.u16(list.length);
  for (const e of list) {
    w.u32(e.id).f32(e.x).f32(e.y).f32(e.z).f32(e.yaw).f32(e.pitch).u8(e.flags).u8(e.anim).f32(e.headYaw);
  }
}

export function msgContainerOpen(w: Writer, kind: number, x: number, y: number, z: number, slots: Stack[]): void {
  w.u8(kind).i32(x).i16(y).i32(z).u8(slots.length);
  for (const s of slots) w.stack(s);
}

export function msgContainerUpdate(w: Writer, index: number, s: Stack | null): void {
  w.u8(index).stack(s);
}

export function msgWorldState(w: Writer, time: number, weather: number, spawnX: number, spawnY: number, spawnZ: number, sleeping: boolean): void {
  w.u32(time).u8(weather).f32(spawnX).f32(spawnY).f32(spawnZ).bool(sleeping);
}

export interface BattleStateMsg {
  duelId: number;
  allyKind: number; allyHp: number; allyMax: number;
  enemyId: number; enemyKind: number; enemyHp: number; enemyMax: number;
  specialLeft: number; turn: number; message: string;
}

export function msgBattleState(w: Writer, s: BattleStateMsg): void {
  w.u32(s.duelId).u16(s.allyKind).u16(s.allyHp).u16(s.allyMax)
    .u32(s.enemyId).u16(s.enemyKind).u16(s.enemyHp).u16(s.enemyMax)
    .u8(s.specialLeft).u16(s.turn).str(s.message);
}

export interface BattleEndMsg {
  duelId: number; result: number; allyKind: number; allyEvolved: boolean;
  enemyKind: number; enemyEvolved: boolean;
  /** Dano do golpe final (0 em fuga/interrupção). */
  damage: number;
  /** PV finais do duelo, já limitados a [0, máximo]. */
  allyHp: number; allyMax: number; enemyHp: number; enemyMax: number;
  message: string;
}

export function msgBattleEnd(w: Writer, e: BattleEndMsg): void {
  w.u32(e.duelId).u8(e.result).u16(e.allyKind).bool(e.allyEvolved).u16(e.enemyKind).bool(e.enemyEvolved)
    .u16(e.damage).u16(e.allyHp).u16(e.allyMax).u16(e.enemyHp).u16(e.enemyMax).str(e.message);
}

/** Mais que os 90 slots do baú duplo com o inventário. */
export const MAX_DRAG_SLOTS = 96;

/** `seq` volta em WINDOW_ACK depois do estado resultante, inclusive quando a ação foi recusada. */
export function msgWindowAction(w: Writer, seq: number, { mode, region, index, button, slots = [] }: WindowAction): void {
  w.u16(seq).u8(WINDOW_MODES.indexOf(mode)).u8(region).u16(index).u8(button).u8(slots.length);
  for (const slot of slots) w.u8(slot.region).u8(slot.index);
}

/** Devolve null se o pacote estiver cortado, com sobra, com modo desconhecido ou lista acima do limite. */
export function readWindowAction(r: Reader): { seq: number; action: WindowAction } | null {
  if (r.remaining < 8) return null;
  const seq = r.u16(), mode = WINDOW_MODES[r.u8()], region = r.u8(), index = r.u16(), button = r.u8(), n = r.u8();
  if (!mode || n > MAX_DRAG_SLOTS || r.remaining !== n * 2) return null;
  const slots: SlotRef[] = Array.from({ length: n }, () => ({ region: r.u8(), index: r.u8() }));
  return { seq, action: { mode, region, index, button, slots } };
}
