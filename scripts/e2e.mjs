// Teste e2e do Marcocraft: 2 clientes WS contra servidor autoritativo.
// Cobre: spawn cruzado, movimento via INPUT, quebrar/colocar bloco, craft 3x3,
// mob hostil à noite, morte/respawn, montarias, captura e marcador de persistência.
import WebSocket from 'ws';
import { inflate } from 'pako';
import { PROTOCOL_VERSION } from '../packages/shared/src/constants.ts';

const PORT = Number(process.env.MARCOCRAFT_TEST_PORT ?? 25565);
const C2S = { HELLO: 0x01, INPUT: 0x02, DIG_START: 0x03, DIG_STOP: 0x04, BREAK_BLOCK: 0x05, PLACE_BLOCK: 0x06, USE_ITEM: 0x07, CHAT: 0x08, INV_CLOSE: 0x0a, DROP_ITEM: 0x0b, ATTACK: 0x0c, INTERACT_ENTITY: 0x0d, RESPAWN: 0x0e, USE_BLOCK: 0x0f, SET_SETTINGS: 0x10, WINDOW_ACTION: 0x14 };
const S2C = { INIT: 0x01, CHUNK: 0x02, UNLOAD_CHUNK: 0x03, BLOCK_UPDATE: 0x04, ENTITY_SPAWN: 0x05, ENTITY_DELTA: 0x06, ENTITY_REMOVE: 0x07, PLAYER_STATE: 0x08, INVENTORY: 0x09, CONTAINER_OPEN: 0x0a, CONTAINER_UPDATE: 0x0b, CONTAINER_CLOSE: 0x0c, CHAT: 0x0d, WORLD_STATE: 0x0e, SOUND: 0x0f, PARTICLES: 0x10, DIG_PROGRESS: 0x11, DAMAGE: 0x12, DEATH: 0x13, RESPAWN_OK: 0x14, PLAYER_LIST: 0x15, KICK: 0x16, EFFECT: 0x17, XP: 0x18, MAP_DATA: 0x19, SLEEP: 0x1a, SET_GAMEMODE: 0x1b, HELD_SLOT: 0x1c };
const MOB_PLAYER = 100;
const MOB_VUVU = 1, MOB_PIRRE = 6, MOB_BRASILHA = 14;
const ITEM_CAPTURE_EMPTY = 1600, ITEM_CAPTURE_FULL = 1601;
const KEY_JUMP = 16;

