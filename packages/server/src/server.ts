// GameServer: loop de 20 TPS, WebSocket autoritativo, streaming de chunks,
// interações de bloco, containers, comandos, autosave.

import { WebSocketServer, WebSocket } from 'ws';
import { serveGame } from './web.js';
import {
  C2S, S2C, Writer, Reader, PROTOCOL_VERSION, meleeAttack, receiveHit, SWEEP_DAMAGE, type HitWindow,
  msgInit, msgChunk, msgBlockUpdate, msgEntitySpawn, msgEntityDelta,
  msgContainerOpen, msgContainerUpdate, msgWorldState, msgBattleState, msgBattleEnd,
  BATTLE, BATTLE_RESULT, BATTLE_DISTANCE, BATTLE_IDLE_TICKS, BATTLE_TARGET_COOLDOWN_TICKS,
  MATURITY_TICKS, EVOLVE_RETRY_TICKS, nextForm, evolvedHealth, createDuel, duelAction, battleStats,
  CHUNK_X, CHUNK_Y, CHUNK_Z, TICK_MS, DAY_LENGTH_TICKS, CRAFT2_SIZE,
  B, blockDef, isFluid, Stack, mkStack, emptyStack, isEmpty, itemDef,
  ITEM, FINISH_RECIPE, MOB, ballFor, capturable, capturedKind, raycast, applyWindowAction, readWindowAction,
  pickItem, REGION, type WindowAction, type WindowOutcome, type WindowState, REACH_DISTANCE, MAX_HUNGER, reach, HIT_EFFECT,
  MAX_HEALTH, OXYGEN_MAX, moveRelative, isCollidable, isOpaque, feetInFluid, aabbOverlap, playerAABB,
  blockAABB, isDoor, removeItems, type RangedWeapon, oxygenForHud, stepBreathing, playerTerrainRadius,
  stepPlayer, MOBS, ENTITY_RIDDEN, playerEye, PLAYER_SWIM_HEIGHT, mining, headInFluid, eatFood, gainXp, xpOnDeath, entityAABB,
  stepHunger, EXHAUSTION,
  distanceToBox,
  CHAT_RATE_LIMIT, CHAT_RATE_WINDOW_MS, MAX_MESSAGE_LEN,
  AUTOSAVE_INTERVAL_MS, NETHER_X, NETHER_SCALE, isNetherX,
  isItemEligible, isMobEligible, normalizeWorldTheme, ballItemId,
  type WorldTheme,
} from '@marcocraft/shared';
import { isNight, type AABB } from '@marcocraft/shared';
import { circuitBlock, refreshCircuit } from './circuit.js';
import { ChunkManager } from './chunks.js';
import { groundAt, swimmableVolume } from './habitat.js';
import { EntityManager, Entity, makeArrow, makeEntity, entityRecord, restoreEntity, makeItemDrop, makeXpOrb, recoil, isTerritorialDef, type HitDirection } from './entities.js';
import { ServerPlayer, OpenContainer, BattleSession, newPlayer, GM, heldItem, updateCraftResult, giveItem, applyArmor } from './player.js';
import { Containers, Furnace } from './containers.js';
import { loadConfig, ServerConfig } from './config.js';
import { WorldDb } from './db.js';
import { runCommand } from './commands.js';
import { compressChunk } from '@marcocraft/shared';

interface Position { x: number; y: number; z: number }

const BLOCK_FACE_OFFSETS = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0]] as const;

function validPosition(x: number, y: number, z: number): boolean {
  const limit = CHUNK_X * 32760;
  return x >= -limit && x <= NETHER_X + limit && z >= -limit && z <= limit && Math.abs(y) <= 1_000_000;
}

const WINDOW_KIND_ID = { chest: 0, furnace: 1, workbench: 2 } as const;
/** Distância em que a janela de um bloco se fecha sozinha. Valor sem fonte na wiki. */
const WINDOW_REACH = 8;
/** Item jogado pelo jogador (minecraft.wiki/w/Item_(entity)#Behavior: 40 ticks). */
const THROWN_PICKUP_TICKS = 40;

const MOUNT_REACH = 5;

// Limites contra clientes hostis, folgados para o jogo normal (cerca de 20 a 60 pacotes por segundo). Sem fonte.
/** O maior pacote legítimo tem poucas centenas de bytes. */
const MAX_PACKET_BYTES = 64 * 1024;
/** Uma conexão que voltou de meio minuto parada entrega uns 600 pacotes de uma vez. */
const PACKET_BURST = 2000;
const PACKETS_PER_SECOND = 200;
/** INPUT só guarda teclas e mira, e há clientes que mandam um por quadro: a 240 Hz gastam um quarto do ritmo. */
const INPUT_COST = 0.2;
/** Os clientes trazem o giro para ±π subtraindo voltas: um valor enorme os travaria. */
const MAX_YAW = 1e5;
/** No Criativo os itens vêm do nada: cada um soltado custa 20 ticks de um saldo de 1480. Sem saldo, o gesto é recusado. */
const DROP_COST = 20, DROP_LIMIT = 1480;

/** Danos que ignoram armadura e, por isso, também não causam exaustão (minecraft.wiki/w/Hunger#Energy-intensive_actions). */
const UNARMORED = ['queda', 'fome', 'afogamento'];

/** Quem dá o golpe correndo fica com 60% da velocidade horizontal (minecraft.wiki/w/Melee_attack#Attack_knockback). */
const SPRINT_HIT_SLOWDOWN = 0.6;

function eyeY(p: ServerPlayer): number { return p.y + playerEye(p.body); }

/** Altura do assento, ou undefined se a Espécie não serve de Montaria. */
function seatOf(entity: Entity): number | undefined { return MOBS[entity.kind]?.mount?.seat; }

