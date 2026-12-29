// GameServer: loop de 20 TPS, WebSocket autoritativo, streaming de chunks,
// interações de bloco, containers, comandos, autosave.

import { WebSocketServer, WebSocket } from 'ws';
import {
  C2S, S2C, Writer, Reader, PROTOCOL_VERSION, meleeAttack, receiveHit, knockback, type HitWindow,
  msgInit, msgChunk, msgBlockUpdate, msgEntitySpawn, msgEntityDelta,
  msgContainerOpen, msgContainerUpdate, msgWorldState,
  CHUNK_X, CHUNK_Y, CHUNK_Z, TICK_MS, DAY_LENGTH_TICKS, CRAFT2_SIZE,
  B, blockDef, isFluid, Stack, mkStack, emptyStack, isEmpty, itemDef,
  ITEM, RECIPES, FINISH_RECIPE, makeFinish, MOB, MOBS, capturable, capturedKind, raycast,
  smeltResult, FUEL_BURN_TICKS, REACH_DISTANCE, MAX_HUNGER, MAX_HEALTH,
  OXYGEN_MAX, oxygenForHud, stepBreathing, playerTerrainRadius, stepPlayer, moveRelative, isCollidable, isOpaque, feetInFluid,
  MOUNT_SEAT_OFFSET, PLAYER_SNEAK_EYE, mining, headInFluid, eatFood, gainXp,
  aabbOverlap, playerAABB, blockAABB, entityAABB, distanceToBox, isDoor, removeItems, type RangedWeapon,
  PLAYER_EYE, CHAT_RATE_LIMIT, CHAT_RATE_WINDOW_MS, MAX_MESSAGE_LEN,
  AUTOSAVE_INTERVAL_MS, addToSlots, NETHER_X, NETHER_SCALE, isNetherX,
} from '@blocaria/shared';
import { circuitBlock, refreshCircuit } from './circuit.js';
import { ChunkManager } from './chunks.js';
import { EntityManager, Entity, makeArrow, makeEntity, makeItemDrop, makeXpOrb } from './entities.js';
import { ServerPlayer, newPlayer, GM, heldItem, updateCraftResult, takeCraftResult, giveItem, applyArmor } from './player.js';
import { loadConfig, ServerConfig } from './config.js';
import { WorldDb } from './db.js';
import { runCommand } from './commands.js';
import { compressChunk } from '@blocaria/shared';

interface ChestData { slots: Stack[] }
interface FurnaceData { slots: Stack[]; burnTicks: number; cookTicks: number; burnTotal: number }
interface Position { x: number; y: number; z: number }

const BLOCK_FACE_OFFSETS = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0]] as const;

function validPosition(x: number, y: number, z: number): boolean {
  const limit = CHUNK_X * 32760;
  return x >= -limit && x <= NETHER_X + limit && z >= -limit && z <= limit && Math.abs(y) <= 1_000_000;
}

const MOUNT_REACH = 5;

function isMountable(entity: Entity): boolean {
  return !entity.dead && (entity.kind === MOB.PIRRE || entity.kind === MOB.BRASILHA);
}

function isNearMount(p: ServerPlayer, mount: Entity): boolean {
  return isNetherX(Math.floor(p.x)) === isNetherX(Math.floor(mount.x)) &&
    Math.hypot(p.x - mount.x, p.y - mount.y, p.z - mount.z) <= MOUNT_REACH;
}

interface SpawnWorld {
  getSync(cx: number, cz: number): unknown;
  getBlock(x: number, y: number, z: number): number;
  setBlock(x: number, y: number, z: number, block: number): unknown;
}

export function findInitialSpawn(world: SpawnWorld): { x: number; y: number; z: number } {
  const origin = 8;
  const surfaces = new Map<string, { y: number; dry: boolean }>();
  const surface = (x: number, z: number) => {
    const key = `${x},${z}`;
    const cached = surfaces.get(key);
    if (cached) return cached;
    world.getSync(Math.floor(x / 16), Math.floor(z / 16));
    let y = CHUNK_Y;
    let block = B.AIR as number;
    while (y > 1) {
      block = world.getBlock(x, y - 1, z);
      if (isCollidable(block) || isFluid(block)) break;
      y--;
    }
    const dry = y > 1 && y + 2 <= CHUNK_Y && isCollidable(block) &&
      !isFluid(block) && block !== B.CACTO && !(block >= B.LOG_TRAU && block <= B.LEAVES_SALIX);
    const column = { y, dry };
    surfaces.set(key, column);
    return column;
  };

  const open = (x: number, y: number, z: number, radius: number): boolean => {
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const neighbor = surface(x + dx, z + dz);
        if (!neighbor.dry || neighbor.y < y - 1 || neighbor.y > y) return false;
      }
    }
    return true;
  };

  let compact: { x: number; y: number; z: number } | undefined;
  for (let radius = 0; radius <= 48; radius++) {
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
        const x = origin + dx, z = origin + dz;
        const { y, dry } = surface(x, z);
        if (!dry) continue;
        if (!open(x, y, z, 1)) continue;
        const candidate = { x: x + 0.5, y, z: z + 0.5 };
        compact ??= candidate;
        if (open(x, y, z, 2)) return candidate;
      }
    }
  }
  if (compact) return compact;

  // Um oceano sem terreno próximo ganha uma pequena base acima da superfície.
  let floor = 1;
  for (let z = origin - 2; z <= origin + 2; z++) {
    for (let x = origin - 2; x <= origin + 2; x++) floor = Math.max(floor, surface(x, z).y);
  }
  floor = Math.min(floor, CHUNK_Y - 3);
  for (let z = origin - 2; z <= origin + 2; z++) {
    for (let x = origin - 2; x <= origin + 2; x++) {
      world.setBlock(x, floor, z, B.STONE);
      world.setBlock(x, floor + 1, z, B.AIR);
      world.setBlock(x, floor + 2, z, B.AIR);
    }
  }
  return { x: origin + 0.5, y: floor + 1, z: origin + 0.5 };
}

export class GameServer {
  cfg!: ServerConfig;
  db = new WorldDb();
  world!: ChunkManager;
  ents!: EntityManager;
  wss!: WebSocketServer;
  playerMap = new Map<number, ServerPlayer>();
  sockets = new Set<WebSocket>();
  nameIndex = new Map<string, number>();
  banned = new Set<string>();
  ops = new Set<string>();

  tick = 0;
  worldTime = 6000; // começa ~manhã
  weather = 0;      // 0 limpo, 1 chuva, 2 neve (por bioma)
  weatherTimer = 6000;
  spawn = { x: 0, y: 80, z: 0 };
  difficulty: 0 | 1 | 2 | 3 = 2;
  sleeping = false;
  lastAutosave = 0;
  chests = new Map<number, ChestData>();
  furnaces = new Map<number, FurnaceData>();
  rng = Math.random;
  playerColor = 0;
  private readonly weaponReadyAt = new WeakMap<ServerPlayer, number>();
  private readonly attackStart = new WeakMap<ServerPlayer, { id: number; tick: number }>();
  private readonly hitWindows = new WeakMap<ServerPlayer, HitWindow>();