class W {
  constructor() { this.buf = []; }
  u8(v) { this.buf.push(v & 255); return this; }
  u16(v) { this.buf.push(v & 255, v >> 8 & 255); return this; }
  i16(v) { this.buf.push(v & 255, v >> 8 & 255); return this; }
  i32(v) { this.buf.push(v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24 & 255); return this; }
  u32(v) { return this.i32(v >>> 0); }
  f32(v) { const a = new DataView(new ArrayBuffer(4)); a.setFloat32(0, v, true); for (let i = 0; i < 4; i++) this.buf.push(a.getUint8(i)); return this; }
  str(s) { const b = new TextEncoder().encode(s); this.u16(b.length); for (const c of b) this.buf.push(c); return this; }
  out() { return new Uint8Array(this.buf); }
}
class R {
  constructor(b) { this.dv = new DataView(b.buffer, b.byteOffset, b.byteLength); this.p = 0; }
  u8() { return this.dv.getUint8(this.p++); }
  i16() { const v = this.dv.getInt16(this.p, true); this.p += 2; return v; }
  u16() { const v = this.dv.getUint16(this.p, true); this.p += 2; return v; }
  u32() { const v = this.dv.getUint32(this.p, true); this.p += 4; return v; }
  i32() { const v = this.dv.getInt32(this.p, true); this.p += 4; return v; }
  f32() { const v = this.dv.getFloat32(this.p, true); this.p += 4; return v; }
  str() { const n = this.u16(); const b = new Uint8Array(this.dv.buffer, this.dv.byteOffset + this.p, n); this.p += n; return new TextDecoder().decode(b); }
  stack() { const id = this.u16(); if (id === 0) return { id: 0, count: 0 }; return { id, count: this.u8(), durability: this.u16() || undefined }; }
  bytes(n) { const b = new Uint8Array(this.dv.buffer, this.dv.byteOffset + this.p, n); this.p += n; return b; }
  get left() { return this.dv.byteLength - this.p; }
}
function rleDecode(data, length) {
  const out = new Uint16Array(length); let i = 0, o = 0;
  while (o < length && i + 3 < data.length + 1) {
    const v = data[i] | (data[i + 1] << 8); const run = data[i + 2] | (data[i + 3] << 8);
    out.fill(v, o, o + run); o += run; i += 4;
  }
  return out;
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function ok(cond, label) {
  if (cond) { pass++; console.log(`  PASS ${label}`); }
  else { fail++; console.log(`  FAIL ${label}`); }
  return !!cond;
}

class Client {
  constructor(name) {
    this.name = name; this.id = 0; this.pos = null; this.slot = 0;
    this.entities = new Map();
    this.lastInv = null;
    this.chunks = new Map();
    this.openContainer = null;
    this.blockUpdates = [];
    this.chat = [];
    this.dead = false;
    this.respawned = null;
    this.worldTime = 0;
    this.digProgress = [];
  }
  connect() {
    return new Promise((res, rej) => {
      this.ws = new WebSocket(`ws://localhost:${PORT}`);
      this.ws.binaryType = 'arraybuffer';
      this.ws.on('open', () => this.send(C2S.HELLO, (w) => w.u8(PROTOCOL_VERSION).str(this.name)));
      const to = setTimeout(() => rej(new Error('INIT timeout')), 30000);
      this.ws.on('message', (data) => {
        const r = new R(new Uint8Array(data));
        const op = r.u8();
        try { this.onMsg(op, r); } catch (e) { if (op !== S2C.CHUNK) console.log(`  [${this.name}] parse op ${op}:`, e.message); }
        if (op === S2C.INIT) { clearTimeout(to); res(); }
      });
      this.ws.on('error', rej);
    });
  }
  send(op, fill) { const w = new W().u8(op); if (fill) fill(w); this.ws.send(w.out()); }
  input(seq, keys, yaw = 0, pitch = 0) { this.send(C2S.INPUT, (w) => w.u32(seq).u8(keys).f32(yaw).f32(pitch).u8(this.slot ?? 0)); }
  chatMsg(t) { this.send(C2S.CHAT, (w) => w.str(t)); }
  getBlock(x, y, z) {
    if (y < 0 || y >= 256) return 0;
    const cx = Math.floor(x / 16), cz = Math.floor(z / 16);
    const c = this.chunks.get(`${cx},${cz}`);
    if (!c) return -1;
    const lx = x - cx * 16, lz = z - cz * 16;
    return c[(y * 16 + lz) * 16 + lx];
  }
  // encontra bloco sólido mais alto perto de (x,z) a partir de yStart
  surfaceBlock(x, z, yStart = 200) {
    for (let y = Math.min(255, yStart); y > 1; y--) {
      const b = this.getBlock(x, y, z);
      if (b !== 0 && b !== -1) return { x, y, z, id: b };
    }
    return null;
  }
  onMsg(op, r) {
    switch (op) {
      case S2C.INIT: {
        this.id = r.u32(); this.seed = r.u32();
        r.f32(); r.f32(); r.f32(); this.gamemode = r.u8(); r.u32(); r.u8(); r.str();
        this.health = r.u8(); r.u8(); r.u8(); r.u16(); r.u16();
        const x = r.f32(), y = r.f32(), z = r.f32(), yaw = r.f32(), pitch = r.f32();
        this.pos = { x, y, z, yaw, pitch };
        break;
      }
      case S2C.CHUNK: {
        const cx = r.i32(), cz = r.i32();
        r.bytes(256); const n = r.u32(); const comp = r.bytes(n);
        try { this.chunks.set(`${cx},${cz}`, rleDecode(inflate(comp), 16 * 16 * 256)); } catch {}
        break;
      }
      case S2C.BLOCK_UPDATE: {
        const n = r.u16();
        for (let i = 0; i < n; i++) {
          const u = [r.i32(), r.i16(), r.i32(), r.u16()];
          this.blockUpdates.push(u);
          // mantém nossa visão local do mundo atualizada
          const cx = Math.floor(u[0] / 16), cz = Math.floor(u[2] / 16);
          const c = this.chunks.get(`${cx},${cz}`);
          if (c) c[(u[1] * 16 + (u[2] - cz * 16)) * 16 + (u[0] - cx * 16)] = u[3];
        }
        break;
      }
      case S2C.ENTITY_SPAWN: {
        const id = r.u32(), kind = r.u16(), x = r.f32(), y = r.f32(), z = r.f32(), yaw = r.f32(), pitch = r.f32();
        const name = r.str(); const itemId = r.u16(); const itemCount = r.u8();
        this.entities.set(id, { id, kind, x, y, z, name, itemId, itemCount });
        break;
      }
      case S2C.ENTITY_DELTA: {
        const n = r.u16();
        for (let i = 0; i < n; i++) {
          const id = r.u32(), x = r.f32(), y = r.f32(), z = r.f32(), yaw = r.f32(), pitch = r.f32();
          const flags = r.u8(); const anim = r.u8(); const hy = r.f32();
          const e = this.entities.get(id) || { id };
          Object.assign(e, { x, y, z, yaw, pitch, flags, anim, hy }); this.entities.set(id, e);
        }
        break;
      }
      case S2C.ENTITY_REMOVE: this.entities.delete(r.u32()); break;
      case S2C.PLAYER_STATE: {
        const x = r.f32(), y = r.f32(), z = r.f32();
        this.vel = [r.f32(), r.f32(), r.f32()];
        this.health = r.u8(); this.hunger = r.u8(); this.sat = r.u8(); r.u16(); this.gamemode = r.u8(); this.seqAck = r.u32();
        this.flying = r.u8() !== 0;
        this.mountId = r.u32();
        this.pos = { x, y, z };
        break;
      }
      case S2C.INVENTORY: {
        const inv = []; for (let i = 0; i < 36; i++) inv.push(r.stack());
        const armor = []; for (let i = 0; i < 4; i++) armor.push(r.stack());
        const offhand = r.stack(); const cursor = r.stack();
        const gridN = 4;
        const grid = []; for (let i = 0; i < gridN; i++) grid.push(r.stack());
        const result = r.stack(); const hot = r.u8();
        this.lastInv = { inv, armor, offhand, cursor, grid, result, hot };
        break;
      }
      case S2C.CONTAINER_OPEN: {
        const kind = r.u8(); const x = r.i32(), y = r.i16(), z = r.i32(); const n = r.u8();
        const slots = []; for (let i = 0; i < n; i++) slots.push(r.stack());
        this.openContainer = { kind, x, y, z, slots };
        break;
      }
      case S2C.CONTAINER_CLOSE: this.openContainer = null; break;
      case S2C.CONTAINER_UPDATE: {
        const slots = Array.from({ length: r.u8() }, () => r.stack());
        if (this.openContainer) this.openContainer.slots = slots;
        break;
      }
      case S2C.CHAT: this.chat.push(r.str()); break;
      case S2C.WORLD_STATE: { this.worldTime = r.u32(); this.weather = r.u8(); r.f32(); r.f32(); r.f32(); this.sleeping = r.u8(); break; }
      case S2C.DIG_PROGRESS: { this.digProgress.push([r.i32(), r.i16(), r.i32(), r.u8()]); break; }
      case S2C.DEATH: this.dead = r.str() || true; break;
      case S2C.RESPAWN_OK: this.respawned = [r.f32(), r.f32(), r.f32()]; this.dead = false; break;
      case S2C.KICK: this.kicked = r.str(); break;
      default: break;
    }
  }
  /** `mode`: 0 clique, 1 Shift. Regiões em packages/shared/src/window.ts. */
  windowAction(mode, region, index) { this.send(C2S.WINDOW_ACTION, (w) => w.u16(0).u8(mode).u8(region).u16(index).u8(0).u8(0)); }
  invSlotOf(itemId) { return this.lastInv?.inv.findIndex(s => s.id === itemId) ?? -1; }
  async moveToHotbar(c, itemId, hotSlot) {
    const i = c.invSlotOf(itemId);
    if (i < 0) return false;
    c.windowAction(0, 0, i); // pega no cursor
    await sleep(150);
    c.windowAction(0, 1, hotSlot); // solta na hotbar
    await sleep(150);
    return c.lastInv?.inv[27 + hotSlot]?.id === itemId;
  }
}

// fila de comandos com pacing (rate limit: 4 msgs / 4s)
async function cmd(c, text) {
  c.chatMsg(text);
  await sleep(1100);
}

async function waitFor(read, timeout = 3000) {
  const until = Date.now() + timeout;
  do {
    const value = read();
    if (value) return value;
    await sleep(35);
  } while (Date.now() < until);
}

function clearSummonYaw(rider) {
  const { x, y, z } = rider.pos;
  const directions = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const openBlocks = yaw => {
    const tx = Math.floor(x - Math.sin(yaw) * 3), tz = Math.floor(z - Math.cos(yaw) * 3);
    let air = 0;
    while (air < 8 && rider.getBlock(tx, Math.floor(y) + 1 + air, tz) === 0) air++;
    return air;
  };
  return directions.reduce((best, yaw) => openBlocks(yaw) > openBlocks(best) ? yaw : best);
}

function newMobSeenByBoth(operator, witness, kind, previous, near) {
  return waitFor(() => [...operator.entities.values()].find(entity =>
    entity.kind === kind && !previous.has(entity.id) && witness.entities.has(entity.id)
      && (!near || Math.hypot(entity.x - near.x, entity.y - near.y, entity.z - near.z) < 2)));
}

async function summonMount(operator, rider, kind, name) {
  // Centralizar no bloco evita que a caixa do assento intercepte uma encosta vizinha.
  const { x, y, z } = rider.pos;
  const center = { x: Math.floor(x) + 0.5, y: Math.floor(y) + 1, z: Math.floor(z) + 0.5 };
  await cmd(operator, `/tp ${center.x} ${center.y} ${center.z}`);
  const turn = operator.seqAck + 1;
  operator.input(turn, 0, clearSummonYaw(operator));
  await waitFor(() => operator.seqAck === turn);
  const previous = new Set(operator.entities.keys());
  const pacing = cmd(operator, `/summon ${name}`);
  const mob = await newMobSeenByBoth(operator, rider, kind, previous);
  if (ok(mob, `os dois clientes receberam o spawn de ${name}`)) {
    rider.chatMsg(`/montar ${mob.id}`);
  }
  await pacing;
  return mob;
}

async function testMounts(operator, rider) {
  await cmd(operator, '/time set dia');
  if (rider.dead) {
    rider.send(C2S.RESPAWN);
    await waitFor(() => !rider.dead);
  }
  ok(rider.gamemode === 0 && !rider.flying && rider.mountId === 0, 'B inicia em sobrevivência sem voo ou montaria');

  const bird = await summonMount(operator, rider, MOB_PIRRE, 'pirrê');
  if (bird && ok(await waitFor(() => rider.mountId === bird.id && rider.flying && rider.gamemode === 0),
    'B montou o Pirrê em sobrevivência e recebeu estado de voo')) {
    const chatStart = operator.chat.length;
    await cmd(operator, `/montar ${bird.id}`);
    ok(operator.chat.slice(chatStart).some(message => message.includes('criatura já está montada'))
      && operator.mountId === 0 && rider.mountId === bird.id, 'A tentou montar e o servidor manteve o Pirrê exclusivo de B');

    const riderY = rider.pos.y;
    const birdY = operator.entities.get(bird.id).y;
    rider.input(rider.seqAck + 1, KEY_JUMP);
    const climbed = await waitFor(() => rider.pos.y > riderY + 2.5 && rider.flying && rider.gamemode === 0, 5000);
    rider.input(rider.seqAck + 1, 0);
    ok(climbed, 'B ganhou mais de 2,5 blocos de altitude em sobrevivência');
    ok(await waitFor(() => operator.entities.get(rider.id)?.y > riderY + 2.0
      && operator.entities.get(bird.id)?.y > birdY + 2.0), 'A viu B e o Pirrê subirem juntos em ENTITY_DELTA');

    const releaseY = rider.pos.y;
    rider.chatMsg('/desmontar');
    ok(await waitFor(() => rider.mountId === 0 && !rider.flying && rider.gamemode === 0),
      'B desmontou do Pirrê e perdeu o voo de montaria');
    ok(await waitFor(() => rider.pos.y < releaseY - 0.5 && rider.vel?.[1] < 0),
      'B voltou a cair pela gravidade após desmontar');
    await waitFor(() => rider.dead || Math.abs(rider.vel?.[1]) < 0.01);
  }

  if (rider.dead) {
    rider.send(C2S.RESPAWN);
    await waitFor(() => !rider.dead);
  }
  const blazeling = await summonMount(operator, rider, MOB_BRASILHA, 'brasilha');
  if (blazeling) {
    ok(await waitFor(() => rider.mountId === blazeling.id && rider.flying && rider.gamemode === 0),
      'B também pode montar uma Brasilha em sobrevivência');
    await cmd(rider, '/desmontar');
    ok(rider.mountId === 0 && !rider.flying, 'B desmontou da Brasilha');
  }
}

function findReleaseGround(operator) {
  const { x, y, z } = operator.pos;
  const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]];
  for (const [dx, dz] of near) {
    const tx = Math.floor(x) + dx, tz = Math.floor(z) + dz;
    for (let ty = Math.floor(y); ty >= Math.floor(y) - 5; ty--) {
      const ground = operator.getBlock(tx, ty, tz);
      if (ground >= 1 && ground <= 32 && [1, 2, 3, 4].every(dy => operator.getBlock(tx, ty + dy, tz) === 0)) {
        return { x: tx, y: ty, z: tz };
      }
    }
  }
}