function isMountable(entity: Entity): boolean { return !entity.dead && seatOf(entity) !== undefined; }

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
  private readonly publicOrigin = process.env.MARCOCRAFT_ORIGIN ?? process.env.BLOCARIA_ORIGIN;

  tick = 0;
  worldTime = 0; // um mundo novo começa ao amanhecer
  weather = 0;      // 0 limpo, 1 chuva, 2 neve (por bioma)
  weatherTimer = 6000;
  spawn = { x: 0, y: 80, z: 0 };
  difficulty: 0 | 1 | 2 | 3 = 2;
  sleeping = false;
  lastAutosave = 0;
  /** Tema do mundo (metadado do save). O tema visual local do cliente não interfere. */
  worldTheme: WorldTheme = 'classic';
  private readonly containers = new Containers(this.db, (x, y, z) => {
    this.loadTerrain(x, z, 0);
    return this.world.getBlock(x, y, z);
  }, () => this.worldTheme);
  rng = Math.random;
  playerColor = 0;
  private readonly weaponReadyAt = new WeakMap<ServerPlayer, number>();
  private readonly attackStart = new WeakMap<ServerPlayer, { id: number; tick: number }>();
  private readonly hitWindows = new WeakMap<ServerPlayer, HitWindow>();
  private nextDuelId = 1;

  async start(): Promise<void> {
    this.cfg = loadConfig(process.cwd());
    this.difficulty = { pacifico: 0, facil: 1, normal: 2, dificil: 3 }[this.cfg.difficulty] as 0 | 1 | 2 | 3;
    await this.openWorld(new URL('./genworker.js', import.meta.url).pathname);

    this.wss = this.publicOrigin
      ? serveGame(this.cfg.port, this.publicOrigin, this.cfg.maxPlayers, MAX_PACKET_BYTES).wss
      : new WebSocketServer({ port: this.cfg.port, maxPayload: MAX_PACKET_BYTES });
    this.wss.on('connection', (ws) => this.onConnection(ws));
    console.log(`[marcocraft] servidor na porta ${this.cfg.port} (seed ${this.cfg.seed})`);

    setInterval(() => {
      const t = Date.now();
      for (const p of this.playerMap.values()) {
        try {
          (p.ws as unknown as { _pt?: number })._pt = t;
          (p.ws as unknown as { ping(): void }).ping();
        } catch { /* ignore */ }
      }
    }, 5000);

    const perfOn = !!process.env.MARCOCRAFT_PERF;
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

  /** Abre o Mundo de `cfg.worldDir` e retoma o que estava gravado. Sem `workerFile`, gera o terreno neste processo. */
  async openWorld(workerFile: string | null): Promise<void> {
    await this.db.open(this.cfg.worldDir);
    // O tema gravado no mundo tem precedência; a configuração só vale para mundos novos.
    const savedTheme = this.db.getMeta('worldTheme');
    this.worldTheme = savedTheme ? normalizeWorldTheme(savedTheme) : normalizeWorldTheme(this.cfg.worldTheme);
    this.db.setMeta('worldTheme', this.worldTheme);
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

    // restaurar entidades persistidas (kinds/itens fora do tema do mundo são descartados)
    for (const r of this.db.loadEntities()) {
      try {
        const e = restoreEntity(JSON.parse(r.json), this.tick, this.worldTheme);
        if (e) this.ents.add(e);
      } catch { /* ignora */ }
    }

    this.containers.resume();
  }

  shutdown(): void {
    console.log('[marcocraft] salvando e saindo...');
    const saved = this.trySave();
    for (const p of this.playerMap.values()) {
      this.send(p, S2C.KICK, (w) => w.str('Servidor fechado'));
      p.ws.close();
    }
    this.world.dispose();
    this.db.close();
    process.exit(saved ? 0 : 1);
  }

  /** Fichas de quem já saiu e ainda não estão no banco. */
  private readonly departed = new Map<string, string>();

  /**
   * Grava o Mundo inteiro num só instante. Jogadores, Recipientes, itens soltos e terreno trocam itens
   * entre si: gravar só uma parte perderia ou duplicaria o que estava no meio do caminho.
   * Se algo falhar, nada muda no banco, o erro sobe e a próxima chamada tenta tudo de novo.
   */
  saveAll(): void {
    const confirm = this.db.transaction(() => this.writeAll());
    for (const done of confirm) done();
    this.departed.clear();
  }

  /** `saveAll` que registra o erro e devolve false, para não derrubar o servidor. */
  trySave(): boolean {
    try {
      this.saveAll();
      return true;
    } catch (e) {
      console.error('[marcocraft] falha ao salvar; nada foi gravado:', e);
      return false;
    }
  }

  private writeAll(): Array<() => void> {
    for (const [name, json] of this.departed) this.db.savePlayer(name, json);
    for (const p of this.playerMap.values()) this.db.savePlayer(p.name.toLowerCase(), playerRecord(p));
    const rows: Array<{ id: number; json: string }> = [];
    for (const e of this.ents.entities.values()) {
      const record = entityRecord(e, this.tick);
      if (record) rows.push({ id: e.id, json: JSON.stringify(record) });
    }
    this.db.saveEntities(rows);
    this.db.setMeta('time', String(this.worldTime));
    this.db.setMeta('weather', String(this.weather));
    this.db.setMeta('spawn', JSON.stringify(this.spawn));
    this.db.setMeta('banned', JSON.stringify([...this.banned]));
    this.db.setMeta('ops', JSON.stringify([...this.ops]));
    this.db.setMeta('worldTheme', this.worldTheme);
    return [this.world.saveAll(), this.containers.save()];
  }

  /**
   * Converte explicitamente o tema do mundo, com backup prévio do SQLite.
   * Só pode ser chamada sem jogadores conectados; a mudança vale no próximo início.
   */
  convertWorldTheme(theme: WorldTheme): { backup: string; theme: WorldTheme } {
    if (this.playerMap.size > 0) throw new Error('Saia do mundo antes de converter o tema.');
    const next = normalizeWorldTheme(theme);
    if (next === this.worldTheme) return { backup: '', theme: next };
    const backup = this.db.backupWorld('theme-' + this.worldTheme + '-para-' + next);
    this.worldTheme = next;
    this.db.setMeta('worldTheme', next);
    for (const [id, e] of [...this.ents.entities]) {
      if (!isMobEligible(e.kind, next) || (e.kind === MOB.ITEM_DROP && !isItemEligible(e.itemId ?? 0, next))) {
        this.ents.entities.delete(id);
      }
    }
    return { backup, theme: next };
  }

  // ---- conexão ------------------------------------------------------------

  private onConnection(ws: WebSocket): void {
    this.sockets.add(ws);
    let player: ServerPlayer | null = null;
    const deadline = setTimeout(() => { if (!player) ws.terminate(); }, 10000);
    ws.binaryType = 'arraybuffer';
    let credit = PACKET_BURST, last = Date.now(), errors = 0;
    ws.on('message', (data: ArrayBuffer | Buffer) => {
      if (credit < 0) return;
      const buf = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      const now = Date.now();
      credit = Math.min(PACKET_BURST, credit + (now - last) / 1000 * PACKETS_PER_SECOND) - (buf[0] === C2S.INPUT ? INPUT_COST : 1);
      last = now;
      if (credit < 0) {
        if (player) this.kick(player, 'Pacotes demais');
        else ws.close();
        return;
      }
      try {
        const r = new Reader(buf);
        const op = r.u8();
        if (!player) {
          if (op === C2S.HELLO) player = this.onHello(ws, r);
          return;
        }
        // Uma sessão derrubada ainda pode enviar pacotes até o socket fechar, e o inventário dela já foi gravado.
        if (this.playerMap.get(player.id) === player) this.onPacket(player, op, r);
      } catch (e) {
        // Poucos por conexão, para um cliente quebrado não encher o registro.
        if (++errors <= 3) console.error(`packet error op=${buf[0]?.toString(16)} len=${buf.byteLength}`, e);
        if (this.publicOrigin) ws.terminate();
      }
    });
    ws.on('close', () => {
      clearTimeout(deadline);
      this.sockets.delete(ws);
      if (player && this.playerMap.has(player.id)) this.onLeave(player);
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
    const name = r.str().slice(0, 24).trim();
    if (version !== PROTOCOL_VERSION) {
      this.send(ws, S2C.KICK, (w) => w.str('O jogo foi atualizado. Recarregue a página para entrar.'));
      ws.close();
      return null;
    }
    if (!name) { ws.close(); return null; }
    // O nome chega a todos os clientes, inclusive antigos que o inserem como marcação.
    if (/[<>\p{Cc}\p{Cf}]/u.test(name)) {
      this.send(ws, S2C.KICK, (w) => w.str('Nome inválido. Não use < ou > nem caracteres invisíveis.'));
      ws.close();
      return null;
    }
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
      if (this.publicOrigin) {
        this.send(ws, S2C.KICK, (w) => w.str('Nome em uso. Escolha outro nome.'));
        ws.close();
        return null;
      }
      const old = this.playerMap.get(oldId);
      if (old) this.kick(old, 'Reconectado em outra sessão');
    }

    const p = newPlayer(this.allocId(), ws, name);
    // Em servidor público, um apelido sem senha não autentica um operador.
    p.op = !this.publicOrigin && this.ops.has(low);
    if (!this.publicOrigin && this.ops.size === 0) {
      this.ops.add(low);
      p.op = true;
      this.db.setMeta('ops', JSON.stringify([...this.ops]));
    }
    const retained: Stack[] = [];
    let needsSpawn = true;
    const saved = this.departed.get(low) ?? this.db.loadPlayer(low);
    this.departed.delete(low);
    if (saved) {
      try {
        const d = JSON.parse(saved);
        p.x = d.x; p.y = d.y; p.z = d.z; p.yaw = d.yaw ?? 0; p.pitch = d.pitch ?? 0;
        needsSpawn = !validPosition(p.x, p.y, p.z);
        p.health = d.health ?? p.health; p.hunger = d.hunger ?? p.hunger;
        // A regra antiga gravava fome fracionada; a do Java usa pontos inteiros.
        p.hunger = Math.round(p.hunger);
        p.exhaustion = d.exhaustion ?? 0; p.foodTicks = d.foodTicks ?? 0;
        p.saturation = d.saturation ?? 5; p.xp = d.xp ?? 0; p.level = d.level ?? 0;
        p.gamemode = d.gamemode ?? 0;
        const clean = (s: Stack | null | undefined) => this.sanitizeStack(s);
        p.inventory = (d.inventory ?? []).map((s: Stack | null) => clean(s));
        while (p.inventory.length < 36) p.inventory.push(emptyStack());
        p.armor = (d.armor ?? []).map((s: Stack | null) => clean(s));
        while (p.armor.length < 4) p.armor.push(emptyStack());
        p.offhand = clean(d.offhand);
        if (!isEmpty(d.cursorItem)) { const s = clean(d.cursorItem); if (!isEmpty(s)) retained.push(s); }
        if (Array.isArray(d.craftGrid)) retained.push(...d.craftGrid.map((s: Stack | null) => clean(s)).filter((s: Stack) => !isEmpty(s)));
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
      playerId: p.id, seed: this.cfg.seed, allowSelfModeChange: this.cfg.allowSelfModeChange === true, allowSelfTeleport: this.cfg.allowSelfTeleport === true,
      spawnX: this.spawn.x, spawnY: this.spawn.y, spawnZ: this.spawn.z,
      gamemode: p.gamemode, time: this.worldTime, difficulty: this.difficulty, motd: this.cfg.motd,
      health: p.health, hunger: p.hunger, saturation: p.saturation, xp: p.xp, level: p.level,
      posX: p.x, posY: p.y, posZ: p.z, yaw: p.yaw, pitch: p.pitch, worldTheme: this.worldTheme,
    }));
    this.sendInventory(p);
    this.broadcastChat(`<yellow>${name} entrou no jogo</yellow>`);
    this.sendWorldState(p);
    return p;
  }

  /** Pilha vazia para item desconhecido ou bloqueado no tema atual do mundo. */
  private sanitizeStack(s: Stack | null | undefined, theme: WorldTheme = this.worldTheme): Stack {
    if (!s || isEmpty(s) || !itemDef(s.id) || !isItemEligible(s.id, theme)) return emptyStack();
    return s;
  }

  private onLeave(p: ServerPlayer): void {
    if (this.playerMap.get(p.id) !== p) return;
    if (p.duel) this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
    this.dismountPlayer(p);
    this.departed.set(p.name.toLowerCase(), playerRecord(p));
    this.playerMap.delete(p.id);
    this.nameIndex.delete(p.name.toLowerCase());
    this.trySave();
    this.broadcastChat(`<yellow>${p.name} saiu do jogo</yellow>`);
  }

  allocId(): number {
    // ids de jogadores ocupam faixa alta; entidades alocam por entities.ts
    let id = 1_000_000 + Math.floor(Math.random() * 1_000_000);
    while (this.playerMap.has(id)) id++;
    return id;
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
      this.worldTime = 0; // amanhece
      this.broadcast(S2C.CHAT, (w) => w.str('A noite passou...').str('').str(''));
      for (const p of awake) p.sleeping = false;
      this.broadcastWorldState();
    }

    for (const p of this.playerMap.values()) this.tickPlayer(p);
    this.tickBattles();
    this.ents.tick(this.tick);
    this.ents.trySpawn(this.tick);
    this.closeStaleWindows();
    this.tickFurnaces();

    // snapshots 20 Hz
    this.sendSnapshots();

    if (this.tick - this.lastAutosave > AUTOSAVE_INTERVAL_MS / TICK_MS) {
      this.lastAutosave = this.tick;
      this.trySave();
    }
  }

  isDay(): boolean {
    return !isNight(this.worldTime);
  }

  // ---- jogadores ------------------------------------------------------------

  players(): ServerPlayer[] { return [...this.playerMap.values()]; }

  mountPlayer(p: ServerPlayer, id: number): string {
    if (this.playerMap.get(p.id) !== p || p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) {
      return 'Você não pode montar agora.';
    }
    if (p.mountId !== undefined) return 'Você já está montado.';
    if (p.duel) return 'Termine o duelo primeiro.';
    const mount = this.ents.byId(id);
    if (!mount || !isMountable(mount) || !isNearMount(p, mount)) {
      return 'Aproxime-se a até 5 blocos de uma criatura voadora que possa ser montada.';
    }
    if (mount.duelPlayerId !== undefined) return 'Essa criatura está em um duelo.';
    if (mount.riderId !== undefined) return 'Essa criatura já está montada.';
    if (!this.clearSight(p, mount.x, mount.y + mount.height / 2, mount.z)) return 'Há um bloco entre você e a criatura.';

    const b = p.body;
    const half = b.width / 2;
    const seat = seatOf(mount)!;
    const top = mount.y + seat + b.height;
    const fits = (sx: number, sz: number): boolean => {
      for (let y = Math.floor(mount.y); y < Math.ceil(top); y++) {
        for (let z = Math.floor(sz - half); z < Math.ceil(sz + half); z++) {
          for (let x = Math.floor(sx - half); x < Math.ceil(sx + half); x++) {
            if (isCollidable(this.world.getBlock(x, y, z))) return false;
          }
        }
      }
      return true;
    };
    // Encostada numa parede, a criatura estreita deixa o jogador sem lugar: ela se afasta sem trocar de coluna.
    const margin = half + 1e-6; // sem a folga, o arredondamento pode encostar no bloco vizinho
    const inColumn = (v: number): number => Math.min(Math.max(v, Math.floor(v) + margin), Math.floor(v) + 1 - margin);
    const seats = [[mount.x, mount.z], [inColumn(mount.x), mount.z], [mount.x, inColumn(mount.z)], [inColumn(mount.x), inColumn(mount.z)]] as const;
    const place = seats.find(([x, z]) => fits(x, z));
    if (!place) return 'Não há espaço para montar aqui.';

    p.mountId = mount.id;
    mount.riderId = p.id;
    p.flightBeforeMount = b.flying;
    b.flying = true;
    p.fallStartY = undefined;
    [p.x, p.z] = [b.x, b.z] = place;
    p.y = b.y = mount.y + seat;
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
      mount.path = undefined;
      mount.anim = 0;
      // Passa a morar onde foi deixada, com a altura do chão dali.
      mount.swimTo = undefined;
      if (mount.home) mount.home = [mount.x, groundAt(this.world, mount.x, mount.z) ?? mount.y, mount.z];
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
    mount.y = mount.body.y = p.y - seatOf(mount)!;
    mount.z = mount.body.z = p.z;
    mount.vx = mount.body.vx = p.vx;
    mount.vy = mount.body.vy = p.vy;
    mount.vz = mount.body.vz = p.vz;
    // Nos jogadores, yaw 0 aponta para -Z; nas criaturas, para +Z.
    mount.yaw = mount.headYaw = p.yaw + Math.PI;
    mount.pitch = 0;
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

    const step = stepPlayer(b, { keys: p.keys, yaw: p.yaw, pitch: p.pitch, hunger: p.hunger,
      seat: mount && seatOf(mount), creative: p.gamemode === GM.CRIATIVO, using: !!p.eating }, this.ents.getBlock);
    Object.assign(b, step.body);
    p.sneaking = step.sneaking;
    p.sprinting = step.sprinting;
    p.sprintSpent &&= step.sprinting;
    p.moved = step.distance;
    if (!mount) p.exhaustion += step.exhaustion;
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
      const start = Math.max(p.fallStartY ?? beforeY, p.y);
      // Cada tick em lava reduz a queda à metade (minecraft.wiki/w/Lava).
      p.fallStartY = feetInFluid(this.ents.getBlock, b) === 'lava' ? p.y + (start - p.y) / 2 : start;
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
    const food = stepHunger(p, p.health, this.difficulty);
    Object.assign(p, food.state);
    p.health = Math.min(MAX_HEALTH, p.health + food.heal);
    if (food.damage) this.damagePlayer(p, food.damage, 'fome');

    // afogamento
    const eye = eyeY(p);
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

  /** Devolve se causou dano. `view`: direção do golpe corpo a corpo; sem ela o recuo afasta de quem causou o dano. */
  damagePlayer(p: ServerPlayer, dmg: number, cause: string, fromId = -1, view?: HitDirection): boolean {
    if (p.dead || p.gamemode !== GM.SOBREVIVENCIA) return false;
    if (fromId >= 0) {
      const hit = receiveHit(this.hitWindows.get(p), this.tick, dmg);
      if (!hit.damage) return false;
      this.hitWindows.set(p, hit.window);
      dmg = hit.damage;
      p.lastAttackerId = fromId;
      const from = this.playerMap.get(fromId) ?? this.ents.byId(fromId);
      if (from) Object.assign(p.body, recoil(p.body, view ?? { dx: p.x - from.x, dz: p.z - from.z }, hit.fresh));
    }
    const real = UNARMORED.includes(cause) ? dmg : applyArmor(p, dmg);
    if (!UNARMORED.includes(cause)) p.exhaustion += EXHAUSTION.hurt;
    p.health -= real;
    const source = fromId >= 0 ? this.playerMap.get(fromId) ?? this.ents.byId(fromId) : undefined;
    this.send(p, S2C.DAMAGE, (w) => w.f32(real).str(cause).f32(source ? Math.atan2(p.x - source.x, p.z - source.z) : NaN));
    this.sendEffect(p.id, 1); // vermelho
    this.sendSoundAt(p.x, p.y, p.z, 'hurt', 0.7);
    if (p.health <= 0) {
      p.health = 0;
      p.dead = true;
      p.eating = undefined;
      if (p.duel) this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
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
    this.ents.dropXp(p.x, p.y + 0.5, p.z, xpOnDeath(p.level));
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
    p.exhaustion = p.foodTicks = 0;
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

  respawnPosition(p: ServerPlayer): Position {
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
    if (p.duel) this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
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
        if (!(Math.abs(yaw) <= MAX_YAW) || !Number.isFinite(pitch)) break;
        if (p.duel && hotbarSlot !== p.duel.allySlot) {
          this.endBattle(p, BATTLE_RESULT.ABORTED, 'Você trocou de Slot; duelo interrompido.', { cooldownTarget: false });
        }
        p.keys = keys;
        p.yaw = yaw; p.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));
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
        const id = this.world.getBlock(x, y, z);
        // O cliente repete o pedido quando fica sem notícias; a quebra em andamento continua de onde está.
        if (p.digPos?.every((value, i) => value === [x, y, z, id][i])) break;
        p.digPos = [x, y, z, id];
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
        // Quebrar um bloco zera a Carga em qualquer Modo de jogo (minecraft.wiki/w/Melee_attack#Attack_cooldown).
        if (id !== B.AIR) this.trackWeapon(p).tick = this.tick;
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
      case C2S.SWING:
        if (!p.dead && p.gamemode !== GM.ESPECTADOR) p.swings = (p.swings + 1) & 255;
        break;
      case C2S.BATTLE_ACTION: {
        // Exatamente u32 duelId + u16 turno + u8 ação; truncado ou com sobra é ignorado.
        if (r.remaining !== 7) break;
        const duelId = r.u32(), turn = r.u16(), action = r.u8();
        this.handleBattleAction(p, action, duelId, turn);
        break;
      }
      case C2S.USE_ITEM: {
        this.useItem(p, r.i32(), r.i16(), r.i32(), r.u8());
        break;
      }
      case C2S.CHAT: {
        const text = r.str().slice(0, MAX_MESSAGE_LEN);
        this.onChat(p, text);
        break;
      }
      case C2S.INV_CLOSE: {
        if (p.duel) this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
        this.returnItems(p, this.takeTemporaryItems(p));
        this.sendInventory(p);
        break;
      }
      case C2S.WINDOW_ACTION: {
        const request = readWindowAction(r);
        if (!request) break;
        if (p.duel) {
          // Nenhuma mutação de Slot durante o duelo: aborta sem ganho e devolve o estado confirmado.
          this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
          this.send(p, S2C.WINDOW_ACK, (w) => w.u16(request.seq));
          this.sendInventory(p);
          break;
        }
        this.applyWindow(p, request.action);
        this.send(p, S2C.WINDOW_ACK, (w) => w.u16(request.seq));
        break;
      }
      case C2S.SWAP_HANDS: {
        if (p.duel) { this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false }); break; }
        if (p.dead || p.gamemode === GM.ESPECTADOR) break;
        const slot = 27 + p.hotbarSlot;
        [p.inventory[slot], p.offhand] = [p.offhand, p.inventory[slot]];
        this.sendInventory(p);
        break;
      }
      case C2S.DROP_ITEM: {
        if (p.duel) { this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false }); break; }
        const s = heldItem(p);
        if (!p.dead && p.gamemode !== GM.ESPECTADOR && !isEmpty(s)) {
          const count = Math.min(r.u8() || 1, s.count);
          if (this.canDrop(p, 1)) {
            this.throwItem(p, { ...s, count });
            s.count -= count;
            if (s.count <= 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
          }
          this.sendInventory(p); // recusado, desfaz o que o cliente previu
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
        p.touch = r.remaining > 0 && r.u8() === 1; // clientes antigos não enviam este byte
        break;
      }
      case C2S.PICK_BLOCK: {
        if (p.duel) { this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false }); break; }
        if (p.dead || p.gamemode === GM.ESPECTADOR) break;
        if (!this.canDrop(p, 0)) break;
        const picked = pickItem(p.inventory, p.hotbarSlot, r.u16(), p.gamemode === GM.CRIATIVO);
        if (!picked) break;
        p.inventory = picked.inventory;
        p.hotbarSlot = picked.hotbarSlot;
        this.returnItems(p, [picked.displaced]);
        this.sendInventory(p);
        this.send(p, S2C.HELD_SLOT, (w) => w.u8(p.hotbarSlot));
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
    // Nome e texto crus vão no fim do pacote; o primeiro campo serve clientes antigos.
    const legacy = `<${p.op ? 'gold' : 'white'}>${p.name}</${p.op ? 'gold' : 'white'}>: ${this.escape(text)}`;
    this.broadcast(S2C.CHAT, (w) => w.str(legacy).str(p.name).str(text));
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
    const eye = eyeY(p);
    const limit = blockReach(p);
    if (distanceToBox(p.x, eye, p.z, blockAABB(x, y, z)) > limit) return false;
    const shape = blockDef(this.world.getBlock(x, y, z)).shape;
    return !shape || shape.boxes.some(box => distanceToBox(p.x - x, eye - y, p.z - z, box) <= limit);
  }

  private tickDig(p: ServerPlayer): void {
    if (this.tick < p.digReadyAt) return;
    const [x, y, z, original] = p.digPos!;
    const id = this.world.getBlock(x, y, z);
    if (id === B.AIR || id !== original || p.sleeping || p.gamemode !== GM.SOBREVIVENCIA ||
        !this.canReachBlock(p, x, y, z)) {
      this.abortDig(p);
      return;
    }
    const held = heldItem(p);
    const submerged = headInFluid(this.ents.getBlock, p.body, playerEye(p.body)) === 'water';
    const { ticks, progress, stage, harvest, delay, wear } = mining(id, held.id, { onGround: p.body.onGround, submerged }, p.digProgress);
    if (!Number.isFinite(ticks)) { this.abortDig(p); return; }
    p.digProgress = progress;
    this.broadcast(S2C.DIG_PROGRESS, (w) => { w.i32(x).i16(y).i32(z).u8(stage); });
    if (progress === 1) {
      p.digReadyAt = this.tick + delay + 1;
      this.breakBlock(x, y, z, p, harvest);
      p.exhaustion += EXHAUSTION.mine;
      this.trackWeapon(p).tick = this.tick;
      if (wear) {
        if (this.wearItem(p, held, wear)) p.inventory[27 + p.hotbarSlot] = emptyStack();
        this.sendInventory(p);
      }
      p.digPos = undefined;
    }
  }

  /** Avisa quem minerava: sem isto o cliente continuaria a animação sem quebrar nada. */
  private abortDig(p: ServerPlayer): void {
    const [x, y, z] = p.digPos!;
    p.digPos = undefined;
    this.send(p, S2C.DIG_ABORT, (w) => w.i32(x).i16(y).i32(z));
  }

  breakBlock(x: number, y: number, z: number, p: ServerPlayer | null, canDrop: boolean): void {
    const id = this.world.getBlock(x, y, z);
    if (id === B.AIR || id === B.BEDROCK) return;
    const def = blockDef(id);
    this.emptyBlock(x, y, z, id);
    this.world.setBlock(x, y, z, B.AIR);
    this.broadcastBlock(x, y, z, B.AIR);
    if (circuitBlock(id)) this.updateCircuit(x, y, z);
    this.sendSoundAt(x + 0.5, y + 0.5, z + 0.5, `break_${def.soundType}`, 1);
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
    this.loadTerrain(p.x, p.z, blockReach(p) + 2);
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
    this.containers.placed({ x: tx, y: ty, z: tz }, p.sneaking);
    if (door) {
      this.world.setBlock(tx, ty + 1, tz, B.DOOR_C_T);
      this.broadcastBlock(tx, ty + 1, tz, B.DOOR_C_T);
    }
    this.sendSoundAt(tx + 0.5, ty + 0.5, tz + 0.5, `place_${blockDef(bid).soundType}`, 1);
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
    if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR || !this.canReachBlock(p, x, y, z)) return;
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
      case 'workbench': case 'chest': case 'furnace':
        this.openWindow(p, def.interact, x, y, z);
        break;
      case 'bed': {
        p.bedX = x; p.bedY = y; p.bedZ = z;
        if (this.isDay()) {
          this.notify(p, 'Você só pode dormir à noite.');
        } else {
          p.sleeping = true;
          this.notify(p, 'Dormindo...');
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
      this.notify(p, 'O destino do portal está fora do mundo.');
      return;
    }
    this.loadTerrain(nx, nz, 12); // inclui os blocos do portal e da plataforma no limite da busca
    const arrival = this.findPortalArrival(p, nx, nz);
    this.relocatePlayer(p, arrival, -60);
    this.notify(p, toNether ? 'Você atravessou para o Nether.' : 'Você voltou do Nether.');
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
      const old = this.world.getBlock(x, y, z);
      if (old === id) return;
      this.emptyBlock(x, y, z, old);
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

  /**
   * Aviso passageiro, mostrado acima da barra rápida e fora do chat (minecraft.wiki/w/Heads-up_display#Action_bar).
   * Texto puro; nome e texto vazios no fim de `CHAT` o distinguem.
   */
  notify(p: ServerPlayer, msg: string): void {
    this.send(p, S2C.CHAT, (w) => w.str(msg).str('').str(''));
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
      this.notify(p, 'Você precisa de Cápsulas de Centelha para disparar.');
      return;
    }
    this.weaponReadyAt.set(p, this.tick + ranged.cooldownTicks);
    const pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, p.pitch));
    const [dx, dz] = moveRelative(p.yaw, 0, -1, Math.cos(pitch));
    const shot = makeArrow(p.id, p.x, eyeY(p), p.z, dx, Math.sin(pitch), dz, ranged.damage,
      { speed: ranged.speed, playerShot: true });
    shot.removeAt = this.tick + 50;
    this.ents.add(shot);
    this.sendSoundAt(p.x, eyeY(p), p.z, 'arrow_shoot', 0.7);
    if (survival) {
      if (this.wearItem(p, held)) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendInventory(p);
    }
  }

  private tickEating(p: ServerPlayer): void {
    const use = p.eating!;
    const held = heldItem(p);
    const creative = p.gamemode === GM.CRIATIVO;
    if (p.sleeping || p.gamemode === GM.ESPECTADOR || (p.hunger >= MAX_HUNGER && !creative) ||
        use.slot !== p.hotbarSlot || use.stack !== held || isEmpty(held)) {
      p.eating = undefined;
      return;
    }
    if ((this.tick - use.started) % 11 === 1) this.sendSoundAt(p.x, p.y, p.z, 'eat', .6);
    const result = eatFood(held.id, this.tick - use.started, p.hunger, p.saturation, creative);
    if (!result) return;
    p.eating = undefined;
    Object.assign(p, result);
    if (p.gamemode === GM.SOBREVIVENCIA && --held.count === 0) p.inventory[27 + p.hotbarSlot] = emptyStack();
    this.sendSoundAt(p.x, p.y, p.z, 'burp', 0.6);
    this.sendInventory(p);
  }

  private useItem(p: ServerPlayer, tx: number, ty: number, tz: number, face: number): void {
    if (p.duel) {
      // Soltar a Esfera ou qualquer outro uso durante o duelo perde a posse: interrompe sem ganho.
      this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
      return;
    }
    if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR) return;
    const held = heldItem(p);
    if (isEmpty(held)) return;
    const def = itemDef(held.id);
    if (!def) return;
    if (def.ranged) { this.fireGear(p, held, def.ranged); return; }
    if (def.kind === 'food') {
      if (p.hunger >= MAX_HUNGER && p.gamemode !== GM.CRIATIVO) return;
      if (p.eating?.stack !== held) p.eating = { slot: p.hotbarSlot, stack: held, started: this.tick };
      return;
    }
    const direction = BLOCK_FACE_OFFSETS[face];
    if (!direction || !this.canReachBlock(p, tx, ty, tz)) return;
    this.loadTerrain(p.x, p.z, blockReach(p) + 2);
    // Mire na face clicada. Usar o centro do bloco pode atravessar o chão antes de chegar à face de cima.
    if (!this.clearSight(p, tx + 0.5 + direction[0] * 0.5, ty + 0.5 + direction[1] * 0.5,
      tz + 0.5 + direction[2] * 0.5, { x: tx, y: ty, z: tz })) return;
    const species = capturedKind(held.id);
    if (species !== undefined) {
      if (!isItemEligible(held.id, this.worldTheme) || !isMobEligible(species, this.worldTheme)) {
        this.notify(p, 'Esta criatura não existe neste mundo.');
        return;
      }
      if (held.count !== 1 || face !== 1) return;
      const x = tx + 0.5, y = ty + 1, z = tz + 0.5;
      if (Math.hypot(x - p.x, y - p.y, z - p.z) > REACH_DISTANCE ||
          !isCollidable(this.world.getBlock(tx, ty, tz)) || !this.clearSight(p, x, y + 0.3, z)) return;
      const mob = makeEntity(species, x, y, z);
      const half = mob.width / 2;
      for (let bx = Math.floor(x - half); bx < x + half; bx++)
        for (let bz = Math.floor(z - half); bz < z + half; bz++)
          for (let by = Math.floor(y); by < y + mob.height; by++)
            if (by >= CHUNK_Y || isCollidable(this.world.getBlock(bx, by, bz))) {
              this.notify(p, 'Escolha um lugar com mais espaço.');
              return;
            }
      if (mob.def!.aquatic && !mob.def!.flying && !swimmableVolume(this.world.getBlock.bind(this.world), x, y, z, mob.width, mob.height)) {
        this.notify(p, 'Esta criatura vive na água. Solte-a num volume de água que caiba o corpo inteiro.');
        return;
      }
      mob.kept = true;
      mob.owner = p.name;
      p.inventory[27 + p.hotbarSlot] = mkStack(ballFor(species), 1);
      this.ents.add(mob);
      this.sendInventory(p);
      this.sendSoundAt(x, y, z, 'release', .8);
      this.notify(p, isTerritorialDef(mob.def) ? 'Criatura liberada.' : 'Criatura liberada. Ela vai acompanhar você.');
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
        if (p.gamemode === GM.SOBREVIVENCIA && this.wearItem(p, held)) {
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
        if (p.gamemode === GM.SOBREVIVENCIA) this.wearItem(p, held);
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
    const held = heldItem(p);
    if (distanceToBox(p.x, eyeY(p), p.z, box) > reach(p.gamemode === GM.CRIATIVO, held.id).entity ||
        !this.clearSight(p, victim.x, (box.minY + box.maxY) / 2, victim.z)) return;

    const start = this.trackWeapon(p);
    const { damage, wear, kind } = meleeAttack(this.tick - start.tick, held.id, {
      falling: p.fallStartY !== undefined && p.fallStartY > p.y, sprinting: p.sprinting && !p.sprintSpent,
      still: p.body.onGround && p.moved <= 0.1,
    });
    start.tick = this.tick;
    const [dx, dz] = moveRelative(p.yaw, 0, -1, 1);
    const strike = (id: number, amount: number, sprint = false) => {
      const player = this.playerMap.get(id);
      return player ? this.damagePlayer(player, amount, `ataque de ${p.name}`, p.id, { dx, dz, sprint })
        : this.ents.damage(this.ents.byId(id)!, amount, p.id, { dx, dz, sprint });
    };
    if (!strike(targetId, damage, kind === 'knockback')) {
      this.sendSoundAt(p.x, p.y, p.z, 'swing', .8);
      return;
    }
    this.sendEffect(targetId, HIT_EFFECT[kind]);
    // O catálogo de sons não tem um nome próprio para o golpe de corrida; toca o forte.
    this.sendSoundAt(p.x, p.y, p.z, kind === 'crit' ? 'attack_crit' : kind === 'sweep' ? 'attack_sweep'
      : kind === 'weak' ? 'attack_weak' : 'attack_strong', 0.7);
    p.exhaustion += EXHAUSTION.attack;
    if (kind === 'knockback') {
      p.sprintSpent = true;
      p.body.vx *= SPRINT_HIT_SLOWDOWN; p.body.vz *= SPRINT_HIT_SLOWDOWN;
    }
    if (kind === 'sweep') for (const id of this.sweptBy(p, targetId, box)) strike(id, SWEEP_DAMAGE);
    if (p.gamemode === GM.SOBREVIVENCIA && wear && held.durability !== undefined) {
      if (this.wearItem(p, held, wear)) p.inventory[27 + p.hotbarSlot] = emptyStack();
      this.sendInventory(p);
    }
  }

  /** Vizinhos do alvo atingidos pela varredura (minecraft.wiki/w/Melee_attack#Sweep_attack). */
  private sweptBy(p: ServerPlayer, targetId: number, target: AABB): number[] {
    const area = { minX: target.minX - 1, maxX: target.maxX + 1, minY: target.minY - 0.25, maxY: target.maxY + 0.25,
      minZ: target.minZ - 1, maxZ: target.maxZ + 1 };
    const near = (e: Position, box: AABB) => aabbOverlap(area, box) && Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z) < 3;
    const ids: number[] = [];
    for (const e of this.ents.entities.values()) {
      if (e.def && !e.dead && e.id !== targetId && near(e, entityAABB(e))) ids.push(e.id);
    }
    if (this.cfg.pvp) for (const q of this.playerMap.values()) {
      if (q !== p && q.id !== targetId && near(q, playerAABB(q.x, q.y, q.z, q.body.height))) ids.push(q.id);
    }
    return ids;
  }

  private clearSight(p: ServerPlayer, x: number, y: number, z: number, target?: Position): boolean {
    const eye = eyeY(p);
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
    const held = heldItem(p);
    const def = e.def;
    // Alvo reservado para duelo não pode ser capturado, domesticado, montado ou alvo de outro gesto.
    if (e.duelPlayerId !== undefined) return;
    const allyKind = capturedKind(held.id);
    if (allyKind !== undefined) {
      if (!isItemEligible(held.id, this.worldTheme) || !isMobEligible(e.kind, this.worldTheme)) {
        this.notify(p, 'Esta criatura não existe neste mundo.');
        return;
      }
      this.startBattle(p, e, allyKind);
      return;
    }
    if (held.id === ITEM.POKEBOLA || held.id === ITEM.ESFERA_MESTRA) {
      // A captura é própria do jogo e conserva o Alcance dela.
      if (!isItemEligible(held.id, this.worldTheme) || !isMobEligible(e.kind, this.worldTheme) ||
          held.count < 1 || Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z) > REACH_DISTANCE || !capturable(e.kind) || e.riderId !== undefined || e.tameOwner ||
          e.duelPlayerId !== undefined ||
          !this.clearSight(p, e.x, e.y + e.height / 2, e.z)) {
        this.notify(p, 'Não foi possível capturar. Mire em uma criatura livre e próxima.');
        return;
      }
      if (held.id !== ballFor(e.kind)) {
        this.notify(p, def.legendary ? 'Criatura lendária: só a Esfera Mestra a captura.'
          : def.mythical ? 'Criatura mítica: só a Esfera Mestra a captura.'
          : 'Guarde a Esfera Mestra para uma lendária. Esta cabe na esfera comum.');
        return;
      }
      // A captura não gera drops. Valide o espaço antes de remover a entidade.
      const slot = 27 + p.hotbarSlot;
      if (held.count > 1) {
        const free = p.inventory.findIndex(isEmpty);
        if (free < 0) { this.notify(p, 'Libere um espaço no inventário.'); return; }
        p.inventory[free] = mkStack(held.id, held.count - 1);
      }
      const ball = mkStack(ballItemId(e.kind), 1);
      p.inventory[slot] = ball;
      this.sendSoundAt(e.x, e.y, e.z, 'capture', .8);
      this.ents.entities.delete(e.id);
      for (const viewer of this.playerMap.values()) {
        viewer.knownEntities.delete(e.id);
        this.send(viewer, S2C.ENTITY_REMOVE, w => w.u32(e.id));
      }
      this.sendInventory(p);
      this.notify(p, 'Captura concluída! Confira o inventário.');
      return;
    }
    if (distanceToBox(p.x, eyeY(p), p.z, entityAABB(e)) > reach(p.gamemode === GM.CRIATIVO, held.id).entity) return;
    // domesticar luvar com osso
    if (def.tameItem === held.id && !e.tameOwner) {
      if (Math.random() < 0.4) {
        e.tameOwner = p.name;
        this.notify(p, `${def.name} agora é seu!`);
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
      this.wearItem(p, held);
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
    // agachado + interagir na própria criatura solta: alterna seguir/esperar (territoriais sempre guardam o território)
    if (p.sneaking && e.owner === p.name && held.id !== def.foodItem && !isTerritorialDef(e.def) && !e.home) {
      e.followOff = !e.followOff;
      this.notify(p, e.followOff ? `${def.name} vai esperar aqui.` : `${def.name} vai acompanhar você.`);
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

  // ---- duelos e evolução -------------------------------------------------------

  /** Servidor autoritativo do duelo: valida a entrada, reserva o alvo e pausa a IA incompatível. */
  startBattle(p: ServerPlayer, enemy: Entity, allyKind: number): boolean {
    if (p.dead || p.sleeping || p.mountId !== undefined || p.gamemode === GM.ESPECTADOR) {
      this.notify(p, 'Você não pode duelar agora.');
      return false;
    }
    if (p.duel) {
      this.notify(p, 'Você já está em um duelo.');
      return false;
    }
    const held = heldItem(p);
    if (held.count !== 1 || capturedKind(held.id) !== allyKind || !isItemEligible(held.id, this.worldTheme)) {
      this.notify(p, 'Use uma Esfera ocupada de quantidade 1 no Slot ativo.');
      return false;
    }
    if (!enemy.def || enemy.dead || !isMobEligible(enemy.kind, this.worldTheme) || !capturable(enemy.kind) || !battleStats(enemy.kind) ||
        enemy.riderId !== undefined || enemy.tameOwner || enemy.kept || enemy.duelPlayerId !== undefined) {
      this.notify(p, 'Escolha uma criatura selvagem livre e próxima.');
      return false;
    }
    if (this.tick < (enemy.battleReadyAt ?? 0)) {
      this.notify(p, 'Essa criatura ainda está se recuperando do último duelo.');
      return false;
    }
    if (isNetherX(Math.floor(p.x)) !== isNetherX(Math.floor(enemy.x))) {
      this.notify(p, 'A criatura está em outra Dimensão.');
      return false;
    }
    const y = enemy.y + enemy.height / 2;
    if (Math.hypot(enemy.x - p.x, y - eyeY(p), enemy.z - p.z) > BATTLE_DISTANCE ||
        !this.clearSight(p, enemy.x, y, enemy.z)) {
      this.notify(p, 'Aproxime-se a até 5 blocos da criatura, com linha de visão.');
      return false;
    }
    const duel = createDuel(allyKind, enemy.kind, enemy.id);
    if (!duel) {
      this.notify(p, 'Esta criatura não pode duelar.');
      return false;
    }
    enemy.duelPlayerId = p.id;
    enemy.aiState = 'idle';
    enemy.targetId = undefined;
    enemy.path = undefined;
    enemy.swimTo = undefined;
    enemy.intentX = enemy.intentZ = 0;
    enemy.vx = enemy.vy = enemy.vz = 0;
    enemy.body.vx = enemy.body.vy = enemy.body.vz = 0;
    enemy.anim = 0;
    const session: BattleSession = {
      duelId: this.nextDuelId++, duel, enemyId: enemy.id, allySlot: p.hotbarSlot, allyKind, allyStack: held,
      lastActionTick: this.tick, feedback: 'Escolha uma ação.',
    };
    p.duel = session;
    this.sendBattleState(p);
    return true;
  }

  private sendBattleState(p: ServerPlayer): void {
    const session = p.duel;
    if (!session) return;
    const d = session.duel;
    this.send(p, S2C.BATTLE_STATE, (w) => msgBattleState(w, {
      duelId: session.duelId,
      allyKind: d.allyKind, allyHp: d.allyHp, allyMax: d.allyMax,
      enemyId: session.enemyId, enemyKind: d.enemyKind, enemyHp: d.enemyHp, enemyMax: d.enemyMax,
      specialLeft: d.specialLeft, turn: d.turn, message: session.feedback,
    }));
  }

  /** Confere todas as condições de permanência no duelo, inclusive antes do turno final. */
  private battleValid(p: ServerPlayer, session: BattleSession): boolean {
    if (this.playerMap.get(p.id) !== p) return false;
    if (p.dead || p.sleeping || p.gamemode === GM.ESPECTADOR || p.mountId !== undefined) return false;
    if (p.hotbarSlot !== session.allySlot) return false;
    const held = heldItem(p);
    if (held !== session.allyStack || held.count !== 1 || capturedKind(held.id) !== session.allyKind) return false;
    const e = this.ents.byId(session.enemyId);
    if (!e?.def || e.dead || !capturable(e.kind) || e.kind !== session.duel.enemyKind ||
        e.riderId !== undefined || e.tameOwner || e.kept || e.duelPlayerId !== p.id) return false;
    if (isNetherX(Math.floor(p.x)) !== isNetherX(Math.floor(e.x))) return false;
    if (Math.hypot(e.x - p.x, e.y + e.height / 2 - eyeY(p), e.z - p.z) > BATTLE_DISTANCE) return false;
    return this.clearSight(p, e.x, e.y + e.height / 2, e.z);
  }

  /** Ação pedida pelo cliente; cálculo, resposta do oponente, progresso e resultado ficam aqui. */
  handleBattleAction(p: ServerPlayer, action: number, duelId?: number, turn?: number): void {
    const session = p.duel;
    if (!session) return;
    if (duelId !== undefined && duelId !== session.duelId) return;
    if (turn !== undefined && turn !== session.duel.turn) {
      // Ação de outro turno (reenvio ou pacote velho): não gasta turno nem move o duelo.
      this.sendBattleState(p);
      return;
    }
    if (this.tick - session.lastActionTick >= BATTLE_IDLE_TICKS) {
      this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo abandonado por inatividade.', { cooldownTarget: false });
      return;
    }
    if (!this.battleValid(p, session)) {
      this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
      return;
    }
    const before = session.duel;
    const step = duelAction(session.duel, action);
    // A ação é processada normalmente; golpes/evolução continuam no servidor.
    if (!step.ok) {
      session.feedback = step.feedback;
      this.sendBattleState(p);
      return;
    }
    session.duel = step.state;
    session.feedback = step.feedback;
    session.lastActionTick = this.tick;
    if (step.state.result === BATTLE_RESULT.ACTIVE) {
      this.sendBattleState(p);
      return;
    }
    const enemy = this.ents.byId(session.enemyId);
    const finalDamage = step.state.result === BATTLE_RESULT.WIN
      ? Math.max(0, before.enemyHp - step.state.enemyHp)
      : step.state.result === BATTLE_RESULT.LOSS
        ? Math.max(0, before.allyHp - step.state.allyHp)
        : 0;
    if (step.state.result === BATTLE_RESULT.WIN) {
      const from = session.allyKind;
      const next = nextForm(from);
      let allyKind = from, allyEvolved = false;
      const slot = 27 + session.allySlot;
      const stack = p.inventory[slot];
      // Recompensa só na mesma Esfera ocupada (mesma pilha), quantidade 1, sem tocar em outro Slot.
      if (next !== undefined && stack === session.allyStack && stack.count === 1 && capturedKind(stack.id) === from) {
        p.inventory[slot] = mkStack(ITEM.POKEBOLA + next, 1);
        allyKind = next;
        allyEvolved = true;
        this.sendInventory(p);
      }
      this.endBattle(p, BATTLE_RESULT.WIN, 'Vitória no duelo!', { allyKind, allyEvolved, damage: finalDamage, cooldownTarget: true });
    } else if (step.state.result === BATTLE_RESULT.LOSS) {
      // Uma selvagem também evolui quando vence, com a mesma regra de espaço e de vida.
      let enemyKind = enemy?.kind ?? session.duel.enemyKind, enemyEvolved = false;
      if (enemy) {
        const next = nextForm(enemy.kind);
        if (next !== undefined) {
          enemyEvolved = this.evolveEntity(enemy, next);
          enemyKind = enemy.kind;
        }
      }
      this.endBattle(p, BATTLE_RESULT.LOSS, 'Derrota no duelo.', {
        allyKind: session.allyKind, enemyKind, enemyEvolved, damage: finalDamage, cooldownTarget: true,
      });
    } else {
      this.endBattle(p, BATTLE_RESULT.FLED, 'Você fugiu do duelo.', {
        allyKind: session.allyKind, enemyKind: enemy?.kind ?? session.duel.enemyKind, cooldownTarget: true,
      });
    }
  }

  /** Libera as duas reservas e avisa o cliente em todas as saídas. */
  private endBattle(p: ServerPlayer, result: number, message: string, info: {
    allyKind?: number; allyEvolved?: boolean; enemyKind?: number; enemyEvolved?: boolean;
    damage?: number; cooldownTarget?: boolean;
  } = {}): void {
    const session = p.duel;
    if (!session) return;
    const enemy = this.ents.byId(session.enemyId);
    if (enemy && enemy.duelPlayerId === p.id) enemy.duelPlayerId = undefined;
    if (enemy && info.cooldownTarget !== false) enemy.battleReadyAt = this.tick + BATTLE_TARGET_COOLDOWN_TICKS;
    p.duel = undefined;
    const allyKind = info.allyKind ?? session.allyKind;
    const enemyKind = info.enemyKind ?? enemy?.kind ?? session.duel.enemyKind;
    const d = session.duel;
    this.send(p, S2C.BATTLE_END, (w) => msgBattleEnd(w, {
      duelId: session.duelId, result, allyKind, allyEvolved: !!info.allyEvolved,
      enemyKind, enemyEvolved: !!info.enemyEvolved,
      damage: Math.max(0, Math.round(info.damage ?? 0)),
      allyHp: Math.max(0, Math.min(d.allyMax, d.allyHp)), allyMax: d.allyMax,
      enemyHp: Math.max(0, Math.min(d.enemyMax, d.enemyHp)), enemyMax: d.enemyMax,
      message,
    }));
  }

  private tickBattles(): void {
    for (const p of [...this.playerMap.values()]) {
      const session = p.duel;
      if (!session) continue;
      if (this.tick - session.lastActionTick >= BATTLE_IDLE_TICKS) {
        this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo abandonado por inatividade.', { cooldownTarget: false });
      } else if (!this.battleValid(p, session)) {
        this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
      }
    }
  }

  private fitsEvolution(e: Entity, width: number, height: number): boolean {
    if (e.y < 0 || e.y + height > CHUNK_Y) return false;
    const half = width / 2;
    const box = { minX: e.x - half, minY: e.y, minZ: e.z - half, maxX: e.x + half, maxY: e.y + height, maxZ: e.z + half };
    if (box.maxX <= box.minX || box.maxZ <= box.minZ) return false;
    const world = this.world as typeof this.world & { has?: (cx: number, cz: number) => boolean };
    if (typeof world.has === 'function') {
      for (const z of [box.minZ, box.maxZ - 1e-6]) {
        for (const x of [box.minX, box.maxX - 1e-6]) {
          if (!world.has(Math.floor(x / CHUNK_X), Math.floor(z / CHUNK_Z))) return false;
        }
      }
    }
    for (let y = Math.floor(box.minY); y <= Math.floor(box.maxY - 1e-6); y++) {
      for (let z = Math.floor(box.minZ); z <= Math.floor(box.maxZ - 1e-6); z++) {
        for (let x = Math.floor(box.minX); x <= Math.floor(box.maxX - 1e-6); x++) {
          const id = this.world.getBlock(x, y, z);
          if (!isCollidable(id)) continue;
          const parts = blockDef(id).shape?.boxes ?? [{ minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 1, maxZ: 1 }];
          for (const part of parts) {
            if (box.maxX > x + part.minX && box.minX < x + part.maxX &&
                box.maxY > y + part.minY && box.minY < y + part.maxY &&
                box.maxZ > z + part.minZ && box.minZ < z + part.maxZ) return false;
          }
        }
      }
    }
    return true;
  }

  /** Troca a definição, dimensões, comportamento e visual no mesmo indivíduo; adia se faltar espaço. */
  evolveEntity(e: Entity, nextKind?: number): boolean {
    if (!e.def || e.dead) return false;
    const from = e.kind;
    const to = nextKind ?? nextForm(from);
    if (to === undefined || nextForm(from) !== to) return false;
    const nextDef = MOBS[to];
    if (!nextDef || !battleStats(to)) return false;
    const postpone = (): false => {
      e.growthTicks = Math.max(e.growthTicks ?? 0, MATURITY_TICKS);
      e.evolveRetryAt = this.tick + EVOLVE_RETRY_TICKS;
      return false;
    };
    if (!this.fitsEvolution(e, nextDef.width, nextDef.height)) return postpone();
    if (nextDef.aquatic && !nextDef.flying &&
        !swimmableVolume(this.world.getBlock.bind(this.world), e.x, e.y, e.z, nextDef.width, nextDef.height)) {
      return postpone();
    }
    // Evita dois indivíduos no mesmo ponto: outra criatura ou jogador na caixa nova adia a mudança.
    const box = entityAABB({ x: e.x, y: e.y, z: e.z, width: nextDef.width, height: nextDef.height });
    for (const other of this.ents.entities.values()) {
      if (other === e || other.dead) continue;
      if (other.def && aabbOverlap(box, entityAABB(other))) return postpone();
    }
    for (const p of this.playerMap.values()) {
      if (!p.dead && aabbOverlap(box, playerAABB(p.x, p.y, p.z, p.body.height))) return postpone();
    }
    const oldDef = e.def;
    e.kind = to;
    e.def = nextDef;
    e.width = nextDef.width;
    e.height = nextDef.height;
    e.health = evolvedHealth(e.health, oldDef.health, nextDef.health);
    e.vx = e.vy = e.vz = 0;
    Object.assign(e.body, {
      width: nextDef.width, height: nextDef.height, vx: 0, vy: 0, vz: 0,
      flying: false, onGround: false, inWater: false, wasInWater: false, onLadder: false,
    });
    Object.assign(e, {
      aiState: 'idle', path: undefined, pathIdx: undefined, repathAt: undefined, targetId: undefined,
      angryUntil: undefined, alarmAt: undefined, fleeUntil: undefined, wanderAt: undefined,
      wanderX: undefined, wanderZ: undefined, swimTo: undefined, push: undefined, hitWindow: undefined,
      attackCd: undefined, shootCd: undefined, fuseTicks: undefined, breedCd: undefined,
      anim: 0, intentX: 0, intentZ: 0, growthTicks: 0, evolveRetryAt: undefined,
    });
    if (!e.kept && (nextDef.legendary || nextDef.mythical) && !e.home) e.home = [e.x, e.y, e.z];
    // Quem já vê a criatura recebe a nova forma, malha e caixa.
    this.resendEntity(e);
    return true;
  }

  private takeTemporaryItems(p: ServerPlayer): Stack[] {
    const items = [p.cursorItem, ...p.craftGrid];
    p.cursorItem = emptyStack();
    p.craftGrid = Array.from({ length: CRAFT2_SIZE }, emptyStack);
    p.craftResult = emptyStack();
    if (p.container?.kind === 'chest') this.sendSoundAt(p.container.x + .5, p.container.y + .5, p.container.z + .5, 'chest_close', .8);
    p.container = undefined;
    return items;
  }

  private returnItems(p: ServerPlayer, items: Stack[]): void {
    for (const stack of items) {
      if (isEmpty(stack)) continue;
      const rest = giveItem(p, stack);
      if (isEmpty(rest)) continue;
      // Sem espaço, cai mesmo sem saldo: recusar destruiria o item. A dívida trava os próximos gestos.
      this.spendDrop(p);
      this.ents.add(makeItemDrop(p.x, p.y + 0.5, p.z, rest));
    }
  }

  private readonly dropSpent = new WeakMap<ServerPlayer, number>();

  /** Há saldo para soltar `n` pilhas? Consulte antes de tirar o item de onde está. */
  private canDrop(p: ServerPlayer, n: number): boolean {
    return p.gamemode !== GM.CRIATIVO || Math.max(0, (this.dropSpent.get(p) ?? 0) - this.tick) + n * DROP_COST <= DROP_LIMIT;
  }

  private spendDrop(p: ServerPlayer): void {
    if (p.gamemode === GM.CRIATIVO) this.dropSpent.set(p, Math.max(this.tick, this.dropSpent.get(p) ?? 0) + DROP_COST);
  }

  /** Quem chama já conferiu `canDrop`. */
  private throwItem(p: ServerPlayer, s: Stack): void {
    this.spendDrop(p);
    const e = makeItemDrop(p.x, eyeY(p) - 0.3, p.z, s);
    e.pickupDelay = THROWN_PICKUP_TICKS;
    // Para onde o jogador olha, um pouco para cima. Velocidades sem fonte.
    const flat = Math.cos(p.pitch) * 6;
    e.body.vx = -Math.sin(p.yaw) * flat; e.body.vz = -Math.cos(p.yaw) * flat; e.body.vy = Math.sin(p.pitch) * 6 + 2;
    this.ents.add(e);
  }

  // ---- janelas ----------------------------------------------------------------

  private openWindow(p: ServerPlayer, kind: OpenContainer['kind'], x: number, y: number, z: number): void {
    this.returnItems(p, this.takeTemporaryItems(p));
    if (kind === 'workbench') p.craftGrid = Array.from({ length: 9 }, emptyStack);
    const storage = kind === 'workbench' ? { parts: [p.craftGrid] } : this.containers.open({ x, y, z });
    if (!storage) return;
    const container: OpenContainer = p.container = { kind, x, y, z, ...storage };
    this.sendInventory(p);
    this.send(p, S2C.CONTAINER_OPEN, (w) => msgContainerOpen(w, WINDOW_KIND_ID[kind], x, y, z, this.containerSlots(p, container)));
    if (kind === 'chest') this.sendSoundAt(x + .5, y + .5, z + .5, 'chest_open', .8);
    if (container.furnace) this.sendFurnaceState(p, container.furnace);
  }

  private closeWindow(p: ServerPlayer, kind: OpenContainer['kind']): void {
    this.returnItems(p, this.takeTemporaryItems(p));
    this.sendInventory(p);
    this.send(p, S2C.CONTAINER_CLOSE, (w) => w.u8(WINDOW_KIND_ID[kind]));
  }

  /** Fecha a janela de um bloco que sumiu ou ficou longe. */
  private closeStaleWindows(): void {
    for (const p of this.playerMap.values()) {
      const c = p.container;
      if (c && (blockDef(this.world.getBlock(c.x, c.y, c.z)).interact !== c.kind ||
          Math.hypot(c.x + 0.5 - p.x, c.y + 0.5 - p.y, c.z + 0.5 - p.z) > windowReach(p))) this.closeWindow(p, c.kind);
    }
  }

  /** Antes de remover o bloco `id`: fecha as janelas dele e solta o que guardava. */
  private emptyBlock(x: number, y: number, z: number, id: number): void {
    const kind = blockDef(id).interact;
    if (kind !== 'chest' && kind !== 'furnace') return;
    const { slots, xp } = this.containers.remove({ x, y, z }, kind);
    for (const p of this.playerMap.values()) {
      if (p.container?.parts.includes(slots)) this.closeWindow(p, p.container.kind);
    }
    for (const s of slots) if (!isEmpty(s)) this.ents.add(makeItemDrop(x + 0.5, y + 0.5, z + 0.5, s));
    if (xp >= 1) this.ents.add(makeXpOrb(x + 0.5, y + 0.5, z + 0.5, Math.floor(xp)));
  }

  /** Aplica um gesto do jogador à janela aberta e produz os efeitos dele no Mundo. */
  private applyWindow(p: ServerPlayer, action: WindowAction): WindowOutcome {
    const { container } = p;
    const shared = container && container.kind !== 'workbench' ? container.parts : [];
    const before: WindowState = {
      kind: container?.kind ?? 'inventory', inventory: p.inventory, armor: p.armor, offhand: p.offhand,
      grid: p.craftGrid, storage: shared.flat(), cursor: p.cursorItem,
    };
    if (p.duel) {
      this.endBattle(p, BATTLE_RESULT.ABORTED, 'Duelo interrompido.', { cooldownTarget: false });
      this.sendInventory(p);
      return { state: before, dropped: [], smelted: 0 };
    }
    if (p.dead || p.gamemode === GM.ESPECTADOR) return { state: before, dropped: [], smelted: 0 };
    const outcome = applyWindowAction(before, action, p.gamemode === GM.CRIATIVO);
    const allowed = (s: Stack) => isEmpty(s) || (!!itemDef(s.id) && isItemEligible(s.id, this.worldTheme));
    const nextState = outcome.state;
    if ([...nextState.inventory, ...nextState.armor, nextState.offhand, nextState.cursor,
      ...nextState.grid, ...nextState.storage, ...outcome.dropped].some(s => !allowed(s))) {
      // Cliente hostil tentou puxar item bloqueado do catálogo criativo ou de um baú antigo.
      this.sendInventory(p);
      this.sendContainerUpdate(p);
      return { state: before, dropped: [], smelted: 0 };
    }
    const dropped = outcome.dropped.filter(s => !isEmpty(s));
    if (!this.canDrop(p, dropped.length)) {
      // O gesto inteiro é recusado; o cliente volta ao estado confirmado.
      this.sendInventory(p);
      this.sendContainerUpdate(p);
      return { state: before, dropped: [], smelted: 0 };
    }
    for (const s of dropped) this.throwItem(p, s);
    const { state } = outcome;
    if (state === before) return outcome;
    // As listas são alteradas no lugar: a mesa e os Recipientes abertos apontam para elas.
    const store = (list: Stack[], next: Stack[]) => { list.splice(0, list.length, ...next); };
    store(p.inventory, state.inventory);
    store(p.armor, state.armor);
    store(p.craftGrid, state.grid);
    let from = 0;
    for (const part of shared) store(part, state.storage.slice(from, from += part.length));
    p.offhand = state.offhand;
    p.cursorItem = state.cursor;
    updateCraftResult(p);
    if (container?.furnace) this.containers.touched(container.furnace);
    if (outcome.smelted > 0 && container?.furnace) this.giveSmeltXp(p, container.furnace, outcome.smelted);
    this.sendInventory(p);
    this.sendContainerUpdate(p);
    return outcome;
  }

  /**
   * Entrega o XP das `taken` unidades já retiradas; o das que ficaram continua na fornalha.
   * A parte fracionária vira chance de um ponto a mais (minecraft.wiki/w/Smelting#Recipes).
   */
  private giveSmeltXp(p: ServerPlayer, furnace: Furnace, taken: number): void {
    const stored = furnace.xp ?? 0;
    const xp = stored * taken / (taken + furnace.slots[2].count), whole = Math.floor(xp);
    furnace.xp = stored - xp;
    const points = whole + (this.rng() < xp - whole ? 1 : 0);
    if (points > 0) this.addXp(p.id, points);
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

  private containerSlots(p: ServerPlayer, container: OpenContainer): Stack[] {
    const slots = container.parts.flat();
    return container.kind === 'workbench' ? [...slots, p.craftResult] : slots;
  }

  /** Atualiza quem fez a mudança e todos que veem alguma parte do mesmo Recipiente. */
  sendContainerUpdate(p: ServerPlayer): void {
    const changed = p.container?.parts;
    if (!changed) return;
    for (const q of this.playerMap.values()) {
      const container = q.container;
      if (!container?.parts.some(part => changed.includes(part))) continue;
      const slots = this.containerSlots(q, container);
      this.send(q, S2C.CONTAINER_UPDATE, (w) => {
        w.u8(slots.length);
        for (const s of slots) w.stack(s);
      });
    }
  }

  // ---- fornalha ---------------------------------------------------------------

  private tickFurnaces(): void {
    this.containers.tick((furnace, slotsChanged, stopped) => {
      if (!slotsChanged && !stopped && this.tick % 4 !== 0) return;
      const { x, y, z } = furnace;
      const cur = this.world.getBlock(x, y, z);
      const want = furnace.burnTicks > 0 ? B.FURNACE_LIT : B.FURNACE;
      if ((cur === B.FURNACE || cur === B.FURNACE_LIT) && cur !== want) {
        this.world.setBlock(x, y, z, want);
        this.broadcastBlock(x, y, z, want);
      }
      let sent = false;
      for (const p of this.playerMap.values()) {
        if (p.container?.furnace !== furnace) continue;
        this.sendFurnaceState(p, furnace);
        if (slotsChanged && !sent) { this.sendContainerUpdate(p); sent = true; }
      }
    });
  }

  private sendFurnaceState(p: ServerPlayer, f: Furnace): void {
    this.send(p, S2C.EFFECT, (w) => { w.u8(10).f32(f.burnTicks).f32(f.cookTicks).f32(f.burnTotal); });
  }

  // ---- efeitos / som / partículas -------------------------------------------------

  private wearItem(p: ServerPlayer, stack: Stack, wear = 1): boolean {
    if (!damageItem(stack, wear)) return false;
    this.sendSoundAt(p.x, p.y, p.z, 'item_break', .8);
    return true;
  }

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
          this.emptyBlock(bx, by, bz, b);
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

  /** `collecting`: só quem pode recolher itens e XP; o Espectador não pode (minecraft.wiki/w/Spectator). */
  nearestPlayer(x: number, y: number, z: number, maxD: number, collecting = false): ServerPlayer | null {
    let best: ServerPlayer | null = null, bd = maxD;
    for (const p of this.playerMap.values()) {
      if (p.dead || (collecting && p.gamemode === GM.ESPECTADOR)) continue;
      const d = Math.hypot(p.x - x, p.y - y, p.z - z);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  /** Há algum jogador, vivo ou não, a essa distância horizontal? */
  hasPlayerWithin(x: number, z: number, maxD: number): boolean {
    for (const p of this.playerMap.values()) if (Math.hypot(p.x - x, p.z - z) <= maxD) return true;
    return false;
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
    if (!itemDef(s.id) || !isItemEligible(s.id, this.worldTheme)) return s;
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
      const vd = Math.max(1, Math.min(p.viewDist, this.cfg.viewDistance));
      // O cliente só sai do carregamento com os 3×3 chunks ao redor: com distância 1, inclua os cantos.
      const radius = Math.max(vd, 1.5);
      // Priorize a área imediata do spawn sem aumentar o lote de quatro por tick.
      const ls = this.chunkScan.get(p) ?? { x: NaN, z: NaN, t: -9999 };
      const interval = p.sentChunks.size < (vd >= 2 ? 12 : 9) ? 4 : 40;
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
          if (d > radius) continue;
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
          this.send(p, S2C.ENTITY_SPAWN, (w) => msgEntitySpawn(w, e));
        } else if (known && (e.dead || d > VIEW_E + 16)) {
          p.knownEntities.delete(e.id);
          this.send(p, S2C.ENTITY_REMOVE, (w) => w.u32(e.id).u32(e.collectedBy ?? 0));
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
            itemId: heldItem(q).id, offhandId: q.offhand.id,
          }));
        } else if (known && d > VIEW_E + 16) {
          p.knownEntities.delete(q.id);
          this.send(p, S2C.ENTITY_REMOVE, (w) => w.u32(q.id));
        }
      }
      // Quem saiu do Mundo sem passar pelos casos acima: jogador que saiu, item que expirou, criatura que sumiu.
      for (const id of [...p.knownEntities]) {
        if (this.ents.entities.has(id) || this.playerMap.has(id)) continue;
        p.knownEntities.delete(id);
        this.send(p, S2C.ENTITY_REMOVE, (w) => w.u32(id));
      }
    }

    // deltas de entidades
    const deltaList: Array<{ id: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; anim: number; headYaw: number }> = [];
    for (const e of this.ents.entities.values()) {
      deltaList.push({ id: e.id, x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: e.pitch, flags: e.riderId === undefined ? 0 : ENTITY_RIDDEN, anim: e.anim, headYaw: e.headYaw });
    }
    // players também são entidades para os outros
    for (const p of this.playerMap.values()) {
      const held = heldItem(p).id, offhand = p.offhand.id;
      if (held !== p.heldShown || offhand !== p.offhandShown) {
        p.heldShown = held;
        p.offhandShown = offhand;
        this.broadcast(S2C.HELD_ITEM, (w) => w.u32(p.id).u16(held).u16(offhand));
      }
      deltaList.push({ id: p.id, x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, flags: (p.sprinting ? 1 : 0) | (p.sneaking ? 2 : 0) | (p.body.height <= PLAYER_SWIM_HEIGHT ? 4 : 0) | (p.eating ? 8 : 0), anim: p.swings, headYaw: p.yaw });
    }
    for (const p of this.playerMap.values()) {
      const seen = deltaList.filter(d => p.knownEntities.has(d.id));
      if (seen.length > 0) this.send(p, S2C.ENTITY_DELTA, (w) => msgEntityDelta(w, seen));
    }

    // spawns de novas entidades para jogadores que ainda não as viram — simplificação:
    // broadcast spawn na criação (ver spawnEntity) e remove acima.
    // estado próprio do jogador (reconciliação)
    for (const p of this.playerMap.values()) {
      this.send(p, S2C.PLAYER_STATE, (w) => {
        w.f32(p.x).f32(p.y).f32(p.z).f32(p.vx).f32(p.vy).f32(p.vz)
          .u8(Math.max(0, Math.min(255, Math.ceil(p.health)))).u8(p.hunger).u8(Math.ceil(p.saturation))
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
    this.broadcast(S2C.ENTITY_SPAWN, (w) => msgEntitySpawn(w, e));
  }

  /** Conta a quem já vê a entidade que o item dela mudou. */
  resendEntity(e: Entity): void {
    for (const p of this.playerMap.values()) if (p.knownEntities.has(e.id)) this.send(p, S2C.ENTITY_SPAWN, (w) => msgEntitySpawn(w, e));
  }

  // pings periódicos
  heartbeat(): void {
    for (const p of this.playerMap.values()) {
      // ws ping
      try { (p.ws as unknown as { ping(): void }).ping?.(); } catch { /* ignore */ }
    }
  }
}

function playerRecord(p: ServerPlayer): string {
  return JSON.stringify({
    x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch,
    health: p.health, hunger: p.hunger, saturation: p.saturation, exhaustion: p.exhaustion, foodTicks: p.foodTicks,
    xp: p.xp, level: p.level, gamemode: p.gamemode,
    inventory: p.inventory, armor: p.armor, offhand: p.offhand,
    cursorItem: p.cursorItem, craftGrid: p.craftGrid,
    bedX: p.bedX, bedY: p.bedY, bedZ: p.bedZ,
  });
}

/** Alcance de bloco em blocos, conforme o Modo de jogo e a forma de jogar. */
function blockReach(p: ServerPlayer): number {
  return reach(p.gamemode === GM.CRIATIVO, 0, p.touch).block;
}

/** Distância que fecha a Janela. No toque, o Alcance mais 4 (analogia, sem fonte): senão ela fecharia ao abrir de longe. */
function windowReach(p: ServerPlayer): number {
  return p.touch ? blockReach(p) + 4 : WINDOW_REACH;
}

function damageItem(s: Stack, wear = 1): boolean {
  if (s.durability === undefined) return false;
  s.durability -= wear;
  return s.durability <= 0;
}