  async start(): Promise<void> {
    this.cfg = loadConfig(process.cwd());
    this.difficulty = { pacifico: 0, facil: 1, normal: 2, dificil: 3 }[this.cfg.difficulty] as 0 | 1 | 2 | 3;
    await this.db.open(this.cfg.worldDir);
    const workerFile = new URL('./genworker.js', import.meta.url).pathname;
    this.world = new ChunkManager(this.cfg.seed, this.db, workerFile);
    this.ents = new EntityManager(this.world, this);

    const savedSpawn = this.db.getMeta('spawn');
    const previous = savedSpawn ? JSON.parse(savedSpawn) : null;
    // Só a entrada automática antiga da seed padrão ficava encostada na parede.
    // /setspawn usa coordenadas inteiras. Não mover posições salvas de jogadores.
    const oldDefault = this.cfg.seed === 1337 && previous?.x === -7.5 &&
      previous.y === 59 && previous.z === -7.5;
    this.spawn = previous && !oldDefault ? previous : findInitialSpawn(this.world);
    this.world.getSync(Math.floor(this.spawn.x / 16), Math.floor(this.spawn.z / 16));
    const t = this.db.getMeta('time');
    if (t) this.worldTime = parseInt(t, 10);
    const w = this.db.getMeta('weather');
    if (w) this.weather = parseInt(w, 10);
    const bn = this.db.getMeta('banned'); if (bn) this.banned = new Set(JSON.parse(bn));
    const op = this.db.getMeta('ops'); if (op) this.ops = new Set(JSON.parse(op));

    // restaurar entidades persistidas
    for (const r of this.db.loadEntities()) {
      try {
        const d = JSON.parse(r.json);
        const e = makeEntity(d.kind, d.x, d.y, d.z);
        e.yaw = d.yaw ?? 0; e.health = d.health ?? e.health;
        e.tameOwner = d.tameOwner; e.sheared = d.sheared; e.isBaby = d.isBaby;
        this.ents.add(e);
      } catch { /* ignora */ }
    }

    this.wss = new WebSocketServer({ port: this.cfg.port });
    this.wss.on('connection', (ws) => this.onConnection(ws));
    console.log(`[blocaria] servidor na porta ${this.cfg.port} (seed ${this.cfg.seed})`);

    setInterval(() => {
      const t = Date.now();
      for (const p of this.playerMap.values()) {
        try {
          (p.ws as unknown as { _pt?: number })._pt = t;
          (p.ws as unknown as { ping(): void }).ping();
        } catch { /* ignore */ }
      }
    }, 5000);

    const perfOn = !!process.env.BLOCARIA_PERF;
    let tickMsSum = 0, tickMsMax = 0, tickN = 0;
    const loop = () => {
      const t0 = Date.now();
      this.doTick();
      const spent = Date.now() - t0;
      if (perfOn) {
        tickMsSum += spent; if (spent > tickMsMax) tickMsMax = spent; tickN++;
        if (tickN % 200 === 0) {
          console.log(`[perf] tick avg=${(tickMsSum / tickN).toFixed(2)}ms max=${tickMsMax}ms chunks=${this.world.loadedCount()} ents=${this.ents.entities.size}`);
          tickMsSum = 0; tickMsMax = 0; tickN = 0;
        }
      }
      const wait = Math.max(1, TICK_MS - spent);
      setTimeout(loop, wait);
    };
    loop();

    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  shutdown(): void {
    console.log('[blocaria] salvando e saindo...');
    this.saveAll();
    for (const p of this.playerMap.values()) this.kick(p, 'Servidor fechado');
    this.world.dispose();
    this.db.close();
    process.exit(0);
  }

  saveAll(): void {
    this.world.saveAll();
    for (const p of this.playerMap.values()) this.persistPlayer(p);
    const rows: Array<{ id: number; json: string }> = [];
    for (const e of this.ents.entities.values()) {
      if (e.def && !e.dead) {
        rows.push({ id: e.id, json: JSON.stringify({ kind: e.kind, x: e.x, y: e.y, z: e.z, yaw: e.yaw, health: e.health, tameOwner: e.tameOwner, sheared: e.sheared, isBaby: e.isBaby }) });
      }
    }
    this.db.saveEntities(rows);
    this.db.setMeta('time', String(this.worldTime));
    this.db.setMeta('weather', String(this.weather));
    this.db.setMeta('spawn', JSON.stringify(this.spawn));
    this.db.setMeta('banned', JSON.stringify([...this.banned]));
    this.db.setMeta('ops', JSON.stringify([...this.ops]));
    // chests/furnaces
    for (const [k, c] of this.chests) this.db.setMeta(`chest_${k}`, JSON.stringify(c.slots));
    for (const [k, f] of this.furnaces) this.db.setMeta(`furn_${k}`, JSON.stringify(f));
  }

  // ---- conexão ------------------------------------------------------------

  private onConnection(ws: WebSocket): void {
    this.sockets.add(ws);
    let player: ServerPlayer | null = null;
    ws.binaryType = 'arraybuffer';
    ws.on('message', (data: ArrayBuffer | Buffer) => {
      const buf = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      try {
        const r = new Reader(buf);
        const op = r.u8();
        if (!player) {
          if (op === C2S.HELLO) player = this.onHello(ws, r);
          return;
        }
        this.onPacket(player, op, r);
      } catch (e) {
        console.error(`packet error op=${buf[0]?.toString(16)} len=${buf.byteLength}`, e);
      }
    });
    ws.on('close', () => {
      this.sockets.delete(ws);
      if (player) this.onLeave(player);
    });
    ws.on('pong', () => {
      if (player) {
        const t = (ws as unknown as { _pt?: number })._pt;
        if (t) player.ping = Date.now() - t;
      }
    });
    ws.on('error', () => { /* ignore */ });
  }

  private onHello(ws: WebSocket, r: Reader): ServerPlayer | null {
    const version = r.u8();
    const name = r.str().slice(0, 24);
    if (version !== PROTOCOL_VERSION || !name) { ws.close(); return null; }
    const low = name.toLowerCase();
    if (this.banned.has(low)) {
      this.send(ws, S2C.KICK, (w) => w.str('Você está banido.'));
      ws.close();
      return null;
    }
    if (this.playerMap.size >= this.cfg.maxPlayers) {
      this.send(ws, S2C.KICK, (w) => w.str('Servidor cheio.'));
      ws.close();
      return null;
    }
    // reconexão com mesmo nome: derruba sessão anterior
    const oldId = this.nameIndex.get(low);
    if (oldId !== undefined) {
      const old = this.playerMap.get(oldId);
      if (old) this.kick(old, 'Reconectado em outra sessão');
    }

    const p = newPlayer(this.allocId(), ws, name);
    p.op = this.ops.has(low);
    if (this.ops.size === 0) { // primeiro jogador vira op para bootstrap de permissões
      this.ops.add(low);
      p.op = true;
      this.db.setMeta('ops', JSON.stringify([...this.ops]));
    }
    const retained: Stack[] = [];
    let needsSpawn = true;
    const saved = this.db.loadPlayer(low);
    if (saved) {
      try {
        const d = JSON.parse(saved);
        p.x = d.x; p.y = d.y; p.z = d.z; p.yaw = d.yaw ?? 0; p.pitch = d.pitch ?? 0;
        needsSpawn = !validPosition(p.x, p.y, p.z);
        p.health = d.health ?? p.health; p.hunger = d.hunger ?? p.hunger;
        p.saturation = d.saturation ?? 5; p.xp = d.xp ?? 0; p.level = d.level ?? 0;
        p.gamemode = d.gamemode ?? 0;
        p.inventory = (d.inventory ?? []).map((s: Stack | null) => s ?? emptyStack());
        while (p.inventory.length < 36) p.inventory.push(emptyStack());
        p.armor = (d.armor ?? []).map((s: Stack | null) => s ?? emptyStack());
        while (p.armor.length < 4) p.armor.push(emptyStack());
        p.offhand = d.offhand ?? emptyStack();
        if (!isEmpty(d.cursorItem)) retained.push(d.cursorItem);
        if (Array.isArray(d.craftGrid)) retained.push(...d.craftGrid.filter((s: Stack | null) => !isEmpty(s)));
        if (d.bedX !== undefined) { p.bedX = d.bedX; p.bedY = d.bedY; p.bedZ = d.bedZ; }
        if (p.health <= 0) {
          p.health = 20; p.hunger = 20; p.saturation = 5;
          needsSpawn = true;
        }
      } catch { /* spawn padrão */ }
    }
    if (needsSpawn) {
      const arrival = this.respawnPosition(p);
      p.x = arrival.x; p.y = arrival.y; p.z = arrival.z;
    }
    this.loadTerrain(p.x, p.z, p.body.width / 2);
    p.body.x = p.x; p.body.y = p.y; p.body.z = p.z;
    p.spawnX = this.spawn.x; p.spawnY = this.spawn.y; p.spawnZ = this.spawn.z;
    p.body.noClip = p.gamemode === GM.ESPECTADOR;
    p.body.flying = p.gamemode === GM.CRIATIVO;
    p.viewDist = Math.min(this.cfg.viewDistance, 12);

    this.playerMap.set(p.id, p);
    this.nameIndex.set(low, p.id);
    this.returnItems(p, retained);

    this.send(p, S2C.INIT, (w) => msgInit(w, {
      playerId: p.id, seed: this.cfg.seed, allowSelfModeChange: this.cfg.allowSelfModeChange === true,
      spawnX: this.spawn.x, spawnY: this.spawn.y, spawnZ: this.spawn.z,
      gamemode: p.gamemode, time: this.worldTime, difficulty: this.difficulty, motd: this.cfg.motd,
      health: p.health, hunger: p.hunger, saturation: p.saturation, xp: p.xp, level: p.level,
      posX: p.x, posY: p.y, posZ: p.z, yaw: p.yaw, pitch: p.pitch,
    }));
    this.sendInventory(p);
    this.broadcastChat(`<yellow>${name} entrou no jogo</yellow>`);
    this.sendWorldState(p);
    return p;
  }

  private onLeave(p: ServerPlayer): void {
    if (this.playerMap.get(p.id) !== p) return;
    this.dismountPlayer(p);
    this.persistPlayer(p);
    this.playerMap.delete(p.id);
    this.nameIndex.delete(p.name.toLowerCase());
    this.broadcastChat(`<yellow>${p.name} saiu do jogo</yellow>`);
  }

  allocId(): number {
    // ids de jogadores ocupam faixa alta; entidades alocam por entities.ts
    let id = 1_000_000 + Math.floor(Math.random() * 1_000_000);
    while (this.playerMap.has(id)) id++;
    return id;
  }

  persistPlayer(p: ServerPlayer): void {
    this.db.savePlayer(p.name.toLowerCase(), JSON.stringify({
      x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch,
      health: p.health, hunger: p.hunger, saturation: p.saturation,
      xp: p.xp, level: p.level, gamemode: p.gamemode,
      inventory: p.inventory, armor: p.armor, offhand: p.offhand,
      cursorItem: p.cursorItem, craftGrid: p.craftGrid,
      bedX: p.bedX, bedY: p.bedY, bedZ: p.bedZ,
    }));
  }

  // ---- loop de tick ---------------------------------------------------------

  private doTick(): void {
    this.tick++;
    this.worldTime = (this.worldTime + 1) % DAY_LENGTH_TICKS;
    this.world.tick(this.tick);
    this.world.drainQueues((x, y, z, id) => {
      this.world.setBlock(x, y, z, id);
      this.broadcastBlock(x, y, z, id);
    });

    // clima
    if (--this.weatherTimer <= 0) {
      this.weatherTimer = 20 * 60 * 5;
      this.weather = this.rng() < 0.35 ? 1 : 0;
      this.broadcastWorldState();
    }

    // sono coletivo
    const awake = [...this.playerMap.values()].filter(p => !p.dead);
    if (awake.length > 0 && awake.every(p => p.sleeping) && !this.isDay()) {
      this.worldTime = 0; // vira dia
      this.broadcastChat('<gray>A noite passou...</gray>');
      for (const p of awake) p.sleeping = false;
      this.broadcastWorldState();
    }

    for (const p of this.playerMap.values()) this.tickPlayer(p);
    this.ents.tick(this.tick);
    this.ents.trySpawn(this.tick);
    this.tickFurnaces();

    // snapshots 20 Hz
    this.sendSnapshots();

    if (this.tick - this.lastAutosave > AUTOSAVE_INTERVAL_MS / TICK_MS) {
      this.lastAutosave = this.tick;
      this.saveAll();
    }
  }

  isDay(): boolean {
    // 0..12000 dia, 12000..24000 noite (aprox.)
    const t = this.worldTime;
    return t < 13000 || t > 23000;
  }

  // ---- jogadores ------------------------------------------------------------

  players(): ServerPlayer[] { return [...this.playerMap.values()]; }

  mountPlayer(p: ServerPlayer, id: number): string {
    if (this.playerMap.get(p.id) !== p || p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) {
      return 'Você não pode montar agora.';
    }
    if (p.mountId !== undefined) return 'Você já está montado.';
    const mount = this.ents.byId(id);
    if (!mount || !isMountable(mount) || !isNearMount(p, mount)) {
      return 'Aproxime-se a até 5 blocos de uma criatura voadora que possa ser montada.';
    }
    if (mount.riderId !== undefined) return 'Essa criatura já está montada.';

    const b = p.body;
    const half = b.width / 2;
    const top = mount.y + MOUNT_SEAT_OFFSET + b.height;
    for (let y = Math.floor(mount.y); y < Math.ceil(top); y++) {
      for (let z = Math.floor(mount.z - half); z < Math.ceil(mount.z + half); z++) {
        for (let x = Math.floor(mount.x - half); x < Math.ceil(mount.x + half); x++) {
          if (isCollidable(this.world.getBlock(x, y, z))) return 'Não há espaço para montar aqui.';
        }
      }
    }

    p.mountId = mount.id;
    mount.riderId = p.id;
    p.flightBeforeMount = b.flying;
    b.flying = true;
    p.fallStartY = undefined;
    p.x = b.x = mount.x;
    p.y = b.y = mount.y + MOUNT_SEAT_OFFSET;
    p.z = b.z = mount.z;
    p.vx = b.vx = 0;
    p.vy = b.vy = 0;
    p.vz = b.vz = 0;
    b.onGround = false;
    this.syncMount(p, mount);
    return 'Montaria pronta.';
  }

  dismountPlayer(p: ServerPlayer): boolean {
    if (p.mountId === undefined) return false;
    const mount = this.ents.byId(p.mountId);
    if (mount?.riderId === p.id) {
      mount.riderId = undefined;
      mount.aiState = 'idle';
      mount.targetId = undefined;
      mount.provokeTime = 0;
      mount.path = undefined;
      mount.anim = 0;
    }
    p.mountId = undefined;
    p.body.flying = p.gamemode === GM.CRIATIVO && p.flightBeforeMount === true;
    p.flightBeforeMount = undefined;
    p.fallStartY = undefined;
    return true;
  }

  private activeMount(p: ServerPlayer): Entity | undefined {
    if (p.mountId === undefined) return undefined;
    const mount = this.ents.byId(p.mountId);
    if (!p.dead && !p.sleeping && p.gamemode !== GM.ESPECTADOR &&
        mount?.riderId === p.id && isMountable(mount) && isNearMount(p, mount)) return mount;
    this.dismountPlayer(p);
    return undefined;
  }

  private syncMount(p: ServerPlayer, mount: Entity): void {
    mount.x = mount.body.x = p.x;
    mount.y = mount.body.y = p.y - MOUNT_SEAT_OFFSET;
    mount.z = mount.body.z = p.z;
    mount.vx = mount.body.vx = p.vx;
    mount.vy = mount.body.vy = p.vy;
    mount.vz = mount.body.vz = p.vz;
    mount.yaw = mount.headYaw = p.yaw;
    mount.body.onGround = p.body.onGround;
    mount.anim = Math.hypot(p.vx, p.vy, p.vz) > 0.1 ? 1 : 0;
  }

  private tickPlayer(p: ServerPlayer): void {
    const mount = this.activeMount(p);
    if (p.dead) return;
    this.trackWeapon(p);
    if (p.eating) this.tickEating(p);
    const b = p.body;
    b.flying = !!mount || (p.gamemode === GM.CRIATIVO && b.flying);
    b.noClip = p.gamemode === GM.ESPECTADOR;

    const beforeY = b.y;
    // O cache pode ter descartado chunks que o cliente ainda tem em memória.
    this.loadTerrain(b.x, b.z, playerTerrainRadius(b));

    const step = stepPlayer(b, { keys: p.keys, yaw: p.yaw, hunger: p.hunger,
      mounted: !!mount, creative: p.gamemode === GM.CRIATIVO }, this.ents.getBlock);
    Object.assign(b, step.body);
    p.sneaking = step.sneaking;
    p.sprinting = step.sprinting;
    p.x = b.x; p.y = b.y; p.z = b.z;

    // validação anti-cheat básica de velocidade
    const hSpeed = Math.hypot(p.vx, p.vz);
    if (p.gamemode === GM.SOBREVIVENCIA && hSpeed > 30) {
      b.vx = 0; b.vz = 0;
    }
    p.vx = b.vx; p.vy = b.vy; p.vz = b.vz;
    if (mount) {
      if (isNearMount(p, mount)) this.syncMount(p, mount);
      else this.dismountPlayer(p);
    }

    if (p.gamemode === GM.SOBREVIVENCIA) this.tickSurvival(p);

    if (p.dead) return;
    if (mount || b.flying || b.noClip || b.onLadder || b.inWater || feetInFluid(this.ents.getBlock, b) === 'water') {
      p.fallStartY = undefined;
    } else if (b.onGround) {
      const distance = (p.fallStartY ?? beforeY) - p.y;
      p.fallStartY = undefined;
      const damage = Math.floor(distance - 3);
      if (damage > 0) this.damagePlayer(p, damage, 'queda');
    } else {
      p.fallStartY = Math.max(p.fallStartY ?? beforeY, p.y);
    }
    if (p.dead) return;

    // dig progress
    if (p.digPos) this.tickDig(p);

    // portal: 1,5s dentro do bloco teleporta (cooldown negativo pós-viagem)
    const fx = Math.floor(p.x), fy = Math.floor(p.y), fz = Math.floor(p.z);
    const inPortal = this.world.getBlock(fx, fy, fz) === B.PORTAL || this.world.getBlock(fx, fy + 1, fz) === B.PORTAL;
    p.portalT = inPortal ? p.portalT + 1 : 0;
    if (p.portalT >= 30) this.teleportPortal(p);

    // borda do mundo: respawn no teto
    if (p.y < -30) this.damagePlayer(p, 1000, 'void');
  }

  private tickSurvival(p: ServerPlayer): void {
    // fome/saturação
    const moving = Math.hypot(p.vx, p.vz) > 0.1;
    if (moving && p.sprinting && this.tick % 20 === 0) {
      p.saturation = Math.max(0, p.saturation - 0.1);
      if (p.saturation <= 0 && p.hunger > 0) p.hunger = Math.max(0, p.hunger - 0.05);
    }
    if (p.hunger >= 18 && p.health < MAX_HEALTH && this.tick % 40 === 0) {
      p.health = Math.min(MAX_HEALTH, p.health + 1);
      p.saturation = Math.max(0, p.saturation - 0.6);
    }
    if (p.hunger <= 0 && this.tick % 40 === 0) this.damagePlayer(p, 1, 'fome');

    // afogamento
    const eye = p.y + (p.sneaking ? PLAYER_SNEAK_EYE : PLAYER_EYE);
    const headY = Math.floor(eye);
    const inWaterHead = isFluid(this.world.getBlock(Math.floor(p.x), headY, Math.floor(p.z))) === 'water';
    const breath = stepBreathing(p, inWaterHead);
    p.oxygen = breath.oxygen;
    p.drowningTicks = breath.drowningTicks;
    if (breath.damage) this.damagePlayer(p, breath.damage, 'afogamento');

    // lava
    const feetFluid = isFluid(this.world.getBlock(Math.floor(p.x), Math.floor(p.y + 0.2), Math.floor(p.z)));
    if (feetFluid === 'lava' && this.tick % 10 === 0) this.damagePlayer(p, 4, 'lava');

    if (this.tick % 10 === 0) {
      // Bordas tocadas pela cabeça e blocos transparentes não sufocam.
      const x = Math.floor(p.x), z = Math.floor(p.z);
      const low = this.world.getBlock(x, Math.floor(eye - 0.05), z);
      const high = this.world.getBlock(x, Math.floor(eye + 0.05), z);
      if (isCollidable(low) && isOpaque(low) && isCollidable(high) && isOpaque(high)) {
        this.damagePlayer(p, 1, 'sufocamento');
      }
    }
    // cacto
    for (let dy = 0; dy < 2; dy++) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (this.world.getBlock(Math.floor(p.x + dx * 0.6), Math.floor(p.y + dy), Math.floor(p.z + dz * 0.6)) === B.CACTO) {
          if (this.tick % 10 === 0) this.damagePlayer(p, 1, 'cacto');
        }
      }
    }
  }

  damagePlayer(p: ServerPlayer, dmg: number, cause: string, fromId = -1): boolean {
    if (p.dead || p.gamemode !== GM.SOBREVIVENCIA) return false;
    if (fromId >= 0) {
      const hit = receiveHit(this.hitWindows.get(p), this.tick, dmg);
      if (!hit.damage) return false;
      this.hitWindows.set(p, hit.window);
      dmg = hit.damage;
      p.lastAttackerId = fromId;
      const from = this.playerMap.get(fromId) ?? this.ents.byId(fromId);
      if (from) {
        const push = knockback(p, from);
        p.body.vx += push.x; p.body.vz += push.z; p.body.vy += push.y;
      }
    }
    const real = cause === 'queda' || cause === 'fome' || cause === 'afogamento' ? dmg : applyArmor(p, dmg);
    p.health -= real;
    this.send(p, S2C.DAMAGE, (w) => w.f32(real).str(cause));
    this.sendSoundAt(p.x, p.y, p.z, 'hurt', 0.7);
    if (p.health <= 0) {
      p.health = 0;
      p.dead = true;
      p.eating = undefined;
      this.dismountPlayer(p);
      this.dropInventory(p);
      this.broadcastChat(`${p.name} morreu (${cause})`);
      this.send(p, S2C.DEATH, (w) => w.str(cause));
    }
    return true;
  }

  private dropInventory(p: ServerPlayer): void {
    for (const s of [...p.inventory, ...p.armor, p.offhand, ...this.takeTemporaryItems(p)]) {
      if (!isEmpty(s)) {
        const e = makeItemDrop(p.x, p.y + 0.5, p.z, s);
        this.ents.add(e);
      }
    }
    p.inventory = p.inventory.map(() => emptyStack());
    p.armor = p.armor.map(() => emptyStack());
    p.offhand = emptyStack();
    const orbs = Math.min(5, Math.ceil(p.level / 2));
    for (let i = 0; i < orbs; i++) this.ents.add(makeXpOrb(p.x, p.y + 0.5, p.z, 3));
    p.xp = 0; p.level = 0;
    this.sendXp(p);
  }

  respawn(p: ServerPlayer): void {
    if (!p.dead) return;
    const arrival = this.respawnPosition(p);
    p.dead = false;
    this.hitWindows.delete(p);
    this.attackStart.delete(p);
    p.health = MAX_HEALTH;
    p.hunger = MAX_HUNGER;
    p.saturation = 5;
    p.oxygen = OXYGEN_MAX;
    p.drowningTicks = 0;
    this.relocatePlayer(p, arrival);
    this.sendInventory(p);
  }

  private loadTerrain(x: number, z: number, radius: number): void {
    if (!validPosition(x, 0, z) || !Number.isFinite(radius)) return;
    for (let cz = Math.floor((z - radius) / CHUNK_Z); cz <= Math.floor((z + radius) / CHUNK_Z); cz++) {
      for (let cx = Math.floor((x - radius) / CHUNK_X); cx <= Math.floor((x + radius) / CHUNK_X); cx++) {
        if (!this.world.get(cx, cz)) this.world.getSync(cx, cz);
      }
    }
  }

  private clearArrival(p: ServerPlayer, { x, y, z }: Position): boolean {
    const half = p.body.width / 2;
    for (let by = Math.floor(y); by < Math.ceil(y + p.body.height); by++) {
      for (let bz = Math.floor(z - half); bz < Math.ceil(z + half); bz++) {
        for (let bx = Math.floor(x - half); bx < Math.ceil(x + half); bx++) {
          const id = this.world.getBlock(bx, by, bz);
          if (isCollidable(id) || isFluid(id)) return false;
        }
      }
    }
    return true;
  }

  private nearbyStandingSpot(p: ServerPlayer, x: number, y: number, z: number): Position | undefined {
    this.loadTerrain(x, z, 4);
    for (let r = 0; r <= 3; r++) {
      for (const dy of [0, 1, -1, 2, -2, 3, -3]) {
        for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const spot = { x: Math.floor(x) + dx + 0.5, y: Math.floor(y) + dy, z: Math.floor(z) + dz + 0.5 };
          if (isNetherX(spot.x) !== isNetherX(x) || spot.y <= 0 || spot.y + p.body.height > CHUNK_Y) continue;
          const floor = this.world.getBlock(Math.floor(spot.x), spot.y - 1, Math.floor(spot.z));
          if (isCollidable(floor) && floor !== B.CACTO && this.clearArrival(p, spot)) return spot;
        }
      }
    }
  }

  private respawnPosition(p: ServerPlayer): Position {
    if (p.bedX !== undefined && p.bedY !== undefined && p.bedZ !== undefined &&
        validPosition(p.bedX, p.bedY, p.bedZ)) {
      this.loadTerrain(p.bedX + 0.5, p.bedZ + 0.5, p.body.width / 2);
      if (this.world.getBlock(p.bedX, p.bedY, p.bedZ) === B.BED) {
        const bed = this.nearbyStandingSpot(p, p.bedX, p.bedY + 1, p.bedZ);
        if (bed) return bed;
      }
    }
    const { x, y, z } = this.spawn;
    return (validPosition(x, y, z) ? this.nearbyStandingSpot(p, x, y, z) : undefined) ?? findInitialSpawn(this.world);
  }

  teleportPlayer(p: ServerPlayer, x: number, y: number, z: number): boolean {
    if (p.dead || !validPosition(x, y, z) || y < 0) return false;
    this.loadTerrain(x, z, p.body.width / 2);
    const requested = { x, y, z };
    const arrival = p.body.noClip || this.clearArrival(p, requested) ? requested : this.nearbyStandingSpot(p, x, y, z);
    if (!arrival) return false;
    this.relocatePlayer(p, arrival);
    return true;
  }

  private relocatePlayer(p: ServerPlayer, { x, y, z }: Position, portalCooldown = 0): void {
    this.dismountPlayer(p);
    this.loadTerrain(x, z, p.body.width / 2);
    const b = p.body;
    p.x = b.x = x; p.y = b.y = y; p.z = b.z = z;
    p.vx = b.vx = 0; p.vy = b.vy = 0; p.vz = b.vz = 0;
    b.onGround = b.inWater = b.wasInWater = b.onLadder = false;
    p.fallStartY = undefined;
    p.digPos = undefined;
    p.portalT = portalCooldown;
    p.eating = undefined;
    p.sentChunks.clear();
    this.chunkScan.delete(p);
    this.send(p, S2C.RESPAWN_OK, (w) => { w.f32(x).f32(y).f32(z); });
  }

  // ---- pacotes do cliente ----------------------------------------------------

  private onPacket(p: ServerPlayer, op: number, r: Reader): void {
    switch (op) {
      case C2S.INPUT: {
        const seq = r.u32();
        const keys = r.u8(), yaw = r.f32(), pitch = r.f32();
        const hotbarSlot = r.u8() % 9;
        if (!Number.isFinite(yaw) || !Number.isFinite(pitch)) break;
        p.keys = keys;
        p.yaw = yaw; p.pitch = pitch;
        p.seqAck = seq;
        p.hotbarSlot = hotbarSlot;
        if (p.eating && p.eating.slot !== hotbarSlot) p.eating = undefined;
        this.trackWeapon(p);
        break;
      }
      case C2S.DIG_START: {
        const x = r.i32(), y = r.i16(), z = r.i32();
        if (p.dead || p.sleeping || p.gamemode !== GM.SOBREVIVENCIA || !this.canReachBlock(p, x, y, z)) break;
        this.loadTerrain(x, z, 0);
        p.digPos = [x, y, z, this.world.getBlock(x, y, z)];
        p.digProgress = 0;
        break;
      }
      case C2S.DIG_STOP:
        p.digPos = undefined;
        break;
      case C2S.BREAK_BLOCK: {
        if (p.dead || p.sleeping || p.gamemode !== GM.CRIATIVO || this.tick < p.digReadyAt) break;
        const x = r.i32(), y = r.i16(), z = r.i32();
        if (!this.canReachBlock(p, x, y, z)) break;
        const id = this.world.getBlock(x, y, z);
        const result = mining(id, heldItem(p).id, { onGround: true, submerged: false, creative: true });
        if (!Number.isFinite(result.ticks)) break;
        this.breakBlock(x, y, z, p, result.harvest);
        p.digReadyAt = this.tick + result.delay;
        break;
      }
      case C2S.PLACE_BLOCK: {
        const x = r.i32(), y = r.i16(), z = r.i32(), face = r.u8();
        this.placeBlock(p, x, y, z, face);
        break;
      }
      case C2S.USE_STOP:
        p.eating = undefined;
        break;
      case C2S.USE_ITEM: {
        this.useItem(p, r.i32(), r.i16(), r.i32(), r.u8());
        break;
      }
      case C2S.CHAT: {
        const text = r.str().slice(0, MAX_MESSAGE_LEN);
        this.onChat(p, text);
        break;
      }
      case C2S.INV_CLICK: this.onInvClick(p, r); break;
      case C2S.INV_CLOSE: {
        this.returnItems(p, this.takeTemporaryItems(p));
        this.sendInventory(p);
        break;
      }
      case C2S.DROP_ITEM: {
        const s = heldItem(p);
        if (!isEmpty(s)) {
          const drop = mkStack(s.id, r.u8() || 1, s.durability);
          const real = Math.min(drop.count, s.count);
          drop.count = real;
          s.count -= real;
          if (s.count <= 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
          const e = makeItemDrop(p.x, p.y + 1.4, p.z, drop);
          const dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw);
          e.body.vx = dx * 4; e.body.vz = dz * 4; e.body.vy = 2;
          this.ents.add(e);
          this.sendInventory(p);
        }
        break;
      }
      case C2S.ATTACK: {
        const targetId = r.u32();
        this.attackEntity(p, targetId);
        break;
      }
      case C2S.INTERACT_ENTITY: {
        const targetId = r.u32();
        this.interactEntity(p, targetId);
        break;
      }
      case C2S.RESPAWN: this.respawn(p); break;
      case C2S.USE_BLOCK: {
        const x = r.i32(), y = r.i16(), z = r.i32();
        this.useBlock(p, x, y, z);
        break;
      }
      case C2S.SET_SETTINGS: {
        p.viewDist = Math.max(3, Math.min(12, r.u8()));
        break;
      }
      case C2S.CRAFT_RECIPE: {
        // livro de receitas: preencher grade com a receita se o jogador tiver itens
        const recipeId = r.u16();
        if (recipeId >= FINISH_RECIPE) {
          const table = p.container;
          if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR || table?.kind !== 'workbench' ||
              Math.hypot(table.x + .5 - p.x, table.y + .5 - p.y, table.z + .5 - p.z) > REACH_DISTANCE + 1 ||
              blockDef(this.world.getBlock(table.x, table.y, table.z)).interact !== 'workbench') break;
          const next = makeFinish(p.inventory, recipeId - FINISH_RECIPE);
          if (next) {
            p.inventory = next;
            this.sendInventory(p);
          } else this.sendChatTo(p, 'Confira o material e o espaço livre na mochila.');
          break;
        }
        const rec = RECIPES.find(x => x.id === recipeId);
        if (rec) this.fillCraft(p, rec);
        break;
      }
      case C2S.PICK_BLOCK: {
        if (p.gamemode !== GM.CRIATIVO) break;
        const picked = r.u16();
        const id = isDoor(picked) ? ITEM.PORTA : picked;
        if (!id || !itemDef(id)) break;
        const slot = 27 + p.hotbarSlot;
        p.inventory[slot] = mkStack(id, 1);
        this.sendInventory(p);
        break;
      }
      case C2S.FLIGHT_TOGGLE: {
        if (p.mountId === undefined && (p.gamemode === GM.CRIATIVO || p.gamemode === GM.ESPECTADOR)) {
          p.body.flying = !p.body.flying;
        }
        break;
      }
    }
  }

  // ---- chat / comandos --------------------------------------------------------

  private readonly modeRequests = new WeakMap<ServerPlayer, number[]>();

  private onChat(p: ServerPlayer, text: string): void {
    const now = Date.now();
    // Trocas da pausa têm cota própria. A autorização continua em runCommand.
    if (text === '/desmontar' && p.mountId !== undefined) {
      runCommand(this, p, text);
      return;
    }
    if (text.startsWith('/montar ') || text === '/gamemode criativo' || text === '/gamemode sobrevivencia') {
      const times = (this.modeRequests.get(p) ?? []).filter(t => now - t < CHAT_RATE_WINDOW_MS);
      if (times.length >= CHAT_RATE_LIMIT) return;
      times.push(now);
      this.modeRequests.set(p, times);
      runCommand(this, p, text);
      return;
    }
    p.lastMsgTimes = p.lastMsgTimes.filter(t => now - t < CHAT_RATE_WINDOW_MS);
    if (p.lastMsgTimes.length >= CHAT_RATE_LIMIT) return;
    p.lastMsgTimes.push(now);
    if (text.startsWith('/')) {
      runCommand(this, p, text);
      return;
    }
    this.broadcastChat(`<${p.op ? 'gold' : 'white'}>${p.name}</${p.op ? 'gold' : 'white'}>: ${this.escape(text)}`);
  }

  private escape(s: string): string { return s.replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  broadcastChat(msg: string): void {
    this.broadcast(S2C.CHAT, (w) => w.str(msg));
  }

  kick(p: ServerPlayer, reason: string): void {
    this.send(p, S2C.KICK, (w) => w.str(reason));
    try { p.ws.close(); } catch { /* ignore */ }
    if (this.playerMap.has(p.id)) this.onLeave(p);
  }

  // ---- blocos ----------------------------------------------------------------

  private canReachBlock(p: ServerPlayer, x: number, y: number, z: number): boolean {
    if (y < 0 || y >= CHUNK_Y) return false;
    const eye = p.y + (p.sneaking ? PLAYER_SNEAK_EYE : PLAYER_EYE);
    if (distanceToBox(p.x, eye, p.z, blockAABB(x, y, z)) > REACH_DISTANCE) return false;
    const shape = blockDef(this.world.getBlock(x, y, z)).shape;
    return !shape || shape.boxes.some(box => distanceToBox(p.x - x, eye - y, p.z - z, box) <= REACH_DISTANCE);
  }

  private tickDig(p: ServerPlayer): void {
    if (this.tick < p.digReadyAt) return;
    const [x, y, z, original] = p.digPos!;
    const id = this.world.getBlock(x, y, z);
    if (id === B.AIR || id !== original || p.sleeping || p.gamemode !== GM.SOBREVIVENCIA ||
        !this.canReachBlock(p, x, y, z)) {
      p.digPos = undefined;
      return;
    }
    const held = heldItem(p);
    const submerged = headInFluid(this.ents.getBlock, p.body, p.sneaking ? PLAYER_SNEAK_EYE : PLAYER_EYE) === 'water';
    const { ticks, progress, stage, harvest, delay } = mining(id, held.id, { onGround: p.body.onGround, submerged }, p.digProgress);
    if (!Number.isFinite(ticks)) { p.digPos = undefined; return; }
    p.digProgress = progress;
    this.broadcast(S2C.DIG_PROGRESS, (w) => { w.i32(x).i16(y).i32(z).u8(stage); });
    if (progress === 1) {
      p.digReadyAt = this.tick + delay + 1;
      this.breakBlock(x, y, z, p, harvest);
      if (itemDef(held.id)?.durability) {
        const s = held;
        if (damageItem(s)) {
          p.inventory[27 + p.hotbarSlot] = emptyStack();
        }
        this.sendInventory(p);
      }
      p.digPos = undefined;
    }
  }

  breakBlock(x: number, y: number, z: number, p: ServerPlayer | null, canDrop: boolean): void {
    const id = this.world.getBlock(x, y, z);
    if (id === B.AIR || id === B.BEDROCK) return;
    const def = blockDef(id);
    this.world.setBlock(x, y, z, B.AIR);
    this.broadcastBlock(x, y, z, B.AIR);
    if (circuitBlock(id)) this.updateCircuit(x, y, z);
    this.sendSoundAt(x + 0.5, y + 0.5, z + 0.5, `break_${def.soundType}`, 0.7);
    this.sendParticles(x + 0.5, y + 0.5, z + 0.5, 'block', 8, id);
    // cascata: cacto/cana quebram os de cima
    const above = this.world.getBlock(x, y + 1, z);
    if (above === B.CACTO || above === B.CANA || above === B.DOOR_C_T || above === B.DOOR_O_T) {
      this.breakBlock(x, y + 1, z, p, canDrop);
    }
    // porta: quebrar topo quebra base
    if (id === B.DOOR_C_T || id === B.DOOR_O_T) {
      const below = this.world.getBlock(x, y - 1, z);
      if (below === B.DOOR_C_B || below === B.DOOR_O_B) this.breakBlock(x, y - 1, z, p, canDrop);
    }
    // blocos pendurados sem suporte caem (acima e laterais)
    for (const [bx, by, bz, bid] of this.world.breakAttached(x, y, z)) {
      this.world.setBlock(bx, by, bz, B.AIR);
      this.broadcastBlock(bx, by, bz, B.AIR);
      this.ents.add(makeItemDrop(bx + 0.5, by + 0.5, bz + 0.5, mkStack(bid, 1)));
    }
    // drops
    if (canDrop && def.drop !== null) {
      const dropId = def.drop ?? id;
      const count = Array.isArray(def.dropCount)
        ? def.dropCount[0] + Math.floor(Math.random() * (def.dropCount[1] - def.dropCount[0] + 1))
        : (def.dropCount ?? 1);
      if (count > 0) this.ents.add(makeItemDrop(x + 0.5, y + 0.5, z + 0.5, mkStack(dropId, count)));
      if (def.xp && p?.gamemode === GM.SOBREVIVENCIA) this.ents.add(makeXpOrb(x + 0.5, y + 0.5, z + 0.5, def.xp));
    }
  }

  private placeBlock(p: ServerPlayer, x: number, y: number, z: number, face: number): void {
    // x,y,z é o bloco mirado; a posição alvo é pelo face
    const f = BLOCK_FACE_OFFSETS[face];
    if (!f || p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) return;
    const tx = x + f[0], ty = y + f[1], tz = z + f[2];
    if (ty < 0 || ty >= CHUNK_Y || !this.canReachBlock(p, x, y, z)) return;
    const held = heldItem(p);
    if (isEmpty(held)) return;
    const idef = itemDef(held.id);
    if (!idef?.blockId) {
      return;
    }
    this.loadTerrain(p.x, p.z, REACH_DISTANCE + 2);
    const target = this.world.getBlock(tx, ty, tz);
    const td = blockDef(target);
    if (!td.replaceable && target !== B.AIR && !td.fluid) return;
    const door = isDoor(idef.blockId);
    const bid = door ? B.DOOR_C_B : idef.blockId;
    const bounds = playerAABB(p.x, p.y, p.z, p.body.height);
    if (blockDef(bid).solid && aabbOverlap(bounds, blockAABB(tx, ty, tz))) return;
    if (door && (ty + 1 >= CHUNK_Y || this.world.getBlock(tx, ty + 1, tz) !== B.AIR ||
        aabbOverlap(bounds, blockAABB(tx, ty + 1, tz)))) return;
    if (bid === B.TORCH) {
      // tocha precisa de suporte abaixo ou lateral sólida — simplificação: suporte abaixo
      if (!blockDef(this.world.getBlock(tx, ty - 1, tz)).solid && !blockDef(this.world.getBlock(tx, ty, tz - 1)).solid
        && !blockDef(this.world.getBlock(tx, ty, tz + 1)).solid && !blockDef(this.world.getBlock(tx - 1, ty, tz)).solid
        && !blockDef(this.world.getBlock(tx + 1, ty, tz)).solid) return;
    }
    if (bid === B.LADDER) {
      const hasWall = blockDef(this.world.getBlock(tx, ty, tz - 1)).solid || blockDef(this.world.getBlock(tx, ty, tz + 1)).solid
        || blockDef(this.world.getBlock(tx - 1, ty, tz)).solid || blockDef(this.world.getBlock(tx + 1, ty, tz)).solid;
      if (!hasWall) return;
    }
    if (bid >= B.TRIGO_0 && bid <= B.TRIGO_7) return; // trigo não se coloca direto
    if (!this.world.setBlock(tx, ty, tz, bid)) return;
    this.broadcastBlock(tx, ty, tz, bid);
    if (circuitBlock(bid)) this.updateCircuit(tx, ty, tz);
    if (door) {
      this.world.setBlock(tx, ty + 1, tz, B.DOOR_C_T);
      this.broadcastBlock(tx, ty + 1, tz, B.DOOR_C_T);
    }
    this.sendSoundAt(tx + 0.5, ty + 0.5, tz + 0.5, `place_${blockDef(bid).soundType}`, 0.7);
    if (p.gamemode === GM.SOBREVIVENCIA) {
      held.count -= 1;
      if (held.count <= 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendInventory(p);
    }
  }

  private updateCircuit(x: number, y: number, z: number): void {
    refreshCircuit({ x, y, z }, (bx, by, bz) => {
      this.loadTerrain(bx, bz, 0);
      return this.world.getBlock(bx, by, bz);
    }, (bx, by, bz, id) => {
      this.world.setBlock(bx, by, bz, id);
      this.broadcastBlock(bx, by, bz, id);
    });
  }

  useBlock(p: ServerPlayer, x: number, y: number, z: number): void {
    if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR ||
        Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y, z + 0.5 - p.z) > REACH_DISTANCE + 1) return;
    this.loadTerrain(x + 0.5, z + 0.5, 0);
    const id = this.world.getBlock(x, y, z);
    const def = blockDef(id);
    switch (def.interact) {
      case 'switch': {
        const next = id === B.SWITCH ? B.SWITCH_ON : B.SWITCH;
        this.world.setBlock(x, y, z, next);
        this.broadcastBlock(x, y, z, next);
        this.updateCircuit(x, y, z);
        break;
      }
      case 'workbench':
        this.returnItems(p, this.takeTemporaryItems(p));
        p.craftGrid = Array.from({ length: 9 }, emptyStack);
        p.container = { kind: 'workbench', x, y, z, slots: p.craftGrid };
        this.sendInventory(p);
        this.send(p, S2C.CONTAINER_OPEN, (w) => msgContainerOpen(w, 2, x, y, z, p.craftGrid.concat([p.craftResult])));
        break;
      case 'chest': {
        this.returnItems(p, this.takeTemporaryItems(p));
        const key = this.chestKey(x, y, z);
        let c = this.chests.get(key);
        if (!c) {
          const saved = this.db.getMeta(`chest_${key}`);
          c = { slots: saved ? JSON.parse(saved) : Array.from({ length: 27 }, emptyStack) };
          this.chests.set(key, c);
        }
        p.container = { kind: 'chest', x, y, z, slots: c.slots };
        this.sendInventory(p);
        this.send(p, S2C.CONTAINER_OPEN, (w) => msgContainerOpen(w, 0, x, y, z, c!.slots));
        break;
      }
      case 'furnace': {
        this.returnItems(p, this.takeTemporaryItems(p));
        const key = this.chestKey(x, y, z);
        let f = this.furnaces.get(key);
        if (!f) {
          const saved = this.db.getMeta(`furn_${key}`);
          f = saved ? JSON.parse(saved) as FurnaceData : { slots: Array.from({ length: 3 }, emptyStack), burnTicks: 0, cookTicks: 0, burnTotal: 0 };
          this.furnaces.set(key, f);
        }
        const fu: FurnaceData = f!;
        p.container = { kind: 'furnace', x, y, z, slots: fu.slots, burnTicks: fu.burnTicks, cookTicks: fu.cookTicks, burnTotal: fu.burnTotal };
        this.sendInventory(p);
        this.send(p, S2C.CONTAINER_OPEN, (w) => msgContainerOpen(w, 1, x, y, z, fu.slots));
        this.sendFurnaceState(p, fu);
        break;
      }
      case 'bed': {
        p.bedX = x; p.bedY = y; p.bedZ = z;
        if (this.isDay()) {
          this.sendChatTo(p, '<gray>Você só pode dormir à noite.</gray>');
        } else {
          p.sleeping = true;
          this.sendChatTo(p, '<gray>Dormindo...</gray>');
        }
        break;
      }
      case 'door': {
        const by = def.doorPart === 'bottom' ? y : y - 1;
        const [bottom, top] = def.doorOpen ? [B.DOOR_O_B, B.DOOR_O_T] : [B.DOOR_C_B, B.DOOR_C_T];
        if (this.world.getBlock(x, by, z) !== bottom || this.world.getBlock(x, by + 1, z) !== top) return;
        if (def.doorOpen) {
          const doorway = { ...blockAABB(x, by, z), maxY: by + 2 };
          for (const player of this.playerMap.values()) {
            if (!player.dead && !player.body.noClip &&
                aabbOverlap(doorway, playerAABB(player.x, player.y, player.z, player.body.height))) return;
          }
        }
        const [nextBottom, nextTop] = def.doorOpen ? [B.DOOR_C_B, B.DOOR_C_T] : [B.DOOR_O_B, B.DOOR_O_T];
        this.world.setBlock(x, by, z, nextBottom);
        this.world.setBlock(x, by + 1, z, nextTop);
        this.broadcastBlock(x, by, z, nextBottom);
        this.broadcastBlock(x, by + 1, z, nextTop);
        this.sendSoundAt(x + 0.5, y + 0.5, z + 0.5, 'door', 0.7);
        break;
      }
    }
  }

  private chestKey(x: number, y: number, z: number): number {
    return ((x + 30000) * 60000 + (z + 30000)) * 512 + y;
  }

  // ---- portais do nether ---------------------------------------------------

  /** Acende a moldura de obsidiana clicada; retorna true se um portal válido foi criado. */
  private tryIgnitePortal(x: number, y: number, z: number, face: number): boolean {
    if (this.world.getBlock(x, y, z) !== B.OBSIDIANA) return false;
    const f = BLOCK_FACE_OFFSETS[face];
    if (!f) return false;
    const ax = x + f[0], ay = y + f[1], az = z + f[2];
    if (this.world.getBlock(ax, ay, az) !== B.AIR) return false;
    for (const axis of ['x', 'z'] as const) {
      const cells = this.portalInterior(ax, ay, az, axis);
      if (cells) {
        for (const [px, py, pz] of cells) {
          this.world.setBlock(px, py, pz, B.PORTAL);
          this.broadcastBlock(px, py, pz, B.PORTAL);
        }
        return true;
      }
    }
    return false;
  }

  /** Interior de ar de uma moldura no plano `axis`, cercada por obsidiana. Bounded. */
  private portalInterior(x: number, y: number, z: number, axis: 'x' | 'z'): Array<[number, number, number]> | null {
    const at = (a: number, yy: number): number => axis === 'x' ? this.world.getBlock(a, yy, z) : this.world.getBlock(x, yy, a);
    const a0 = axis === 'x' ? x : z;
    let y0 = y, y1 = y;
    while (at(a0, y0 - 1) === B.AIR && y - y0 < 24) y0--;
    while (at(a0, y1 + 1) === B.AIR && y1 - y < 24) y1++;
    if (y1 - y0 + 1 < 3) return null;
    const colClear = (a: number): boolean => {
      for (let yy = y0; yy <= y1; yy++) if (at(a, yy) !== B.AIR) return false;
      return true;
    };
    let aMin = a0, aMax = a0;
    while (colClear(aMin - 1) && a0 - aMin < 23) aMin--;
    while (colClear(aMax + 1) && aMax - a0 < 23) aMax++;
    if (aMax - aMin + 1 < 2) return null;
    const obs = (a: number, yy: number): boolean => at(a, yy) === B.OBSIDIANA;
    for (let yy = y0; yy <= y1; yy++) if (!obs(aMin - 1, yy) || !obs(aMax + 1, yy)) return null;
    for (let a = aMin; a <= aMax; a++) if (!obs(a, y0 - 1) || !obs(a, y1 + 1)) return null;
    const cells: Array<[number, number, number]> = [];
    for (let yy = y0; yy <= y1; yy++) for (let a = aMin; a <= aMax; a++) cells.push(axis === 'x' ? [a, yy, z] : [x, yy, a]);
    return cells;
  }

  /** Teleporta o jogador entre mundo e Nether (razão 1:8). */
  private teleportPortal(p: ServerPlayer): void {
    const toNether = !isNetherX(Math.floor(p.x));
    const nx = toNether ? Math.max(NETHER_X + 1, Math.floor(p.x / NETHER_SCALE) + NETHER_X) : Math.floor((p.x - NETHER_X) * NETHER_SCALE);
    const nz = toNether ? Math.floor(p.z / NETHER_SCALE) : Math.floor(p.z * NETHER_SCALE);
    if (!validPosition(nx, 0, nz) || isNetherX(nx) !== toNether) {
      p.portalT = -60;
      this.sendChatTo(p, '<gray>O destino do portal está fora do mundo.</gray>');
      return;
    }
    this.loadTerrain(nx, nz, 12); // inclui os blocos do portal e da plataforma no limite da busca
    const arrival = this.findPortalArrival(p, nx, nz);
    this.relocatePlayer(p, arrival, -60);
    this.sendChatTo(p, toNether ? '<dark_purple>Você atravessou para o Nether.</dark_purple>' : '<gray>Você voltou do Nether.</gray>');
  }

  private findPortalArrival(p: ServerPlayer, nx: number, nz: number): Position {
    const nether = isNetherX(nx);
    const ymax = nether ? 110 : CHUNK_Y - 5;
    let base: Position | undefined;
    for (let r = 0; r <= 8; r++) {
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const x = nx + dx, z = nz + dz;
        if (isNetherX(x) !== nether) continue;
        let surface = true;
        for (let y = ymax; y > 1; y--) {
          const block = this.world.getBlock(x, y, z);
          if (block === B.PORTAL && this.world.getBlock(x, y + 1, z) === B.PORTAL &&
              isCollidable(this.world.getBlock(x, y - 1, z))) {
            const spot = { x: x + 0.5, y, z: z + 0.5 };
            if (this.clearArrival(p, spot)) return spot;
          }
          if (!isCollidable(block) && !isFluid(block)) continue;
          if (!base && (nether ? y >= 31 && x > NETHER_X : surface) && isCollidable(block) && block !== B.CACTO &&
              this.world.getBlock(x, y + 1, z) === B.AIR && this.world.getBlock(x, y + 2, z) === B.AIR &&
              this.world.getBlock(x, y + 3, z) === B.AIR) base = { x, y, z };
          surface = false;
        }
      }
    }
    if (!base) {
      let y = nether ? 40 : 80;
      if (!nether) {
        for (let dz = -2; dz <= 2; dz++) for (let dx = -1; dx <= 3; dx++) {
          for (let top = ymax; top > y; top--) {
            const block = this.world.getBlock(nx + dx, top, nz + dz);
            if (isCollidable(block) || isFluid(block)) { y = top; break; }
          }
        }
      }
      base = { x: nx, y, z: nz };
    }
    this.buildPortal(base.x, base.y, base.z);
    return { x: base.x + 1.5, y: base.y + 1, z: base.z + 0.5 };
  }

  /** Apoia o portal e sua saída em uma plataforma do mesmo nível. */
  private buildPortal(nx: number, ny: number, nz: number): void {
    const set = (x: number, y: number, z: number, id: number): void => {
      if (this.world.getBlock(x, y, z) === id) return;
      this.world.setBlock(x, y, z, id);
      this.broadcastBlock(x, y, z, id);
    };
    for (let dx = -1; dx <= 3; dx++) for (let dz = -2; dz <= 2; dz++) {
      set(nx + dx, ny, nz + dz, B.OBSIDIANA);
      for (let dy = 1; dy <= 3; dy++) set(nx + dx, ny + dy, nz + dz, B.AIR);
    }
    for (let dx = 0; dx <= 3; dx++) for (let dy = 1; dy <= 4; dy++) {
      const frame = dx === 0 || dx === 3 || dy === 4;
      set(nx + dx, ny + dy, nz, frame ? B.OBSIDIANA : B.PORTAL);
    }
  }

  sendChatTo(p: ServerPlayer, msg: string): void {
    this.send(p, S2C.CHAT, (w) => w.str(msg));
  }

  // ---- itens / inventário ------------------------------------------------------

  private replaceHeldUnit(p: ServerPlayer, id: number): void {
    const slot = 27 + p.hotbarSlot;
    const rest = p.inventory[slot];
    p.inventory[slot] = mkStack(id, 1);
    rest.count--;
    this.returnItems(p, [rest]);
    this.sendInventory(p);
  }

  private fireGear(p: ServerPlayer, held: Stack, ranged: RangedWeapon): void {
    if (this.tick < (this.weaponReadyAt.get(p) ?? 0) || !Number.isFinite(p.yaw) || !Number.isFinite(p.pitch)) return;
    const survival = p.gamemode === GM.SOBREVIVENCIA;
    if (survival && !removeItems(p.inventory, ranged.ammo, 1)) {
      this.weaponReadyAt.set(p, this.tick + 6);
      this.sendChatTo(p, 'Você precisa de Cápsulas de Centelha para disparar.');
      return;
    }
    this.weaponReadyAt.set(p, this.tick + ranged.cooldownTicks);
    const pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, p.pitch));
    const [dx, dz] = moveRelative(p.yaw, 0, -1, Math.cos(pitch));
    const shot = makeArrow(p.id, p.x, p.y + PLAYER_EYE, p.z, dx, Math.sin(pitch), dz, ranged.damage,
      { speed: ranged.speed, playerShot: true });
    shot.removeAt = this.tick + 50;
    this.ents.add(shot);
    this.sendSoundAt(p.x, p.y + PLAYER_EYE, p.z, 'arrow_shoot', 0.7);
    if (survival) {
      if (damageItem(held)) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendInventory(p);
    }
  }

  private tickEating(p: ServerPlayer): void {
    const use = p.eating!;
    const held = heldItem(p);
    if (p.sleeping || p.gamemode === GM.ESPECTADOR || p.hunger >= MAX_HUNGER ||
        use.slot !== p.hotbarSlot || use.stack !== held || isEmpty(held)) {
      p.eating = undefined;
      return;
    }
    const result = eatFood(held.id, this.tick - use.started, p.hunger, p.saturation);
    if (!result) return;
    p.eating = undefined;
    Object.assign(p, result);
    if (p.gamemode === GM.SOBREVIVENCIA && --held.count === 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
    this.sendSoundAt(p.x, p.y, p.z, 'eat', 0.6);
    this.sendInventory(p);
  }

  private useItem(p: ServerPlayer, tx: number, ty: number, tz: number, face: number): void {
    if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) return;
    const held = heldItem(p);
    if (isEmpty(held)) return;
    const def = itemDef(held.id);
    if (!def) return;
    if (def.ranged) { this.fireGear(p, held, def.ranged); return; }
    if (def.kind === 'food') {
      if (p.hunger >= MAX_HUNGER) return;
      if (p.eating?.stack !== held) p.eating = { slot: p.hotbarSlot, stack: held, started: this.tick };
      return;
    }
    const direction = BLOCK_FACE_OFFSETS[face];
    if (!direction || !this.canReachBlock(p, tx, ty, tz)) return;
    this.loadTerrain(p.x, p.z, REACH_DISTANCE + 2);
    // Mire na face clicada. Usar o centro do bloco pode atravessar o chão antes de chegar à face de cima.
    if (!this.clearSight(p, tx + 0.5 + direction[0] * 0.5, ty + 0.5 + direction[1] * 0.5,
      tz + 0.5 + direction[2] * 0.5, { x: tx, y: ty, z: tz })) return;
    const species = capturedKind(held.id);
    if (species !== undefined) {
      if (held.count !== 1 || face !== 1) return;
      const x = tx + 0.5, y = ty + 1, z = tz + 0.5;
      if (Math.hypot(x - p.x, y - p.y, z - p.z) > REACH_DISTANCE ||
          !isCollidable(this.world.getBlock(tx, ty, tz)) || !this.clearSight(p, x, y + 0.3, z)) return;
      const mob = makeEntity(species, x, y, z);
      const half = mob.width / 2;
      for (let bx = Math.floor(x - half); bx < x + half; bx++)
        for (let bz = Math.floor(z - half); bz < z + half; bz++)
          for (let by = y; by < y + mob.height; by++)
            if (by >= CHUNK_Y || isCollidable(this.world.getBlock(bx, by, bz))) {
              this.sendChatTo(p, 'Escolha um lugar com mais espaço.');
              return;
            }
      p.inventory[27 + p.hotbarSlot] = mkStack(ITEM.POKEBOLA, 1);
      this.ents.add(mob);
      this.sendInventory(p);
      this.sendChatTo(p, 'Criatura liberada.');
      return;
    }
    if (held.id === ITEM.BALDE) {
      const b = this.world.getBlock(tx, ty, tz);
      if ((b !== B.WATER_0 && b !== B.LAVA_0) || !this.world.setBlock(tx, ty, tz, B.AIR)) return;
      this.broadcastBlock(tx, ty, tz, B.AIR);
      this.replaceHeldUnit(p, b === B.WATER_0 ? ITEM.BALDE_AGUA : ITEM.BALDE_LAVA);
      return;
    }
    if (held.id === ITEM.ISQUEIRO) {
      if (this.tryIgnitePortal(tx, ty, tz, face)) {
        this.sendSoundAt(tx + 0.5, ty + 0.5, tz + 0.5, 'portal', 0.8);
        if (p.gamemode === GM.SOBREVIVENCIA && held.durability !== undefined && --held.durability <= 0) {
          p.inventory[27 + p.hotbarSlot] = emptyStack();
        }
        this.sendInventory(p);
      }
      return;
    }
    if (held.id === ITEM.BALDE_AGUA || held.id === ITEM.BALDE_LAVA) {
      if (!isCollidable(this.world.getBlock(tx, ty, tz))) return;
      const bx = tx + direction[0], by = ty + direction[1], bz = tz + direction[2];
      const tgt = this.world.getBlock(bx, by, bz);
      const fluid = held.id === ITEM.BALDE_AGUA ? B.WATER_0 : B.LAVA_0;
      if ((tgt === B.AIR || blockDef(tgt).replaceable) && this.world.setBlock(bx, by, bz, fluid)) {
        this.broadcastBlock(bx, by, bz, fluid);
        this.replaceHeldUnit(p, ITEM.BALDE);
      }
      return;
    }
    if (held.id === ITEM.SEMENTES) {
      const b = this.world.getBlock(tx, ty, tz);
      if (face === 1 && (b === B.FARMLAND || b === B.FARMLAND_WET)) {
        if (this.world.getBlock(tx, ty + 1, tz) === B.AIR && this.world.setBlock(tx, ty + 1, tz, B.TRIGO_0)) {
          this.broadcastBlock(tx, ty + 1, tz, B.TRIGO_0);
          held.count -= 1;
          if (held.count <= 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
          this.sendInventory(p);
        }
      }
      return;
    }
    if (def.tool === 'hoe') {
      const b = this.world.getBlock(tx, ty, tz);
      if (face === 1 && (b === B.GRASS || b === B.DIRT || b === B.SNOWY_GRASS) &&
          this.world.getBlock(tx, ty + 1, tz) === B.AIR) {
        const wet = [B.WATER_0, B.WATER_1, B.WATER_2, B.WATER_3].some(w =>
          this.world.getBlock(tx + 1, ty, tz) === w || this.world.getBlock(tx - 1, ty, tz) === w ||
          this.world.getBlock(tx, ty, tz + 1) === w || this.world.getBlock(tx, ty, tz - 1) === w);
        const nid = wet ? B.FARMLAND_WET : B.FARMLAND;
        if (!this.world.setBlock(tx, ty, tz, nid)) return;
        this.broadcastBlock(tx, ty, tz, nid);
        this.sendSoundAt(tx + 0.5, ty + 0.5, tz + 0.5, 'hoe', 0.7);
        if (p.gamemode === GM.SOBREVIVENCIA) damageItem(held);
        if (held.count <= 0 || held.durability === 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
        this.sendInventory(p);
      }
      return;
    }
  }

  private trackWeapon(p: ServerPlayer) {
    const id = heldItem(p).id;
    const previous = this.attackStart.get(p);
    if (previous?.id === id) return previous;
    const start = { id, tick: previous ? this.tick : -Infinity };
    this.attackStart.set(p, start);
    return start;
  }

  attackEntity(p: ServerPlayer, targetId: number): void {
    if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) return;
    const target = this.playerMap.get(targetId);
    const mob = this.ents.byId(targetId);
    if (target && (target === p || target.dead || target.gamemode !== GM.SOBREVIVENCIA || !this.cfg.pvp)) return;
    if (!target && (!mob?.def || mob.dead)) return;
    const victim = target ?? mob!;
    const box = target ? playerAABB(target.x, target.y, target.z, target.body.height) : entityAABB(mob!);
    const eye = p.y + (p.sneaking ? PLAYER_SNEAK_EYE : PLAYER_EYE);
    if (distanceToBox(p.x, eye, p.z, box) > REACH_DISTANCE ||
        !this.clearSight(p, victim.x, (box.minY + box.maxY) / 2, victim.z)) return;

    const held = heldItem(p);
    const start = this.trackWeapon(p);
    const { damage, wear } = meleeAttack(this.tick - start.tick, held.id);
    start.tick = this.tick;
    const hit = target ? this.damagePlayer(target, damage, `ataque de ${p.name}`, p.id)
      : this.ents.damage(mob!, damage, p.id);
    if (hit && p.gamemode === GM.SOBREVIVENCIA && wear && held.durability !== undefined) {
      if (damageItem(held)) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendInventory(p);
    }
  }

  private clearSight(p: ServerPlayer, x: number, y: number, z: number, target?: Position): boolean {
    const eye = p.y + (p.sneaking ? PLAYER_SNEAK_EYE : PLAYER_EYE);
    const dx = x - p.x, dy = y - eye, dz = z - p.z;
    const distance = Math.hypot(dx, dy, dz);
    return !distance || !raycast(p.x, eye, p.z, dx / distance, dy / distance, dz / distance,
      distance, (bx, by, bz) => {
        if (target && bx === target.x && by === target.y && bz === target.z) return false;
        const id = this.world.getBlock(bx, by, bz);
        return isCollidable(id) && (blockDef(id).shape?.boxes ?? true);
      });
  }

  interactEntity(p: ServerPlayer, targetId: number): void {
    const e = this.ents.byId(targetId);
    if (!e?.def || e.dead || p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) return;
    const d = Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z);
    if (d > REACH_DISTANCE + 1) return;
    const held = heldItem(p);
    const def = e.def;
    if (held.id === ITEM.POKEBOLA) {
      if (held.count < 1 || d > REACH_DISTANCE || !capturable(e.kind) || e.riderId !== undefined || e.tameOwner ||
          !this.clearSight(p, e.x, e.y + e.height / 2, e.z)) {
        this.sendChatTo(p, 'Não foi possível capturar. Mire em uma criatura livre e próxima.');
        return;
      }
      // A captura não gera drops. Valide o espaço antes de remover a entidade.
      const slot = 27 + p.hotbarSlot;
      if (held.count > 1) {
        const free = p.inventory.findIndex(isEmpty);
        if (free < 0) { this.sendChatTo(p, 'Libere um espaço no inventário.'); return; }
        p.inventory[free] = mkStack(ITEM.POKEBOLA, held.count - 1);
      }
      const ball = mkStack(ITEM.POKEBOLA + e.kind, 1);
      p.inventory[slot] = ball;
      this.ents.entities.delete(e.id);
      for (const viewer of this.playerMap.values()) {
        viewer.knownEntities.delete(e.id);
        this.send(viewer, S2C.ENTITY_REMOVE, w => w.u32(e.id));
      }
      this.sendInventory(p);
      this.sendChatTo(p, 'Captura concluída! Confira o inventário.');
      return;
    }
    // domesticar luvar com osso
    if (def.tameItem === held.id && !e.tameOwner) {
      if (Math.random() < 0.4) {
        e.tameOwner = p.name;
        this.sendChatTo(p, `<green>${def.name} agora é seu!</green>`);
        this.sendEffect(e.id, 3);
      }
      held.count -= 1;
      if (held.count <= 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendInventory(p);
      return;
    }
    // tosquiar vuvu
    if (def.canShear && held.id === ITEM.TESOURA && !e.sheared) {
      e.sheared = true;
      e.regrowAt = this.tick + 20 * 120;
      const n = 1 + Math.floor(Math.random() * 2);
      this.ents.add(makeItemDrop(e.x, e.y + 0.5, e.z, mkStack(ITEM.FIBRA, n)));
      this.sendSoundAt(e.x, e.y, e.z, 'shear', 0.8);
      this.sendEffect(e.id, 4);
      damageItem(held);
      this.sendInventory(p);
      return;
    }
    // ordenhar buvana
    if (def.kind === MOB.BUVANA && held.id === ITEM.BALDE) {
      this.replaceHeldUnit(p, 1406); // leite
      this.sendSoundAt(e.x, e.y, e.z, 'milk', 0.7);
      return;
    }
    // sentar/levantar luvar domesticado
    if (e.tameOwner === p.name && e.kind === MOB.LUVAR) {
      e.aiState = e.aiState === 'sit' ? 'wander' : 'sit';
      return;
    }
    // reproduzir com comida — precisa de parceiro da mesma espécie por perto
    if (def.foodItem === held.id && (e.breedCd ?? 0) <= 0 && !e.isBaby) {
      const partner = this.ents.entityNear(e.x, e.y, e.z, 6, e.id);
      held.count -= 1;
      if (held.count <= 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendParticles(e.x, e.y + e.height, e.z, 'heart', 4);
      if (partner && partner.kind === e.kind && !partner.isBaby && (partner.breedCd ?? 0) <= 0) {
        e.breedCd = 20 * 60;
        partner.breedCd = 20 * 60;
        const baby = makeEntity(e.kind, (e.x + partner.x) / 2, e.y, (e.z + partner.z) / 2);
        baby.isBaby = true; baby.ageTicks = 0;
        this.ents.add(baby);
        this.sendParticles(partner.x, partner.y + partner.height, partner.z, 'heart', 4);
      } else {
        e.breedCd = 20 * 30; // janela curta para re-tentar com parceiro
      }
      this.sendInventory(p);
    }
  }

  private takeTemporaryItems(p: ServerPlayer): Stack[] {
    const items = [p.cursorItem, ...p.craftGrid];
    p.cursorItem = emptyStack();
    p.craftGrid = Array.from({ length: CRAFT2_SIZE }, emptyStack);
    p.craftResult = emptyStack();
    p.container = undefined;
    return items;
  }

  private returnItems(p: ServerPlayer, items: Stack[]): void {
    for (const stack of items) {
      if (isEmpty(stack)) continue;
      const rest = giveItem(p, stack);
      if (!isEmpty(rest)) this.ents.add(makeItemDrop(p.x, p.y + 0.5, p.z, rest));
    }
  }

  private fillCraft(p: ServerPlayer, rec: (typeof RECIPES)[number]): void {
    const size = p.container?.kind === 'workbench' ? 3 : 2;
    if (rec.needsTable && size < 3) return;
    // Simule a devolução da grade e a retirada dos ingredientes antes de confirmar.
    const inv = p.inventory.map(s => ({ ...s }));
    for (const s of p.craftGrid) {
      if (!isEmpty(s) && !isEmpty(addToSlots(inv, { ...s }))) {
        this.sendChatTo(p, 'Libere espaço no inventário antes de trocar a receita.');
        return;
      }
    }
    const need = rec.pattern;
    const grid = new Array<number>(size * size).fill(0);
    if (rec.shaped) {
      // posiciona no canto
      for (let y = 0; y < rec.h; y++) for (let x = 0; x < rec.w; x++) {
        grid[y * size + x] = rec.pattern[y * rec.w + x];
      }
    } else {
      for (let i = 0; i < need.length && i < grid.length; i++) grid[i] = need[i];
    }
    // consome do inventário
    for (let i = 0; i < grid.length; i++) {
      const want = grid[i];
      if (want === 0) continue;
      const idx = inv.findIndex(s => !isEmpty(s) && s.id === want);
      if (idx < 0) {
        this.sendChatTo(p, 'Faltam ingredientes para esta receita.');
        return;
      }
      inv[idx].count -= 1;
      if (inv[idx].count <= 0) inv[idx] = emptyStack();
    }
    p.inventory = inv;
    p.craftGrid.splice(0, p.craftGrid.length, ...grid.map(id => id ? mkStack(id, 1) : emptyStack()));
    updateCraftResult(p);
    this.sendInventory(p);
    this.sendContainerUpdate(p);
  }

  private onInvClick(p: ServerPlayer, r: Reader): void {
    const region = r.u8();   // 0=inventory,1=hotbar,2=craft,3=container,4=armor,5=craftresult,6=offhand
    const slot = r.u8();
    const button = r.u8();   // 0=esq,1=dir,2=shift
    if (p.dead || button > 2) return;
    const workbench = p.container?.kind === 'workbench';
    const cursor = () => p.cursorItem;
    const setCursor = (s: Stack) => { p.cursorItem = s; };

    const slotOf = (reg: number, i: number): Stack | null => {
      switch (reg) {
        case 0: return i < 27 ? p.inventory[i] ?? null : null;
        case 1: return p.inventory[27 + i] ?? null;
        case 2: return workbench ? null : p.craftGrid[i] ?? null;
        case 3: return p.container?.slots[i] ?? null;
        case 4: return p.armor[i] ?? null;
        case 6: return i === 0 ? p.offhand : null;
        default: return null;
      }
    };
    const setSlot = (reg: number, i: number, s: Stack) => {
      switch (reg) {
        case 0: p.inventory[i] = s; break;
        case 1: p.inventory[27 + i] = s; break;
        case 2: p.craftGrid[i] = s; break;
        case 3: if (p.container) p.container.slots[i] = s; break;
        case 4: p.armor[i] = s; break;
        case 6: p.offhand = s; break;
      }
    };

    if ((workbench && region === 3 && slot === 9) || (!workbench && region === 5 && slot === 0)) {
      // resultado de craft
      const out = takeCraftResult(p);
      if (out) this.returnItems(p, [out]);
      this.sendInventory(p);
      this.sendContainerUpdate(p);
      return;
    }

    const cur = slotOf(region, slot);
    if (!cur) return;

    if (button === 2) {
      // Sem recipiente aberto, o atalho move entre a mochila e a barra rápida.
      const quickTransfer = region < 2 && !p.container;
      const start = region === 0 ? 27 : 0;
      const end = region === 0 ? p.inventory.length : 27;
      const dest = quickTransfer ? p.inventory.slice(start, end)
        : region < 2 ? p.container!.slots : p.inventory;
      const rest = addToSlots(dest, cur);
      if (rest.count !== cur.count) {
        if (quickTransfer) p.inventory.splice(start, dest.length, ...dest);
        setSlot(region, slot, rest.count > 0 ? rest : emptyStack());
      }
    } else if (button === 0) {
      // clique esquerdo: pegar/soltar/trocar
      const c = cursor();
      if (isEmpty(c)) {
        setCursor(cur);
        setSlot(region, slot, emptyStack());
      } else if (isEmpty(cur)) {
        setSlot(region, slot, c);
        setCursor(emptyStack());
        if (region === 1) p.hotbarSlot = slot;
      } else if (cur.id === c.id && cur.durability === c.durability) {
        const room = Math.max(0, (itemDef(cur.id)?.stack ?? 64) - cur.count);
        const take = Math.min(room, c.count);
        cur.count += take;
        c.count -= take;
        if (c.count <= 0) setCursor(emptyStack());
        if (take > 0 && region === 1) p.hotbarSlot = slot;
      } else {
        setSlot(region, slot, c);
        setCursor(cur);
        if (region === 1) p.hotbarSlot = slot;
      }
    } else {
      // clique direito: metade / soltar 1
      const c = cursor();
      if (isEmpty(c)) {
        const half = Math.ceil(cur.count / 2);
        setCursor(mkStack(cur.id, half, cur.durability));
        cur.count -= half;
        if (cur.count <= 0) setSlot(region, slot, emptyStack());
      } else if (isEmpty(cur)) {
        setSlot(region, slot, mkStack(c.id, 1, c.durability));
        c.count -= 1;
        if (c.count <= 0) setCursor(emptyStack());
      } else if (cur.id === c.id && cur.durability === c.durability && cur.count < (itemDef(cur.id)?.stack ?? 64)) {
        cur.count += 1;
        c.count -= 1;
        if (c.count <= 0) setCursor(emptyStack());
      }
    }
    updateCraftResult(p);
    this.sendInventory(p);
    this.sendContainerUpdate(p);
  }

  sendInventory(p: ServerPlayer): void {
    const workbench = p.container?.kind === 'workbench';
    this.send(p, S2C.INVENTORY, (w) => {
      for (const s of p.inventory) w.stack(s);
      for (const s of p.armor) w.stack(s);
      w.stack(p.offhand);
      w.stack(p.cursorItem);
      for (let i = 0; i < CRAFT2_SIZE; i++) w.stack(workbench ? null : p.craftGrid[i]);
      w.stack(workbench ? null : p.craftResult);
      w.u8(p.hotbarSlot);
    });
  }

  sendContainerUpdate(p: ServerPlayer): void {
    const container = p.container;
    if (!container) return;
    const workbench = container.kind === 'workbench';
    const slots = workbench ? [...container.slots, p.craftResult] : container.slots;
    const encode = (w: Writer) => {
      w.u8(slots.length);
      for (const s of slots) w.stack(s);
    };
    this.send(p, S2C.CONTAINER_UPDATE, encode);
    if (workbench) return;
    // Baús e fornalhas têm conteúdo compartilhado.
    for (const q of this.playerMap.values()) {
      if (q !== p && q.container && q.container.x === container.x && q.container.y === container.y && q.container.z === container.z && q.container.kind === container.kind) {
        this.send(q, S2C.CONTAINER_UPDATE, encode);
      }
    }
  }

  // ---- fornalha ---------------------------------------------------------------

  private tickFurnaces(): void {
    if (this.tick % 4 !== 0) return;
    for (const [key, f] of this.furnaces) {
      const [input, fuel, output] = f.slots;
      const smelt = !isEmpty(input) ? smeltResult(input.id) : null;
      let progress = false;
      if (f.burnTicks > 0) f.burnTicks -= 4;
      if (smelt) {
        const canOutput = isEmpty(output) || (output.id === smelt.out && output.count + 1 <= (itemDef(smelt.out)?.stack ?? 64));
        if (canOutput) {
          if (f.burnTicks <= 0 && !isEmpty(fuel)) {
            const burn = FUEL_BURN_TICKS[fuel.id] ?? 0;
            if (burn > 0) {
              f.burnTicks = burn; f.burnTotal = burn;
              fuel.count -= 1;
              if (fuel.count <= 0) f.slots[1] = emptyStack();
            }
          }
          if (f.burnTicks > 0) {
            f.cookTicks += 4;
            progress = true;
            if (f.cookTicks >= smelt.time) {
              f.cookTicks = 0;
              input.count -= 1;
              if (input.count <= 0) f.slots[0] = emptyStack();
              if (isEmpty(output)) f.slots[2] = mkStack(smelt.out, 1);
              else output.count += 1;
              // xp fica no output — simplificação: dropar orb ao coletar? pular
            }
          }
        }
      } else f.cookTicks = 0;

      // atualizar bloco aceso/apagado
      const [x, y, z] = this.keyPos(key);
      const cur = this.world.getBlock(x, y, z);
      const want = f.burnTicks > 0 ? B.FURNACE_LIT : B.FURNACE;
      if ((cur === B.FURNACE || cur === B.FURNACE_LIT) && cur !== want) {
        this.world.setBlock(x, y, z, want);
        this.broadcastBlock(x, y, z, want);
      }
      // enviar estado aos jogadores com fornalha aberta
      for (const p of this.playerMap.values()) {
        if (p.container?.kind === 'furnace' && p.container.x === x && p.container.y === y && p.container.z === z) {
          p.container.burnTicks = f.burnTicks; p.container.cookTicks = f.cookTicks; p.container.burnTotal = f.burnTotal;
          this.sendFurnaceState(p, f);
          if (progress) this.sendContainerUpdate(p);
        }
      }
    }
  }

  private keyPos(k: number): [number, number, number] {
    const y = k % 512;
    const rest = Math.floor(k / 512);
    const z = (rest % 60000) - 30000;
    const x = Math.floor(rest / 60000) - 30000;
    return [x, y, z];
  }

  private sendFurnaceState(p: ServerPlayer, f: FurnaceData): void {
    this.send(p, S2C.EFFECT, (w) => { w.u8(10).f32(f.burnTicks).f32(f.cookTicks).f32(f.burnTotal); });
  }

  // ---- efeitos / som / partículas -------------------------------------------------

  sendSoundAt(x: number, y: number, z: number, name: string, volume: number): void {
    // alcance de audição ~48 blocos (atenuação por distância no cliente)
    for (const p of this.playerMap.values()) {
      const d2 = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2;
      if (d2 > 48 * 48) continue;
      this.send(p, S2C.SOUND, (w) => { w.str(name).f32(x).f32(y).f32(z).f32(volume); });
    }
  }
  sendParticles(x: number, y: number, z: number, kind: string, count: number, arg = 0): void {
    for (const p of this.playerMap.values()) {
      const d2 = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2;
      if (d2 > 64 * 64) continue;
      this.send(p, S2C.PARTICLES, (w) => { w.str(kind).f32(x).f32(y).f32(z).u8(count).u16(arg); });
    }
  }
  sendEffect(entityId: number, effect: number): void {
    this.broadcast(S2C.EFFECT, (w) => { w.u8(effect).u32(entityId); });
  }

  explode(x: number, y: number, z: number, radius: number, fromId: number): void {
    this.sendSoundAt(x, y, z, 'explosion', 1.0);
    this.sendParticles(x, y, z, 'explosion', 30);
    const r2 = radius * radius;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > r2) continue;
          const bx = Math.floor(x + dx), by = Math.floor(y + dy), bz = Math.floor(z + dz);
          const b = this.world.getBlock(bx, by, bz);
          if (b === B.BEDROCK || b === B.AIR) continue;
          if (Math.random() > 0.15 + d2 / r2) continue;
          this.world.setBlock(bx, by, bz, B.AIR);
          this.broadcastBlock(bx, by, bz, B.AIR);
        }
      }
    }
    // dano por distância
    for (const p of this.playerMap.values()) {
      const d = Math.hypot(p.x - x, p.y - y, p.z - z);
      if (d < radius * 2) this.damagePlayer(p, Math.max(1, (radius * 2 - d) * 4), 'explosão');
      const dx = p.x - x, dy = p.y - y, dz = p.z - z;
      const dd = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      p.body.vx += dx / dd * 10; p.body.vy += dy / dd * 10 + 4; p.body.vz += dz / dd * 10;
    }
    for (const e of this.ents.entities.values()) {
      if (e.id === fromId || !e.def || e.dead) continue;
      const d = Math.hypot(e.x - x, e.y - y, e.z - z);
      if (d < radius * 2) this.ents.damage(e, Math.max(1, (radius * 2 - d) * 4), fromId);
    }
  }

  // ---- queries auxiliares para IA ------------------------------------------------

  nearestPlayer(x: number, y: number, z: number, maxD: number): ServerPlayer | null {
    let best: ServerPlayer | null = null, bd = maxD;
    for (const p of this.playerMap.values()) {
      if (p.dead) continue;
      const d = Math.hypot(p.x - x, p.y - y, p.z - z);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  nearestSurvivalPlayer(x: number, y: number, z: number, maxD: number): ServerPlayer | null {
    let best: ServerPlayer | null = null, bd = maxD;
    for (const p of this.playerMap.values()) {
      if (p.dead || p.gamemode !== GM.SOBREVIVENCIA) continue;
      const d = Math.hypot(p.x - x, p.y - y, p.z - z);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  nearestPlayerHolding(x: number, y: number, z: number, maxD: number, itemId: number): ServerPlayer | null {
    for (const p of this.playerMap.values()) {
      const s = heldItem(p);
      if (s.id !== itemId) continue;
      const d = Math.hypot(p.x - x, p.y - y, p.z - z);
      if (d < maxD) return p;
    }
    return null;
  }

  playerByName(name: string): ServerPlayer | null {
    const id = this.nameIndex.get(name.toLowerCase());
    return id !== undefined ? this.playerMap.get(id) ?? null : null;
  }

  entityNear(x: number, y: number, z: number, maxD: number, excludeId: number, filterId?: number): Entity | null {
    let best: Entity | null = null, bd = maxD;
    for (const e of this.ents.entities.values()) {
      if (e.id === excludeId) continue;
      if (filterId !== undefined && e.id !== filterId) continue;
      if (e.dead) continue;
      const d = Math.hypot(e.x - x, e.y - y, e.z - z);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  damageEntity(id: number, amount: number, fromId: number, cause: string): void {
    const p = this.playerMap.get(id);
    if (p) { this.damagePlayer(p, amount, cause, fromId); return; }
    const e = this.ents.byId(id);
    if (e?.def) this.ents.damage(e, amount, fromId);
  }

  givePlayerItem(playerId: number, s: Stack): Stack {
    const p = this.playerMap.get(playerId);
    if (!p) return s;
    const rest = giveItem(p, s);
    this.sendInventory(p);
    return rest;
  }

  addXp(playerId: number, xp: number): void {
    const p = this.playerMap.get(playerId);
    if (!p) return;
    Object.assign(p, gainXp(p.level, p.xp, xp));
    this.sendXp(p);
  }

  private sendXp(p: ServerPlayer): void {
    this.send(p, S2C.XP, (w) => { w.u16(p.xp).u16(p.level); });
  }

  // ---- rede: envio --------------------------------------------------------------

  send(p: ServerPlayer | WebSocket, op: number, fill: (w: Writer) => void): void {
    const ws = 'ws' in p ? p.ws : p;
    if (ws.readyState !== ws.OPEN) return;
    const w = new Writer();
    w.u8(op);
    fill(w);
    ws.send(w.out());
  }

  broadcast(op: number, fill: (w: Writer) => void): void {
    const w = new Writer();
    w.u8(op);
    fill(w);
    const buf = w.out();
    for (const p of this.playerMap.values()) {
      if (p.ws.readyState === p.ws.OPEN) p.ws.send(buf);
    }
  }

  broadcastBlock(x: number, y: number, z: number, id: number): void {
    this.broadcast(S2C.BLOCK_UPDATE, (w) => msgBlockUpdate(w, [[x, y, z, id]]));
  }

  sendWorldState(p: ServerPlayer): void {
    this.send(p, S2C.WORLD_STATE, (w) => msgWorldState(w, this.worldTime, this.weather, this.spawn.x, this.spawn.y, this.spawn.z, this.sleeping));
  }
  broadcastWorldState(): void {
    this.broadcast(S2C.WORLD_STATE, (w) => msgWorldState(w, this.worldTime, this.weather, this.spawn.x, this.spawn.y, this.spawn.z, this.sleeping));
  }

  // ---- streaming de chunks + snapshots ---------------------------------------------

  private chunkScan = new WeakMap<ServerPlayer, { x: number; z: number; t: number }>();

  private chunkKey(cx: number, cz: number): number { return (cx + 32768) * 65536 + (cz + 32768); }

  private sendSnapshots(): void {
    // chunks novos por jogador (prioridade por distância)
    for (const p of this.playerMap.values()) {
      const pcx = Math.floor(p.x / 16), pcz = Math.floor(p.z / 16);
      const vd = Math.min(p.viewDist, this.cfg.viewDistance);
      // Priorize a área imediata do spawn sem aumentar o lote de quatro por tick.
      const ls = this.chunkScan.get(p) ?? { x: NaN, z: NaN, t: -9999 };
      const interval = p.sentChunks.size < 12 && vd >= 2 ? 4 : 40;
      if (ls.x === pcx && ls.z === pcz && this.tick - ls.t < interval) continue;
      this.chunkScan.set(p, { x: pcx, z: pcz, t: this.tick });
      // descarregar fora de alcance
      for (const k of [...p.sentChunks]) {
        const cx = Math.floor(k / 65536) - 32768, cz = (k % 65536) - 32768;
        if (Math.hypot(cx - pcx, cz - pcz) > vd + 1.5) {
          p.sentChunks.delete(k);
          this.send(p, S2C.UNLOAD_CHUNK, (w) => { w.i32(cx).i32(cz); });
        }
      }
      // carregar ordenado por distância (limitado por tick)
      let sent = 0;
      const pending: Array<[number, number, number]> = [];
      for (let dx = -vd; dx <= vd; dx++) {
        for (let dz = -vd; dz <= vd; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > vd) continue;
          const k = this.chunkKey(pcx + dx, pcz + dz);
          if (!p.sentChunks.has(k)) pending.push([pcx + dx, pcz + dz, d]);
        }
      }
      pending.sort((a, b) => a[2] - b[2]);
      for (const [cx, cz] of pending) {
        if (sent >= 4) break;
        const k = this.chunkKey(cx, cz);
        this.world.request(cx, cz, (c) => {
          if (p.ws.readyState !== p.ws.OPEN) return;
          this.send(p, S2C.CHUNK, (w) => msgChunk(w, cx, cz, c.biomes, compressChunk(c.blocks)));
          p.sentChunks.add(k);
        });
        p.sentChunks.add(k); // marca mesmo antes de chegar para não duplicar
        sent++;
      }
    }

    // spawn/remove por jogador (visão 80 blocos)
    const VIEW_E = 80;
    for (const p of this.playerMap.values()) {
      for (const e of this.ents.entities.values()) {
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        const known = p.knownEntities.has(e.id);
        if (!e.dead && d < VIEW_E && !known) {
          p.knownEntities.add(e.id);
          this.send(p, S2C.ENTITY_SPAWN, (w) => msgEntitySpawn(w, {
            id: e.id, kind: e.kind, x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: e.pitch,
            itemId: e.itemId, itemCount: e.itemCount,
          }));
        } else if (known && (e.dead || d > VIEW_E + 16)) {
          p.knownEntities.delete(e.id);
          this.send(p, S2C.ENTITY_REMOVE, (w) => w.u32(e.id));
        }
      }
      // outros jogadores como entidades
      for (const q of this.playerMap.values()) {
        if (q.id === p.id) continue;
        const d = Math.hypot(q.x - p.x, q.z - p.z);
        const known = p.knownEntities.has(q.id);
        if (d < VIEW_E && !known) {
          p.knownEntities.add(q.id);
          this.send(p, S2C.ENTITY_SPAWN, (w) => msgEntitySpawn(w, {
            id: q.id, kind: MOB.PLAYER, x: q.x, y: q.y, z: q.z, yaw: q.yaw, pitch: q.pitch, name: q.name,
          }));
        } else if (known && d > VIEW_E + 16) {
          p.knownEntities.delete(q.id);
          this.send(p, S2C.ENTITY_REMOVE, (w) => w.u32(q.id));
        }
      }
      // limpar known de entidades mortas já removidas do mapa
      for (const k of [...p.knownEntities]) {
        if (!this.ents.entities.has(k) && !this.playerMap.has(k)) p.knownEntities.delete(k);
      }
    }

    // deltas de entidades
    const deltaList: Array<{ id: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; anim: number; headYaw: number }> = [];
    for (const e of this.ents.entities.values()) {
      deltaList.push({ id: e.id, x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: e.pitch, flags: e.flags, anim: e.anim, headYaw: e.headYaw });
    }
    // players também são entidades para os outros
    for (const p of this.playerMap.values()) {
      deltaList.push({ id: p.id, x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, flags: (p.sneaking ? 2 : 0) | (p.sprinting ? 1 : 0), anim: 0, headYaw: p.yaw });
    }
    if (deltaList.length > 0) this.broadcast(S2C.ENTITY_DELTA, (w) => msgEntityDelta(w, deltaList));

    // spawns de novas entidades para jogadores que ainda não as viram — simplificação:
    // broadcast spawn na criação (ver spawnEntity) e remove acima.
    // estado próprio do jogador (reconciliação)
    for (const p of this.playerMap.values()) {
      this.send(p, S2C.PLAYER_STATE, (w) => {
        w.f32(p.x).f32(p.y).f32(p.z).f32(p.vx).f32(p.vy).f32(p.vz)
          .u8(Math.max(0, Math.min(255, Math.round(p.health)))).u8(Math.round(p.hunger)).u8(Math.round(p.saturation))
          .u16(oxygenForHud(p.oxygen)).u8(p.gamemode).u32(p.seqAck).bool(p.body.flying).u32(p.mountId ?? 0);
      });
    }

    // lista de jogadores (tab) a cada segundo
    if (this.tick % 20 === 0) {
      this.broadcast(S2C.PLAYER_LIST, (w) => {
        w.u8(this.playerMap.size);
        for (const p of this.playerMap.values()) {
          w.u32(p.id).str(p.name).u8(p.gamemode).u16(Math.round(p.ping)).bool(p.op);
        }
      });
    }
  }

  spawnEntity(e: Entity): void {
    this.ents.add(e);
    this.broadcast(S2C.ENTITY_SPAWN, (w) => msgEntitySpawn(w, {
      id: e.id, kind: e.kind, x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: e.pitch,
      itemId: e.itemId, itemCount: e.itemCount,
    }));
  }

  // pings periódicos
  heartbeat(): void {
    for (const p of this.playerMap.values()) {
      // ws ping
      try { (p.ws as unknown as { ping(): void }).ping?.(); } catch { /* ignore */ }
    }
  }
}

function damageItem(s: Stack): boolean {
  if (s.durability === undefined) return false;
  s.durability -= 1;
  return s.durability <= 0;
}
