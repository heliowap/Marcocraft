// Camada de rede: conexão WS, parse de mensagens, eventos.

import {
  PROTOCOL_VERSION, Writer, Reader, C2S, S2C, Stack,
  msgWindowAction, type WindowAction, decompressChunk, CHUNK_X, CHUNK_Y, CHUNK_Z,
} from '@marcocraft/shared';

export interface EntitySnap {
  id: number; kind: number; x: number; y: number; z: number;
  yaw: number; pitch: number; headYaw: number;
  flags: number; anim: number; name: string;
  itemId: number; itemCount: number;
  /** Mão secundária de um jogador; 0 = vazia. */
  offhandId: number;
}

export interface InitInfo {
  allowSelfModeChange: boolean;
  allowSelfTeleport: boolean;
  worldTheme: 'classic' | 'pokemon';
  playerId: number; seed: number;
  spawnX: number; spawnY: number; spawnZ: number;
  gamemode: number; time: number; difficulty: number; motd: string;
  health: number; hunger: number; saturation: number; xp: number; level: number;
  x: number; y: number; z: number; yaw: number; pitch: number;
}

export interface PlayerStateInfo {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  health: number; hunger: number; saturation: number; oxygen: number;
  gamemode: number; seqAck: number; flying?: boolean; mountId: number;
}

export interface BattleStateInfo {
  duelId: number;
  allyKind: number; allyHp: number; allyMax: number;
  enemyId: number; enemyKind: number; enemyHp: number; enemyMax: number;
  specialLeft: number; turn: number; message: string;
}

export interface BattleEndInfo {
  duelId: number; result: number; allyKind: number; allyEvolved: boolean;
  enemyKind: number; enemyEvolved: boolean;
  damage: number;
  allyHp: number; allyMax: number; enemyHp: number; enemyMax: number;
  message: string;
}

export interface NetEvents {
  onInit(init: InitInfo): void;
  onChunk(cx: number, cz: number, blocks: Uint16Array, biomes: Uint8Array): void;
  onUnload(cx: number, cz: number): void;
  onBlockUpdate(updates: [number, number, number, number][]): void;
  onEntitySpawn(e: EntitySnap): void;
  onEntityDelta(deltas: { id: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; anim: number; headYaw: number }[]): void;
  /** `collector`: jogador que recolheu o item, ou 0. */
  onEntityRemove(id: number, collector: number): void;
  onPlayerState(state: PlayerStateInfo): void;
  onInventory(inv: Stack[], armor: Stack[], offhand: Stack, cursor: Stack, craftGrid: Stack[], craftResult: Stack, hotbarSlot: number): void;
  onContainerOpen(kind: number, x: number, y: number, z: number, slots: Stack[]): void;
  onContainerUpdate(slots: Stack[]): void;
  onContainerClose(): void;
  onWindowAck(seq: number): void;
  onHeldSlot(slot: number): void;
  /** `from` vem nas falas de jogador; `text` as repete formatadas. */
  /** `notice`: aviso passageiro, fora do chat. */
  onChat(text: string, from?: { name: string; text: string }, notice?: boolean): void;
  onWorldState(time: number, weather: number, spawnX: number, spawnY: number, spawnZ: number, sleeping: boolean): void;
  onSound(name: string, x: number, y: number, z: number, vol: number): void;
  onParticles(kind: string, x: number, y: number, z: number, count: number, arg: number): void;
  onDigProgress(x: number, y: number, z: number, stage: number): void;
  /** O servidor desistiu da mineração deste jogador. */
  onDigAbort(x: number, y: number, z: number): void;
  /** `direction`: ângulo do mundo até o agressor, em radianos (0 = -Z), ou null sem agressor. */
  onDamage(amt: number, cause: string, direction: number | null): void;
  onDeath(cause: string): void;
  onRespawn(x: number, y: number, z: number): void;
  onPlayerList(players: { id: number; name: string; gamemode: number; ping: number; op: boolean }[]): void;
  onKick(reason: string): void;
  onEffect(effect: number, entityId: number): void;
  /** Outro jogador trocou o item da mão; 0 = vazia. */
  onHeldItem(entityId: number, itemId: number, offhandId: number): void;
  onFurnace(burnTicks: number, cookTicks: number, burnTotal: number): void;
  onXp(xp: number, level: number): void;
  onBattleState(state: BattleStateInfo): void;
  onBattleEnd(end: BattleEndInfo): void;
  onConnectFail(msg: string): void;
}