async function testCapture(operator, witness) {
  const ground = findReleaseGround(operator);
  if (!ok(ground, 'A encontrou chão próximo com espaço para soltar o Vuvu')) return;
  await cmd(operator, `/tp ${ground.x + 0.5} ${ground.y + 2} ${ground.z + 0.5}`);

  const slot = 3;
  await cmd(operator, `/give ${operator.name} ${ITEM_CAPTURE_EMPTY} 1`);
  if (!ok(await operator.moveToHotbar(operator, ITEM_CAPTURE_EMPTY, slot), 'A colocou a bola vazia na hotbar')) return;
  operator.slot = slot;
  const turn = operator.seqAck + 1;
  operator.input(turn, 0, clearSummonYaw(operator));
  if (!ok(await waitFor(() => operator.seqAck === turn), 'servidor confirmou o input com a bola selecionada')) return;

  const previous = new Set(operator.entities.keys());
  const pacing = cmd(operator, '/summon vuvu');
  const vuvu = await newMobSeenByBoth(operator, witness, MOB_VUVU, previous);
  if (!ok(vuvu, 'A e B receberam o spawn do Vuvu para captura')) return;
  operator.send(C2S.INTERACT_ENTITY, w => w.u32(vuvu.id));

  const holds = id => operator.lastInv?.hot === slot
    && operator.lastInv.inv[27 + slot]?.id === id && operator.lastInv.inv[27 + slot].count === 1;
  const captured = await waitFor(() => holds(ITEM_CAPTURE_FULL));
  const removed = await waitFor(() => !operator.entities.has(vuvu.id) && !witness.entities.has(vuvu.id));
  ok(removed, 'A e B receberam a remoção do Vuvu capturado');
  if (!ok(captured, 'servidor substituiu a bola vazia pela bola cheia no slot ativo de A')) return;

  const beforeRelease = new Set(operator.entities.keys());
  beforeRelease.add(vuvu.id);
  operator.send(C2S.USE_ITEM, w => w.i32(ground.x).i16(ground.y).i32(ground.z).u8(1));
  const released = await newMobSeenByBoth(operator, witness, MOB_VUVU, beforeRelease,
    { x: ground.x + 0.5, y: ground.y + 1, z: ground.z + 0.5 });
  ok(released, 'A e B receberam o Vuvu solto perto do chão indicado, com um novo ID');
  ok(await waitFor(() => holds(ITEM_CAPTURE_EMPTY)), 'a bola vazia voltou ao slot ativo depois da soltura');
  await pacing;
}