type PageAddress = Pick<Location, 'protocol' | 'host' | 'hostname'>;
const localServerPort = '25565';
const invalidAddress = 'Informe um servidor como host:porta ou uma URL WebSocket.';

export function defaultServerAddress(page: PageAddress): string {
  return page.protocol === 'https:' ? page.host : `${page.hostname}:${localServerPort}`;
}

export function resolveServerUrl(value: string, page: PageAddress): URL {
  const address = value.trim() || defaultServerAddress(page);
  const securePage = page.protocol === 'https:';
  const protocol = securePage ? 'wss:' : 'ws:';
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(address);
  const isRelative = address.startsWith('/');
  let url: URL;
  try {
    url = new URL(hasScheme || isRelative ? address : `${protocol}//${address}`, `${protocol}//${page.host}`);
  } catch {
    throw new Error(invalidAddress);
  }
  if (url.protocol === 'https:') url.protocol = 'wss:';
  if (url.protocol === 'http:') url.protocol = 'ws:';
  if ((url.protocol !== 'ws:' && url.protocol !== 'wss:') || !url.hostname ||
      address.includes('#') || url.username || url.password || url.port === '0') {
    throw new Error(invalidAddress);
  }
  if (securePage && url.protocol !== 'wss:') throw new Error('Use um endereço wss:// para conectar a partir de uma página HTTPS.');
  const authority = address.split(/[/?#]/, 1)[0];
  if (!hasScheme && !isRelative && authority.endsWith(':')) throw new Error(invalidAddress);
  if (!securePage && !hasScheme && !isRelative && !/:\d+$/.test(authority)) url.port = localServerPort;
  return url;
}

const CHUNK_LEN = CHUNK_X * CHUNK_Y * CHUNK_Z;

export class NetClient {
  ws: WebSocket | null = null;
  ev: NetEvents;
  ping = 0;
  connected = false;

  constructor(ev: NetEvents) { this.ev = ev; }

  connect(url: URL, name: string): void {
    try { this.ws = new WebSocket(url); } catch { this.ev.onConnectFail('Endereço inválido'); return; }
    const socket = this.ws;
    let lastMessage = performance.now();
    const finish = (reason?: string) => {
      window.clearInterval(watchdog);
      if (this.ws !== socket) return;
      this.ws = null;
      const joined = this.connected;
      this.connected = false;
      if (socket.readyState < WebSocket.CLOSING) socket.close();
      if (reason !== undefined) this.ev.onKick(reason);
      else this.ev.onConnectFail(joined
        ? 'A comunicação com o servidor foi interrompida.'
        : 'Não foi possível entrar em ' + url.host);
    };
    // O servidor envia estados continuamente, mesmo com o jogador parado.
    // Também cobre uma conexão aberta que nunca recebeu INIT.
    const watchdog = window.setInterval(() => {
      if (performance.now() - lastMessage >= 15000) finish();
    }, 1000);
    socket.binaryType = 'arraybuffer';
    socket.onopen = () => {
      const w = new Writer();
      w.u8(C2S.HELLO).u8(PROTOCOL_VERSION).str(name);
      this.send(w.out());
    };
    socket.onclose = socket.onerror = () => finish();
    socket.onmessage = m => {
      if (this.ws !== socket) return;
      const r = new Reader(m.data as ArrayBuffer);
      const op = r.u8();
      if (op === S2C.KICK) {
        finish(r.str());
        return;
      }
      this.handle(r, op);
      if (this.connected) lastMessage = performance.now();
    };
  }

  /** Desiste da conexão sem avisar os eventos. */
  cancel(): void {
    const socket = this.ws;
    this.ws = null;
    this.connected = false;
    socket?.close();
  }

  send(b: Uint8Array): void { if (this.ws && this.ws.readyState === 1) this.ws.send(b); }

  // ---- C2S helpers --------------------------------------------------------
  sendInput(seq: number, keys: number, yaw: number, pitch: number, hotbarSlot: number): void {
    const w = new Writer();
    w.u8(C2S.INPUT).u32(seq).u8(keys).f32(yaw).f32(pitch).u8(hotbarSlot);
    this.send(w.out());
  }
  sendChat(text: string): void { const w = new Writer(); w.u8(C2S.CHAT).str(text); this.send(w.out()); }
  digStart(x: number, y: number, z: number): void { const w = new Writer(); w.u8(C2S.DIG_START).i32(x).i16(y).i32(z); this.send(w.out()); }
  digStop(): void { const w = new Writer(); w.u8(C2S.DIG_STOP); this.send(w.out()); }
  breakBlock(x: number, y: number, z: number): void { const w = new Writer(); w.u8(C2S.BREAK_BLOCK).i32(x).i16(y).i32(z); this.send(w.out()); }
  placeBlock(x: number, y: number, z: number, face: number): void { const w = new Writer(); w.u8(C2S.PLACE_BLOCK).i32(x).i16(y).i32(z).u8(face); this.send(w.out()); }
  useItem(x: number, y: number, z: number, face: number): void { const w = new Writer(); w.u8(C2S.USE_ITEM).i32(x).i16(y).i32(z).u8(face); this.send(w.out()); }
  useBlock(x: number, y: number, z: number): void { const w = new Writer(); w.u8(C2S.USE_BLOCK).i32(x).i16(y).i32(z); this.send(w.out()); }
  windowAction(seq: number, action: WindowAction): void { const w = new Writer(); w.u8(C2S.WINDOW_ACTION); msgWindowAction(w, seq, action); this.send(w.out()); }
  swapHands(): void { const w = new Writer(); w.u8(C2S.SWAP_HANDS); this.send(w.out()); }
  invClose(): void { const w = new Writer(); w.u8(C2S.INV_CLOSE); this.send(w.out()); }
  dropItem(count: number): void { const w = new Writer(); w.u8(C2S.DROP_ITEM).u8(count); this.send(w.out()); }
  /** Avisa que o braço golpeou, para os outros verem. */
  swing(): void { const w = new Writer(); w.u8(C2S.SWING); this.send(w.out()); }
  useStop(): void { const w = new Writer(); w.u8(C2S.USE_STOP); this.send(w.out()); }
  attack(id: number): void { const w = new Writer(); w.u8(C2S.ATTACK).u32(id); this.send(w.out()); }
  interactEntity(id: number): void { const w = new Writer(); w.u8(C2S.INTERACT_ENTITY).u32(id); this.send(w.out()); }
  respawn(): void { const w = new Writer(); w.u8(C2S.RESPAWN); this.send(w.out()); }
  setSettings(viewDist: number, touch: boolean): void { const w = new Writer(); w.u8(C2S.SET_SETTINGS).u8(viewDist).u8(touch ? 1 : 0); this.send(w.out()); }
  pickBlock(id: number): void { const w = new Writer(); w.u8(C2S.PICK_BLOCK).u16(id); this.send(w.out()); }
  flightToggle(): void { const w = new Writer(); w.u8(C2S.FLIGHT_TOGGLE); this.send(w.out()); }
  battleAction(action: number, duelId: number, turn: number): void {
    const w = new Writer(); w.u8(C2S.BATTLE_ACTION).u32(duelId).u16(turn).u8(action); this.send(w.out());
  }

  private handle(r: Reader, op: number): void {
    switch (op) {
      case S2C.INIT: {
        this.connected = true;
        this.ev.onInit({
          playerId: r.u32(), seed: r.u32(),
          spawnX: r.f32(), spawnY: r.f32(), spawnZ: r.f32(),
          gamemode: r.u8(), time: r.u32(), difficulty: r.u8(), motd: r.str(),
          health: r.u8(), hunger: r.u8(), saturation: r.u8(), xp: r.u16(), level: r.u16(),
          x: r.f32(), y: r.f32(), z: r.f32(), yaw: r.f32(), pitch: r.f32(),
          allowSelfModeChange: r.remaining > 0 && r.bool(),
          allowSelfTeleport: r.remaining > 0 && r.bool(),
          worldTheme: r.remaining > 0 && r.u8() === 1 ? 'pokemon' : 'classic',
        });
        break;
      }
      case S2C.CHUNK: {
        const cx = r.i32(), cz = r.i32();
        const biomes = r.bytes(256);
        const len = r.u32();
        this.ev.onChunk(cx, cz, decompressChunk(r.bytes(len), CHUNK_LEN), biomes);
        break;
      }
      case S2C.UNLOAD_CHUNK: this.ev.onUnload(r.i32(), r.i32()); break;
      case S2C.BLOCK_UPDATE: {
        const n = r.u16();
        const ups: [number, number, number, number][] = [];
        for (let i = 0; i < n; i++) ups.push([r.i32(), r.i16(), r.i32(), r.u16()]);
        this.ev.onBlockUpdate(ups);
        break;
      }
      case S2C.ENTITY_SPAWN: {
        this.ev.onEntitySpawn({
          id: r.u32(), kind: r.u16(), x: r.f32(), y: r.f32(), z: r.f32(),
          yaw: r.f32(), pitch: r.f32(), headYaw: 0, flags: 0, anim: 0,
          name: r.str(), itemId: r.u16(), itemCount: r.u8(), offhandId: r.remaining >= 2 ? r.u16() : 0,
        });
        break;
      }
      case S2C.ENTITY_DELTA: {
        const n = r.u16();
        const deltas = [];
        for (let i = 0; i < n; i++) {
          deltas.push({
            id: r.u32(), x: r.f32(), y: r.f32(), z: r.f32(),
            yaw: r.f32(), pitch: r.f32(), flags: r.u8(), anim: r.u8(), headYaw: r.f32(),
          });
        }
        this.ev.onEntityDelta(deltas);
        break;
      }
      case S2C.ENTITY_REMOVE: this.ev.onEntityRemove(r.u32(), r.remaining >= 4 ? r.u32() : 0); break;
      case S2C.PLAYER_STATE: {
        this.ev.onPlayerState({
          x: r.f32(), y: r.f32(), z: r.f32(), vx: r.f32(), vy: r.f32(), vz: r.f32(),
          health: r.u8(), hunger: r.u8(), saturation: r.u8(), oxygen: r.u16(),
          gamemode: r.u8(), seqAck: r.u32(),
          flying: r.remaining ? r.bool() : undefined,
          mountId: r.remaining >= 4 ? r.u32() : 0,
        });
        break;
      }
      case S2C.INVENTORY: {
        const inv: Stack[] = [];
        for (let i = 0; i < 36; i++) inv.push(r.stack());
        const armor: Stack[] = [];
        for (let i = 0; i < 4; i++) armor.push(r.stack());
        const offhand = r.stack();
        const cursor = r.stack();
        const craftGrid: Stack[] = [];
        for (let i = 0; i < 4; i++) craftGrid.push(r.stack());
        const craftResult = r.stack();
        const hotbarSlot = r.u8();
        this.ev.onInventory(inv, armor, offhand, cursor, craftGrid, craftResult, hotbarSlot);
        break;
      }
      case S2C.CONTAINER_OPEN: {
        const kind = r.u8(), x = r.i32(), y = r.i16(), z = r.i32();
        const n = r.u8();
        const slots: Stack[] = [];
        for (let i = 0; i < n; i++) slots.push(r.stack());
        this.ev.onContainerOpen(kind, x, y, z, slots);
        break;
      }
      case S2C.CONTAINER_UPDATE: {
        const n = r.u8();
        const slots: Stack[] = [];
        for (let i = 0; i < n; i++) slots.push(r.stack());
        this.ev.onContainerUpdate(slots);
        break;
      }
      case S2C.CONTAINER_CLOSE: r.u8(); this.ev.onContainerClose(); break;
      case S2C.WINDOW_ACK: this.ev.onWindowAck(r.u16()); break;
      case S2C.CHAT: {
        const text = r.str();
        const from = r.remaining ? { name: r.str(), text: r.str() } : undefined;
        this.ev.onChat(text, from?.name ? from : undefined, from?.name === '');
        break;
      }
      case S2C.WORLD_STATE: {
        this.ev.onWorldState(r.u32(), r.u8(), r.f32(), r.f32(), r.f32(), r.bool());
        break;
      }
      case S2C.SOUND: this.ev.onSound(r.str(), r.f32(), r.f32(), r.f32(), r.f32()); break;
      case S2C.PARTICLES: this.ev.onParticles(r.str(), r.f32(), r.f32(), r.f32(), r.u8(), r.u16()); break;
      case S2C.DIG_PROGRESS: this.ev.onDigProgress(r.i32(), r.i16(), r.i32(), r.u8()); break;
      case S2C.DIG_ABORT: this.ev.onDigAbort(r.i32(), r.i16(), r.i32()); break;
      case S2C.DAMAGE: {
        const amt = r.f32(), cause = r.str(), direction = r.remaining >= 4 ? r.f32() : NaN;
        this.ev.onDamage(amt, cause, Number.isNaN(direction) ? null : direction);
        break;
      }
      case S2C.HELD_ITEM: this.ev.onHeldItem(r.u32(), r.u16(), r.remaining >= 2 ? r.u16() : 0); break;
      case S2C.DEATH: this.ev.onDeath(r.str()); break;
      case S2C.RESPAWN_OK: this.ev.onRespawn(r.f32(), r.f32(), r.f32()); break;
      case S2C.PLAYER_LIST: {
        const n = r.u8(); const list = [];
        for (let i = 0; i < n; i++) list.push({ id: r.u32(), name: r.str(), gamemode: r.u8(), ping: r.u16(), op: r.bool() });
        this.ev.onPlayerList(list);
        break;
      }
      case S2C.EFFECT: {
        const eff = r.u8();
        if (eff === 10) this.ev.onFurnace(r.f32(), r.f32(), r.f32());
        else this.ev.onEffect(eff, r.u32());
        break;
      }
      case S2C.XP: this.ev.onXp(r.u16(), r.u16()); break;
      case S2C.MAP_DATA: { const cx = r.i32(), cz = r.i32(); r.bytes(256); void cx; void cz; break; }
      case S2C.SLEEP: r.u8(); break;
      case S2C.SET_GAMEMODE: r.u8(); break;
      case S2C.HELD_SLOT: this.ev.onHeldSlot(r.u8()); break;
      case S2C.BATTLE_STATE: {
        this.ev.onBattleState({
          duelId: r.u32(),
          allyKind: r.u16(), allyHp: r.u16(), allyMax: r.u16(),
          enemyId: r.u32(), enemyKind: r.u16(), enemyHp: r.u16(), enemyMax: r.u16(),
          specialLeft: r.u8(), turn: r.u16(), message: r.str(),
        });
        break;
      }
      case S2C.BATTLE_END: {
        this.ev.onBattleEnd({
          duelId: r.u32(), result: r.u8(), allyKind: r.u16(), allyEvolved: r.bool(),
          enemyKind: r.u16(), enemyEvolved: r.bool(),
          damage: r.u16(), allyHp: r.u16(), allyMax: r.u16(), enemyHp: r.u16(), enemyMax: r.u16(),
          message: r.str(),
        });
        break;
      }
    }
  }
}