async function main() {
  console.log('== E2E Marcocraft ==');
  const A = new Client('Jogador58'); // op persistido no mundo
  await A.connect();
  console.log('A conectado id=', A.id, 'pos', A.pos);
  ok(A.id > 0, 'A recebeu INIT com id');
  // espera chunks chegarem
  await sleep(1500);
  ok(A.chunks.size > 0, `A recebeu chunks (${A.chunks.size})`);

  const B = new Client('BetaTeste');
  await B.connect();
  console.log('B conectado id=', B.id, 'pos', B.pos);
  await sleep(1200);

  // 1. visibilidade cruzada
  ok([...A.entities.values()].some(e => e.name === 'BetaTeste'), 'A vê ENTITY_SPAWN de B');
  ok([...B.entities.values()].some(e => e.name === 'Jogador58'), 'B vê ENTITY_SPAWN de A');

  // 2. movimento: B anda pra +z (sul) com espaço, A deve ver delta
  const b0 = { ...B.pos };
  for (let i = 0; i < 15; i++) { B.input(i + 1, 1, Math.PI, 0); await sleep(60); }
  B.input(99, 0, Math.PI, 0);
  await sleep(400);
  const dB = Math.hypot(B.pos.x - b0.x, B.pos.z - b0.z);
  ok(dB > 0.5, `B se moveu (${dB.toFixed(2)})`);
  const eB = A.entities.get(B.id);
  ok(eB && Math.hypot(eB.x - B.pos.x, eB.z - B.pos.z) < 3, `A vê nova pos de B (delta ${eB ? Math.hypot(eB.x - B.pos.x, eB.z - B.pos.z).toFixed(2) : '?'})`);

  // 3. quebrar bloco (criativo): bloco diretamente sob os pés de A
  await cmd(A, '/gamemode criativo');
  await sleep(300);
  ok(A.chat.some(c => c.includes('criativo')), 'A virou criativo (op)');
  ok(A.gamemode === 1 && B.gamemode === 0, 'A criativo e B sobrevivência no mesmo mundo');
  const bx = Math.floor(A.pos.x), bz = Math.floor(A.pos.z);
  let surf = null;
  for (let y = Math.floor(A.pos.y) - 1; y > Math.floor(A.pos.y) - 6 && !surf; y--) {
    const id = A.getBlock(bx, y, bz);
    if (id > 0) surf = { x: bx, y, z: bz, id };
  }
  ok(!!surf, `bloco alvo achado (${surf?.x},${surf?.y},${surf?.z} id=${surf?.id})`);
  const t = surf;
  A.blockUpdates.length = 0; B.blockUpdates.length = 0;
  A.send(C2S.BREAK_BLOCK, (w) => w.i32(t.x).i16(t.y).i32(t.z));
  await sleep(500);
  ok(A.blockUpdates.some(u => u[0] === t.x && u[1] === t.y && u[2] === t.z), 'A recebeu BLOCK_UPDATE da quebra');
  ok(B.blockUpdates.some(u => u[0] === t.x && u[1] === t.y && u[2] === t.z), 'B recebeu BLOCK_UPDATE da quebra');

  // 4. colocar bloco de volta: /give pedregulho, mover p/ hotbar, PLACE face topo do bloco abaixo
  await cmd(A, '/give Jogador58 pedregulho 5');
  await sleep(400);
  const okMove = await A.moveToHotbar(A, 20, 0); // B.COBBLE = 20
  ok(okMove, 'pedregulho na hotbar');
  A.input(100, 0, 0, 0); // garante slot 0 no servidor
  A.send(C2S.PLACE_BLOCK, (w) => w.i32(t.x).i16(t.y - 1).i32(t.z).u8(1));
  await sleep(500);
  ok(A.blockUpdates.some(u => u[0] === t.x && u[1] === t.y && u[2] === t.z && u[3] === 20), 'A colocou pedregulho');
  ok(B.blockUpdates.some(u => u[0] === t.x && u[1] === t.y && u[2] === t.z && u[3] === 20), 'B viu o bloco colocado');

  // 5. craft picareta de pedra na mesa 3x3
  await cmd(A, '/give Jogador58 mesa_trabalho 1');
  await sleep(300);
  await A.moveToHotbar(A, 68, 1); // B.WORKBENCH = 68
  A.slot = 1; A.input(102, 0, 0, 0);
  await sleep(200);
  // colocar a mesa: face leste do pedregulho se livre, senão topo de um vizinho sólido
  let wbX = -1, wbY = -1, wbZ = -1, face = 5, aim = { x: t.x, y: t.y, z: t.z };
  if (A.getBlock(t.x + 1, t.y, t.z) === 0) { wbX = t.x + 1; wbY = t.y; wbZ = t.z; }
  else {
    face = 1;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let y = t.y; y <= t.y + 2; y++) {
        if (A.getBlock(t.x + dx, y, t.z + dz) > 0 && A.getBlock(t.x + dx, y + 1, t.z + dz) === 0
          && (t.x + dx !== bx || t.z + dz !== bz || y + 1 < Math.floor(A.pos.y) || y + 1 > Math.floor(A.pos.y) + 1)) {
          aim = { x: t.x + dx, y, z: t.z + dz }; wbX = aim.x; wbY = y + 1; wbZ = aim.z; break;
        }
      }
      if (wbY >= 0) break;
    }
  }
  A.send(C2S.PLACE_BLOCK, (w) => w.i32(aim.x).i16(aim.y).i32(aim.z).u8(face));
  await sleep(400);
  const wbPlaced = A.blockUpdates.some(u => u[0] === wbX && u[1] === wbY && u[2] === wbZ && u[3] === 68);
  ok(wbPlaced, 'mesa de trabalho colocada');
  A.send(C2S.USE_BLOCK, (w) => w.i32(wbX).i16(wbY).i32(wbZ));
  await sleep(400);
  ok(A.openContainer?.kind === 2, `mesa abriu (kind=${A.openContainer?.kind})`);
  await cmd(A, '/give Jogador58 pedregulho 3');
  await cmd(A, '/give Jogador58 graveto 2');
  await sleep(400);
  A.windowAction(0, 9, 30); // Picareta de Pedra
  await sleep(400);
  const res = A.openContainer?.slots[9];
  ok(res && res.id === 1205, `resultado = picareta de pedra (got ${res?.id})`);
  A.windowAction(0, 3, 9);
  await sleep(400);
  ok(A.lastInv?.inv.some(s => s.id === 1205) || A.lastInv?.cursor?.id === 1205, 'picareta no inventário de A');
  A.send(C2S.INV_CLOSE, () => {});

  // 6. morte e respawn
  await cmd(A, '/gamemode sobrevivencia');
  await sleep(400);
  console.log('  gm de A:', A.gamemode, 'hp:', A.health, 'chat:', A.chat.slice(-6));
  ok(A.gamemode === 0 && B.gamemode === 0, 'A voltou à sobrevivência sem alterar B');
  await cmd(A, '/kill');
  await sleep(800);
  ok(A.dead, `A recebeu DEATH (dead=${A.dead}, chat=${JSON.stringify(A.chat.slice(-4))})`);
  A.send(C2S.RESPAWN, () => {});
  await sleep(400);
  ok(A.respawned, 'A recebeu RESPAWN_OK');

  // 7. marcador de persistência: bloco de ouro ao lado do alvo (face leste do bloco t.x+1)
  await cmd(A, '/gamemode criativo');
  await sleep(300);
  await cmd(A, '/give Jogador58 bloco_ouro 1');
  await sleep(300);
  await A.moveToHotbar(A, 29, 2); // B.BLOCK_GOLD = 29
  A.slot = 2; A.input(103, 0, 0, 0);
  await sleep(200);
  let mx, my, mz;
  let base = null;
  const fy = Math.floor(A.pos.y);
  outer: for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let y = fy - 3; y <= fy - 1; y++) {
      const X = Math.floor(A.pos.x) + dx, Z = Math.floor(A.pos.z) + dz;
      if (A.getBlock(X, y, Z) > 0 && A.getBlock(X, y + 1, Z) === 0) { base = { x: X, y, z: Z }; break outer; }
    }
  }
  if (base) {
    mx = base.x; my = base.y + 1; mz = base.z;
    A.send(C2S.PLACE_BLOCK, (w) => w.i32(base.x).i16(base.y).i32(base.z).u8(1));
    await sleep(400);
  }
  const goldAt = A.blockUpdates.find(u => u[0] === mx && u[1] === my && u[2] === mz);
  console.log(`  marcador: (${mx},${my},${mz}) id=${goldAt?.[3]}`);
  ok(goldAt && goldAt[3] === 29, 'bloco de ouro colocado (marcador de persistência)');
  await cmd(A, '/save');
  await sleep(500);

  // Exercita montarias depois de salvar o marcador, longe das asserções anteriores.
  await testMounts(A, B);
  await testCapture(A, B);

  // Invocar o inimigo por último para não matar o cavaleiro antes da montaria.
  await cmd(A, '/time set noite');
  await sleep(300);
  ok(A.worldTime >= 13000 && A.worldTime < 24000, `hora = noite (${A.worldTime})`);
  await cmd(A, '/summon esquálido');
  await sleep(600);
  const hostiles = [...A.entities.values()].filter(e => e.kind === 9);
  ok(hostiles.length > 0, `mob hostil spawnado (${hostiles.map(e => `k${e.kind}`).join(',')})`);

  console.log('  chat final de A:', JSON.stringify(A.chat));
  console.log(`\n== resultado: ${pass} pass, ${fail} fail ==`);
  console.log(`MARKER=${mx},${my},${mz}`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch(e => { console.error('E2E erro:', e); process.exit(1); });
