// Blocária — cliente principal: loop de jogo, wiring de rede/UI/mundo.

import { aurora, guide, displayItem } from './aurora.js';
import * as THREE from 'three';
import {
  B, ITEM, blockDef, itemDef, isEmpty, Stack, REACH_DISTANCE,
  MOB, BIOME, capturedKind,
} from '@blocaria/shared';
import { paintGear } from './gear-art.js';
import { paintCircuit } from './circuit-art.js';
import { buildAtlas, setAtlasCanvas } from './atlas.js';
import { ClientWorld, bioColorList, chunkKey } from './world.js';
import { Renderer } from './renderer.js';
import { touchControls } from './touch.js';
import { Input, KEY_JUMP, KEY_SNEAK } from './input.js';
import { NetClient, EntitySnap, PlayerStateInfo, resolveServerUrl } from './net.js';
import { ClientPlayer, GM } from './player.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { EntityView, makePlayerModel } from './entities.js';
import type { Job } from './meshworker.js';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const atlas = buildAtlas();
paintGear(atlas.ctx);
paintCircuit(atlas.ctx);
setAtlasCanvas(atlas.canvas);

const world = new ClientWorld();
const renderer = new Renderer(canvas, atlas.canvas);
const input = new Input(canvas);
const touch = touchControls(canvas, input, aurora, () => {
  if (!playing || !input.enabled || player.dead) return;
  suspendControls();
  ui.openChat();
});
function controlsActive(): boolean {
  return input.enabled && playing && !player.dead;
}
const audio = new Audio();

// ---- mesh worker pool ------------------------------------------------------
const WORKERS = Math.min(4, navigator.hardwareConcurrency || 2);
const workers: Worker[] = [];
const workerBusy: boolean[] = [];
const workerT0: number[] = [];
const meshSeq = new Map<number, number>();
let meshSeqCounter = 0;
const perf = {
  frames: 0, frameMsSum: 0, frameMsMax: 0,
  meshJobs: 0, meshMsSum: 0, meshMsMax: 0, meshStaleDropped: 0,
};
for (let i = 0; i < WORKERS; i++) {
  const w = new Worker(new URL('./meshworker.ts', import.meta.url), { type: 'module' });
  workers.push(w); workerBusy.push(false); workerT0.push(0);
  w.onmessage = (ev) => {
    workerBusy[i] = false;
    const meshMs = performance.now() - workerT0[i];
    perf.meshJobs++; perf.meshMsSum += meshMs; if (meshMs > perf.meshMsMax) perf.meshMsMax = meshMs;
    const { cx, cz, seq, opaque, cutout, trans, cross } = ev.data;
    const c = world.get(cx, cz);
    if (!c) { perf.meshStaleDropped++; return; } // chunk descarregado enquanto meshed
    if (seq !== meshSeq.get(chunkKey(cx, cz))) { perf.meshStaleDropped++; return; } // job mais novo já postado
    renderer.applyMesh(cx, cz, { opaque, cutout, trans, cross });
    meshSeq.delete(chunkKey(cx, cz));
  };
}

function scheduleMesh(cx: number, cz: number): void {
  const c = world.get(cx, cz);
  if (!c || !c.meshDirty) return;
  for (let i = 0; i < WORKERS; i++) {
    if (!workerBusy[i]) {
      const padded = world.buildPadded(cx, cz);
      if (!padded) return;
      const seq = ++meshSeqCounter;
      meshSeq.set(chunkKey(cx, cz), seq);
      c.meshDirty = false;
      workerBusy[i] = true;
      workerT0[i] = performance.now();
      workers[i].postMessage({ cx, cz, seq, ...padded, bioCols: bioColorList() } as Job, [
        padded.blocks.buffer, padded.sky.buffer, padded.blk.buffer, padded.biomes.buffer,
      ]);
      return;
    }
  }
  // nenhum worker livre: recoloca na fila se ainda não estiver lá
  const k = chunkKey(cx, cz);
  if (!world.remeshQueue.includes(k)) world.remeshQueue.push(k);
}

// ---- estado do jogo --------------------------------------------------------
const modeNames = ['Sobrevivência', 'Criativo', 'Espectador'];
let serverAllowsSwitch = false;
let operator = false;
let player: ClientPlayer;
let net: NetClient;
const entities = new Map<number, EntityView>();
const mountCandidates = new Map<number, EntityView>();
const mountNames: Partial<Record<number, string>> = {
  [MOB.PIRRE]: aurora ? 'Charizard' : 'Pirrê',
  [MOB.BRASILHA]: aurora ? 'Zekrom' : 'Brasilha',
};
const mountHelp = document.createElement('div');
mountHelp.id = 'mount-help';
mountHelp.hidden = true;
mountHelp.setAttribute('role', 'status');
mountHelp.style.cssText = 'position:absolute;top:62px;left:50%;transform:translateX(-50%);max-width:94vw;text-align:center;color:#fff;background:#111c;padding:5px 8px;font-size:13px;';
const mountCameraTarget = new THREE.Vector3();
let mountId = 0;
let rider: ReturnType<typeof makePlayerModel> | undefined;
let previousMountCamera = 0;
let nearbyMount = 0;
let nextMountSearch = 0;
let timeTicks = 0;
let weather = 0;
let spawnPos = { x: 0, y: 80, z: 0 };
let myId = 0;
let playing = false;
let crackUntil = 0;
let digTarget: { x: number; y: number; z: number; id: number; single: boolean } | null = null;
let lastFrame = 0;
let fps = 60;
let ui: UI;
let settings = {
  viewDist: touch.active ? 5 : 8, fov: 75, sens: 1.0, ao: true, clouds: true, particles: true,
  lang: 'pt', invertY: false,
};
try { Object.assign(settings, JSON.parse(localStorage.getItem('blocaria.settings') ?? '{}')); } catch { /* ok */ }
const vdQ = Number(new URLSearchParams(location.search).get('vd'));
if (vdQ >= 2 && vdQ <= 12) settings.viewDist = vdQ;

const saveSettings = () => localStorage.setItem('blocaria.settings', JSON.stringify(settings));

// eventos de rede — definidos em makeHandlers() depois que player/ui existem
function makeHandlers() {
  return {
    onInit(init: import('./net.js').InitInfo): void {
      myId = init.playerId;
      serverAllowsSwitch = init.allowSelfModeChange;
      player.body.x = init.x; player.body.y = init.y; player.body.z = init.z;
      player.resetCameraSmoothing();
      player.yaw = init.yaw; player.pitch = init.pitch;
      player.gamemode = init.gamemode;
      player.body.flying = init.gamemode === GM.CRIATIVO;
      player.body.noClip = init.gamemode === GM.ESPECTADOR;
      player.health = init.health; player.hunger = init.hunger;
      player.saturation = init.saturation; player.xp = init.xp; player.level = init.level;
      spawnPos = { x: init.spawnX, y: init.spawnY, z: init.spawnZ };
      timeTicks = init.time;
      ui.els.menuroot.innerHTML = '';
      playing = true;
      ui.root.appendChild(mountHelp);
      resumeControls();
      audio.resume();
      audio.startMusic();
      audio.startAmbient(() => player.eyeY < 40 && world.skyAt(Math.floor(player.body.x), Math.floor(player.eyeY), Math.floor(player.body.z)) < 5);
      renderer.setFogDist(settings.viewDist);
      renderer.camera.fov = settings.fov;
      renderer.camera.updateProjectionMatrix();
      net.setSettings(settings.viewDist);
      ui.chat(`<yellow>${init.motd}</yellow>`);
      if (init.health <= 0) { player.dead = true; suspendControls(); ui.showDeath('Você renasceu derrotado'); }
    },
    onChunk(cx: number, cz: number, blocks: Uint16Array, biomes: Uint8Array): void {
      world.addChunk(cx, cz, blocks, biomes);
    },
    onUnload(cx: number, cz: number): void {
      meshSeq.delete(chunkKey(cx, cz));
      world.removeChunk(cx, cz);
      renderer.removeMesh(cx, cz);
    },
    onBlockUpdate(ups: [number, number, number, number][]): void {
      for (const [x, y, z, id] of ups) {
        const old = world.getBlock(x, y, z);
        world.setBlock(x, y, z, id);
        if (id === B.AIR && old !== B.AIR) {
          renderer.spawnParticles(x + 0.5, y + 0.5, z + 0.5, 'block', 12, blockDef(old).tiles[0]);
          audio.play('break_' + (blockDef(old).soundType), x, y, z, 0.8);
        }
      }
    },
    onEntitySpawn(e: EntitySnap): void {
      if (e.id === myId) return;
      if (!entities.has(e.id)) {
        const v = new EntityView(e, e.name ? [...e.name].reduce((a, c) => a + c.charCodeAt(0) * 31, 7) : 0);
        entities.set(e.id, v);
        if (mountNames[e.kind]) mountCandidates.set(e.id, v);
        renderer.entityGroup.add(v.group);
      }
    },
    onEntityDelta(deltas: { id: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; anim: number; headYaw: number }[]): void {
      for (const d of deltas) {
        if (d.id === myId) continue;
        const v = entities.get(d.id);
        if (v) {
          v.pushSnap(d.x, d.y, d.z, d.yaw);
          v.lastHeadYaw = d.headYaw;
          v.lastPitch = d.pitch;
        }
      }
    },
    onEntityRemove(id: number): void {
      mountCandidates.delete(id);
      if (nearbyMount === id) nearbyMount = 0;
      const v = entities.get(id);
      if (v) { renderer.entityGroup.remove(v.group); v.dispose(); entities.delete(id); }
    },
    onPlayerState(s: PlayerStateInfo): void {
      const changed = player.gamemode !== s.gamemode;
      const hpBefore = player.health;
      player.health = s.health; player.hunger = s.hunger; player.saturation = s.saturation;
      if (s.flying !== undefined) player.body.flying = s.flying;
      else if (changed) player.body.flying = s.gamemode === GM.CRIATIVO;
      player.body.noClip = s.gamemode === GM.ESPECTADOR;
      player.oxygen = s.oxygen; player.gamemode = s.gamemode;
      const wasMounted = mountId !== 0;
      applyMount(s.mountId);
      if (wasMounted || mountId) {
        // A montaria é simulada pelo servidor com uma caixa de colisão diferente.
        player.pending.length = 0;
        Object.assign(player.body, { x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz });
      } else {
        player.reconcile(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.seqAck);
      }
      if (changed) {
        refreshMode();
        if (ui.invOpen && !ui.containerOpen) ui.renderInvScreen(s.gamemode === GM.CRIATIVO ? 'creative' : 'inv');
      }
      if (s.health < hpBefore) ui.damageFlash();
    },
    onInventory(inv: Stack[], armor: Stack[], offhand: Stack, cursor: Stack, craftGrid: Stack[], craftResult: Stack, hotbarSlot: number): void {
      const prevSel = ui.inv[27 + player.hotbarSlot];
      const caught = capturedKind(inv[27 + hotbarSlot]?.id);
      if (guide && caught !== undefined && !guide.has(caught)) guide.record(caught);
      ui.inv = inv; ui.armor = armor; ui.offhand = offhand; ui.cursor = cursor;
      ui.craftGrid = craftGrid; ui.craftResult = craftResult; ui.hotbarSlot = hotbarSlot;
      player.hotbarSlot = hotbarSlot;
      ui.renderHotbar();
      if (ui.invOpen) ui.renderInvScreen(ui.containerOpen ? (ui.containerKind === 0 ? 'chest' : ui.containerKind === 1 ? 'furnace' : 'workbench') : (player.gamemode === GM.CRIATIVO ? 'creative' : 'inv'));
      const sel = inv[27 + hotbarSlot];
      if (!isEmpty(sel) && (!prevSel || prevSel.id !== sel.id)) {
        ui.els.itemname.textContent = displayItem(sel.id);
        ui.itemNameTimer = performance.now();
      }
    },
    onContainerOpen(kind: number, x: number, y: number, z: number, slots: Stack[]): void {
      void x; void y; void z;
      ui.openContainer(kind, slots);
      suspendControls();
      audio.play(kind === 0 ? 'chest_open' : 'furnace');
    },
    onContainerUpdate(slots: Stack[]): void {
      ui.containerSlots = slots;
      if (ui.invOpen) ui.renderInvScreen(ui.containerKind === 0 ? 'chest' : ui.containerKind === 1 ? 'furnace' : 'workbench');
    },
    onChat(text: string): void { ui.chat(text); audio.play('pop'); },
    onWorldState(time: number, w: number, sx: number, sy: number, sz: number, sleeping: boolean): void {
      timeTicks = time; weather = w;
      spawnPos = { x: sx, y: sy, z: sz };
      if (sleeping) ui.chat('<gray>Dormindo…</gray>');
    },
    onSound(name: string, x: number, y: number, z: number, vol: number): void {
      audio.play(name, x, y, z, vol);
    },
    onParticles(kind: string, x: number, y: number, z: number, count: number, arg: number): void {
      if (settings.particles) renderer.spawnParticles(x, y, z, kind, count, arg);
    },
    onDigProgress(x: number, y: number, z: number, stage: number): void {
      if (digTarget && (digTarget.x !== x || digTarget.y !== y || digTarget.z !== z)) return;
      if (digTarget) player.digProgress = stage / 10;
      renderer.setCrack(x, y, z, stage >= 10 ? -1 : stage);
      crackUntil = performance.now() + 300;
    },
    onDamage(amt: number, cause: string): void {
      ui.damageFlash(); audio.play('hurt');
      ui.chat(`<red>−${Number(amt.toFixed(1))} PV · ${cause}</red>`);
    },
    onDeath(cause: string): void {
      player.dead = true;
      applyMount(0);
      suspendControls();
      if (ui.chatOpen) ui.closeChat();
      if (ui.invOpen) ui.closeInventory();
      ui.closeMenus();
      ui.showDeath(cause);
      audio.play('death');
    },
    onRespawn(x: number, y: number, z: number): void {
      player.pending.length = 0;
      player.body.onGround = player.body.inWater = player.body.onLadder = false;
      player.body.x = x; player.body.y = y; player.body.z = z;
      player.resetCameraSmoothing();
      player.body.vx = player.body.vy = player.body.vz = 0;
      if (player.dead) {
        player.dead = false;
        player.health = 20;
        audio.play('respawn');
        resumeControls();
      }
    },
    onPlayerList(list: { id: number; name: string; gamemode: number; ping: number; op: boolean }[]): void {
      const me = list.find(p => p.id === myId);
      if (me) { net.ping = me.ping; operator = me.op; refreshMode(); }
      const el = ui.els.playerlist;
      el.innerHTML = list.map(p => `<div><span>${p.name}${p.op ? ' <span style="color:#fa5">★</span>' : ''} · ${modeNames[p.gamemode]}</span><span>${p.ping}ms</span></div>`).join('');
    },
    onKick(reason: string): void {
      showConnectionError(reason, false);
    },
    onEffect(effect: number, entityId: number): void {
      const v = entities.get(entityId);
      if (!v) return;
      if (effect === 0 || effect === 1) v.hurtFlash = 1;
      if (effect === 2) renderer.spawnParticles(v.group.position.x, v.group.position.y + 1, v.group.position.z, 'heart', 5);
    },
    onFurnace(burn: number, cook: number, total: number): void {
      ui.furnaceState = { burn, cook, burnTotal: total };
      if (ui.invOpen && ui.containerKind === 1) ui.renderInvScreen('furnace');
    },
    onXp(xp: number, level: number): void {
      if (level > player.level) audio.play('levelup');
      player.xp = xp; player.level = level;
    },
    onConnectFail(msg: string): void {
      showConnectionError(msg, true);
    },
  };
}

const retryKey = 'blocaria.retry';
let destination: [string, string];
function showConnectionError(message: string, retry: boolean): void {
  const joined = playing;
  playing = false;
  suspendControls();
  applyMount(0);
  mountHelp.hidden = true;
  if (ui.chatOpen) ui.closeChat();
  if (ui.invOpen) ui.closeInventory();
  ui.mapCanvas.remove();
  void audio.ctx.suspend();
  const root = ui.els.menuroot;
  root.innerHTML = '<div class="screen"><div class="panel" role="alert"><h1></h1><h2></h2><button class="px">Voltar ao início</button></div></div>';
  root.querySelector('h1')!.textContent = joined ? 'Conexão perdida' : 'Falha ao entrar';
  root.querySelector('h2')!.textContent = message;
  const back = root.querySelector('button')!;
  back.onclick = quit;
  if (retry) {
    const reconnect = document.createElement('button');
    reconnect.className = 'px';
    reconnect.textContent = 'Reconectar';
    reconnect.onclick = () => {
      // Recomece com mundo, malhas e entrada limpos. A tentativa só vale uma vez.
      sessionStorage.setItem(retryKey, JSON.stringify(destination));
      location.reload();
    };
    back.before(reconnect);
    reconnect.focus();
  } else back.focus();
}

function bindUI(): void {
  ui.onInvAction = (region, slot, button) => {
    net.invClick(region, slot, button);
  };
  ui.onChatSend = (t) => { if (t.trim()) net.sendChat(t); };
  ui.onSelectSlot = index => {
    if (!input.enabled || player.dead) return;
    player.hotbarSlot = ui.hotbarSlot = index;
    ui.renderHotbar();
  };
  ui.onOverlayClose = resumeControls;
  ui.onRespawn = () => net.respawn();
  ui.onRecipeClick = (id) => net.craftRecipe(id);
}

function applyMount(id: number): void {
  if (id === mountId) return;
  player.resetCameraSmoothing();
  if (!mountId && id) {
    previousMountCamera = player.camMode;
    player.camMode = 1;
    mountCameraTarget.set(player.body.x, player.eyeY, player.body.z);
    renderer.camera.position.copy(mountCameraTarget);
  } else if (!id) {
    player.camMode = previousMountCamera;
  }
  mountId = id;
  lastSpace = 0;
  nextMountSearch = 0;
}

function findMount(): number {
  const { x, y, z } = player.body;
  const forwardX = -Math.sin(player.yaw), forwardZ = -Math.cos(player.yaw);
  let closest = 0, closestDist = 25;
  let front = 0, frontDist = 25;
  for (const [id, view] of mountCandidates) {
    if (view.deathT >= 0) continue;
    const dx = view.snapB.x - x, dy = view.snapB.y - y, dz = view.snapB.z - z;
    const dist = dx * dx + dy * dy + dz * dz;
    if (dist <= closestDist) {
      closest = id;
      closestDist = dist;
    }
    if (dist <= frontDist && dx * forwardX + dz * forwardZ > Math.hypot(dx, dz) * 0.5) {
      front = id;
      frontDist = dist;
    }
  }
  return front || closest;
}

function updateMountHelp(t: number): void {
  if (!input.enabled || player.dead || ui.hudHidden || ui.mapOpen || input.keys.has('Tab')) {
    mountHelp.hidden = true;
    return;
  }
  if (!mountId && t >= nextMountSearch) {
    nearbyMount = findMount();
    nextMountSearch = t + 200;
  }
  const candidate = mountCandidates.get(mountId || nearbyMount);
  const name = candidate && mountNames[candidate.kind];
  const text = touch.active
    ? mountId ? name ?? 'Montaria' : name ? 'Toque em Montar · ' + name : ''
    : mountId
    ? `${name ?? 'Montaria'} · WASD mover · Espaço subir · Shift descer · R desmontar`
    : name ? `R para montar ${name}` : '';
  if (mountHelp.textContent !== text) mountHelp.textContent = text;
  mountHelp.hidden = !text;
}

// ---- interação com blocos ----------------------------------------------------

function blockSound(id: number, verb: 'step' | 'break' | 'place'): string {
  return `${verb}_${blockDef(id).soundType}`;
}

function stopDig(): void {
  if (!digTarget) return;
  const { x, y, z } = digTarget;
  digTarget = null;
  player.digProgress = 0;
  renderer.setCrack(x, y, z, -1);
  net.digStop();
}
window.addEventListener('blur', stopDig);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopDig(); });

function handleInteraction(dt: number): void {
  if (crackUntil && performance.now() > crackUntil) {
    renderer.setCrack(0, 0, 0, -1);
    crackUntil = 0;
  }
  const hit = player.rayHit();
  player.lastHit = hit;
  renderer.selectBox.visible = !!hit && !player.dead;
  if (hit) {
    const part = hit.part;
    if (part) {
      renderer.selectBox.scale.set(part.maxX-part.minX, part.maxY-part.minY, part.maxZ-part.minZ);
      renderer.selectBox.position.set(hit.x + (part.maxX+part.minX)/2, hit.y + (part.maxY+part.minY)/2,
        hit.z + (part.maxZ+part.minZ)/2);
    } else {
      renderer.selectBox.scale.setScalar(1);
      renderer.selectBox.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
    }
  }

  if (guide && controlsActive() && !player.dead && input.codeHit('KeyG')) {
    const id = raycastEntity(hit?.dist ?? REACH_DISTANCE);
    ui.els.itemname.textContent = guide.record(id === null ? 0 : entities.get(id)!.kind);
    ui.itemNameTimer = performance.now();
  }

  // Um toque inicia uma única ação. Segurar Atacar continua minerando.
  const tap = input.aimTapped;
  const pressed = tap || input.leftClicked;
  const entity = controlsActive() && (pressed || input.leftDown || digTarget)
    ? raycastEntity(hit?.dist ?? REACH_DISTANCE) : null;
  const block = hit && world.getBlock(hit.x, hit.y, hit.z);
  if (digTarget && (!controlsActive() || !hit || entity !== null || input.rightClicked ||
      player.gamemode !== GM.SOBREVIVENCIA || (!digTarget.single && !input.leftDown) ||
      hit.x !== digTarget.x || hit.y !== digTarget.y || hit.z !== digTarget.z || block !== digTarget.id)) {
    stopDig();
  }
  if (controlsActive() && entity !== null && pressed) {
    net.attack(entity);
    player.swing = 1;
    audio.play('swing');
  } else if (controlsActive() && entity === null && hit && block && (pressed || input.leftDown || digTarget)) {
    const { x, y, z } = hit;
    if (player.gamemode === GM.CRIATIVO) {
      net.breakBlock(x, y, z);
      player.swing = 1;
    } else if (player.gamemode === GM.SOBREVIVENCIA && blockDef(block).hardness >= 0) {
      if (!digTarget) {
        digTarget = { x, y, z, id: block, single: tap };
        net.digStart(x, y, z);
      } else if (tap) digTarget.single = true;
      player.swing = 0.5 + Math.sin(performance.now() / 80) * 0.5;
      if (Math.random() < .3) renderer.spawnParticles(x + .5, y + .5, z + .5, 'block', 1, blockDef(block).tiles[0]);
    }
  }

  // botão direito: usar/colocar
  if (input.enabled && input.rightClicked && !player.dead) {
    const held = ui.inv[27 + player.hotbarSlot];
    // O balde vazio mira a fonte, mesmo quando o fundo está fora de alcance.
    const targetHit = held?.id === ITEM.BALDE ? player.rayHit(REACH_DISTANCE, true) : hit;
    const e = raycastEntity(targetHit?.dist ?? REACH_DISTANCE + 1);
    if (held && itemDef(held.id)?.ranged) {
      net.useItem(Math.floor(player.body.x), Math.floor(player.body.y), Math.floor(player.body.z), 255);
    } else if (e && !input.down('sneak')) {
      net.interactEntity(e);
    } else if (targetHit) {
      const target = world.getBlock(targetHit.x, targetHit.y, targetHit.z);
      const def = blockDef(target);
      if (def.interact && !input.down('sneak')) {
        net.useBlock(targetHit.x, targetHit.y, targetHit.z);
      } else if (held && !isEmpty(held)) {
        const idef = itemDef(held.id);
        if (idef?.blockId !== undefined) {
          net.placeBlock(targetHit.x, targetHit.y, targetHit.z, faceOf(targetHit));
        } else if (idef?.food || idef?.kind === 'bucket' || idef?.kind === 'special' ||
                   idef?.tool === 'hoe' || held.id === ITEM.ISQUEIRO || held.id === ITEM.SEMENTES) {
          net.useItem(targetHit.x, targetHit.y, targetHit.z, faceOf(targetHit));
        }
      }
    } else if (held && !isEmpty(held)) {
      const idef = itemDef(held.id);
      if (idef?.food) {
        net.useItem(Math.floor(player.body.x), Math.floor(player.body.y), Math.floor(player.body.z), 255);
      }
    }
  }
  // segurar botão direito (comer — servidor controla; reenvio de uso contínuo)
  if (input.enabled && input.rightDown && !player.dead) {
    const held = ui.inv[27 + player.hotbarSlot];
    if (held && !isEmpty(held) && itemDef(held.id)?.food) {
      player.using = true;
      player.useTicks += dt;
      if (player.useTicks > 0.3) { player.useTicks = 0; }
    }
  } else { player.using = false; player.useTicks = 0; }

  // botão do meio: pick block
  if (input.enabled && input.middleClicked && hit && player.gamemode === GM.CRIATIVO) {
    const id = world.getBlock(hit.x, hit.y, hit.z);
    if (id !== B.AIR) net.pickBlock(id);
  }
}

function faceOf(hit: { nx: number; ny: number; nz: number }): number {
  // ordem do protocolo (mesma do servidor): -y=0, +y=1, -z=2, +z=3, -x=4, +x=5
  if (hit.ny === -1) return 0;
  if (hit.ny === 1) return 1;
  if (hit.nz === -1) return 2;
  if (hit.nz === 1) return 3;
  if (hit.nx === -1) return 4;
  return 5;
}

function raycastEntity(limit = REACH_DISTANCE + 1): number | null {
  const [dx, dy, dz] = player.lookDir();
  const ex = player.body.x, ey = player.visualEyeY, ez = player.body.z;
  let best: number | null = null;
  let bestD = limit;
  for (const v of entities.values()) {
    if (v.snap.id === mountId || v.kind === MOB.ITEM_DROP || v.kind === MOB.XP_ORB || v.kind === MOB.ARROW) continue;
    const p = v.group.position;
    // esfera aproximada
    const w = 0.7, h = 1.4;
    const cx = p.x, cy = p.y + h / 2, cz = p.z;
    const ox = ex - cx, oy = ey - cy, oz = ez - cz;
    const t = -(ox * dx + oy * dy + oz * dz);
    if (t < 0 || t > bestD + 1) continue;
    const px = ex + dx * t, py = ey + dy * t, pz = ez + dz * t;
    const d = Math.hypot(px - cx, Math.max(0, Math.abs(py - cy) - h / 2), pz - cz);
    if (d < w && t < bestD) { bestD = t; best = v['snap'].id; }
  }
  return best;
}

// ---- menus / opções ----------------------------------------------------------

// Esc durante pointer lock não chega à página: o browser consome a tecla e só
// dispara pointerlockchange — o pause abre via input.onUnlock.
function refreshMode(): void {
  const menu = ui.els.menuroot;
  const button = menu.querySelector<HTMLButtonElement>('#switchMode');
  const current = menu.querySelector('#currentMode');
  if (!button || !current) return;
  const allowed = operator || serverAllowsSwitch;
  const next = player.gamemode === GM.CRIATIVO ? 'Sobrevivência' : 'Criativo';
  const action = allowed ? 'Mudar para ' + next : 'Troca restrita pelo servidor';
  const status = 'Modo atual · ' + modeNames[player.gamemode];
  button.disabled = !allowed;
  if (button.textContent !== action) button.textContent = action;
  if (current.textContent !== status) current.textContent = status;
}

function requestModeSwitch(): void {
  if (operator || serverAllowsSwitch) {
    net.sendChat('/gamemode ' + (player.gamemode === GM.CRIATIVO ? 'sobrevivencia' : 'criativo'));
  }
}

function suspendControls(): void {
  stopDig();
  touch.show(false);
  input.enabled = false;
  input.keys.clear();
  input.leftDown = input.rightDown = false;
  input.endFrame();
  lastSpace = 0;
  input.unlock();
}

function resumeControls(): void {
  if (!playing || player.dead || ui.invOpen || ui.chatOpen || ui.els.menuroot.childElementCount) return;
  input.keys.clear();
  input.enabled = true;
  touch.show(true);
  if (!touch.active) input.lock();
}

function openPause(focusOptions = false): void {
  if (ui.els.menuroot.childElementCount) return;
  suspendControls();
  ui.showPause(showOptions, quit, requestModeSwitch, resumeControls, focusOptions);
  refreshMode();
}

function showOptions(): void {
  const root = ui.els.menuroot;
  const scr = document.createElement('div');
  scr.className = 'screen';
  scr.id = 'optionsscr';
  const p = document.createElement('div');
  p.className = 'panel';
  p.innerHTML = '<h1>Opções</h1>';
  p.append(ui.modeControl(requestModeSwitch));
  const opt = <T extends string | number | boolean>(label: string, get: () => T, set: (v: T) => void, min = 0, max = 10, step = 1) => {
    const row = document.createElement('div');
    row.style.display = 'flex'; row.style.justifyContent = 'space-between'; row.style.alignItems = 'center'; row.style.gap = '10px';
    const l = document.createElement('span');
    l.style.color = '#fff';
    l.textContent = label;
    const right = document.createElement('span');
    if (typeof get() === 'boolean') {
      const b = document.createElement('button');
      b.className = 'px';
      b.textContent = get() ? 'ON' : 'OFF';
      b.onclick = () => { set((!get()) as T); b.textContent = get() ? 'ON' : 'OFF'; saveSettings(); };
      right.appendChild(b);
    } else {
      const r = document.createElement('input');
      r.type = 'range'; r.min = String(min); r.max = String(max); r.step = String(step); r.value = String(get());
      r.style.width = '160px';
      const v = document.createElement('span');
      v.style.color = '#8f8'; v.style.width = '40px';
      v.textContent = String(get());
      r.oninput = () => { set(Number(r.value) as T); v.textContent = r.value; saveSettings(); applySettings(); };
      right.append(r, v);
    }
    row.append(l, right);
    p.appendChild(row);
  };
  opt('Distância de renderização', () => settings.viewDist, v => settings.viewDist = v, 3, 12);
  opt('Campo de visão (FOV)', () => settings.fov, v => settings.fov = v, 50, 110);
  opt('Sensibilidade', () => settings.sens, v => settings.sens = v, 0.1, 3, 0.1);
  opt('Volume geral', () => audio.volumes.master, v => { audio.volumes.master = v; audio.master.gain.value = v; }, 0, 1, 0.05);
  opt('Volume música', () => audio.volumes.music, v => audio.volumes.music = v, 0, 1, 0.05);
  opt('Ambient Occlusion', () => settings.ao, v => settings.ao = v);
  opt('Nuvens', () => settings.clouds, v => { settings.clouds = v; renderer.cloudMesh.visible = v; });
  opt('Partículas', () => settings.particles, v => settings.particles = v);
  opt('Inverter Y', () => settings.invertY, v => settings.invertY = v);
  const langBtn = document.createElement('button');
  langBtn.className = 'px';
  langBtn.textContent = 'Idioma: ' + (settings.lang === 'pt' ? 'Português' : 'English');
  langBtn.onclick = () => {
    settings.lang = settings.lang === 'pt' ? 'en' : 'pt';
    langBtn.textContent = 'Idioma: ' + (settings.lang === 'pt' ? 'Português' : 'English');
    saveSettings();
  };
  p.appendChild(langBtn);
  const backBtn = document.createElement('button');
  backBtn.className = 'px'; backBtn.textContent = 'Voltar';
  backBtn.id = 'optionsBack';
  backBtn.onclick = () => { scr.remove(); openPause(true); };
  p.appendChild(backBtn);
  scr.appendChild(p);
  root.appendChild(scr);
  refreshMode();
  const modeButton = p.querySelector<HTMLButtonElement>('#switchMode:enabled');
  (modeButton ?? backBtn).focus();
}

function applySettings(): void {
  renderer.setFogDist(settings.viewDist);
  renderer.camera.fov = settings.fov;
  renderer.camera.updateProjectionMatrix();
  net?.setSettings(settings.viewDist);
}

// ---- loop principal -----------------------------------------------------------

function frame(t: number): void {
  requestAnimationFrame(frame);
  const frameT0 = performance.now();
  const elapsed = t - lastFrame;
  const dt = Math.min(0.1, elapsed / 1000);
  lastFrame = t;
  if (!playing || !player || !ui) return;
  fps = 1000 / (0.9 * (1000 / fps) + 0.1 * Math.max(1, elapsed));
  if (!document.hidden) renderer.adjustResolution(elapsed);

  // look
  if (controlsActive()) {
    player.yaw += input.mouseDX * 0.0022 * settings.sens;
    player.pitch += input.mouseDY * 0.0022 * settings.sens * (settings.invertY ? -1 : 1);
    player.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, player.pitch));
  }

  // teclas especiais
  if (input.codeHit('F5')) player.camMode = (player.camMode + 1) % 3;
  if (input.codeHit('F3')) { ui.debug = !ui.debug; ui.els.debug.style.display = ui.debug ? 'block' : 'none'; }
  if (input.codeHit('F1')) {
    ui.hudHidden = !ui.hudHidden;
    for (const id of ['crosshair', 'hotbar', 'stats', 'compass', 'azim', 'itemname']) {
      ui.els[id].style.display = ui.hudHidden ? 'none' : '';
    }
  }
  if (input.codeHit('F2')) {
    renderer.render();
    const a = document.createElement('a');
    a.download = `blocaria-${Date.now()}.png`;
    a.href = canvas.toDataURL();
    a.click();
  }
  ui.els.playerlist.style.display = input.enabled && input.keys.has('Tab') ? 'block' : 'none';
  if (input.codeHit('KeyM')) {
    ui.mapOpen = !ui.mapOpen;
    if (ui.mapOpen) {
      ui.renderMap(world, Math.floor(player.body.x), Math.floor(player.body.z));
      if (!ui.mapCanvas.parentElement) document.body.appendChild(ui.mapCanvas);
      ui.mapCanvas.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;border:3px solid #444;image-rendering:pixelated;width:512px;height:512px;';
    } else ui.mapCanvas.remove();
  }

  if (input.codeHit('Escape')) {
    if (ui.chatOpen) ui.closeChat();
    else if (ui.invOpen) ui.closeInventory();
    else if (!player.dead) {
      const back = ui.els.menuroot.querySelector<HTMLButtonElement>('#optionsBack');
      if (back) back.click();
      else openPause();
    }
  }
  if (input.codeHit('KeyE') && ui.invOpen) ui.closeInventory();
  else if (input.codeHit('KeyE') && controlsActive()) {
    ui.openInventory(player.gamemode === GM.CRIATIVO);
    suspendControls();
  }
  if (controlsActive() && (input.codeHit('KeyT') || input.codeHit('Slash'))) {
    ui.openChat(input.codeHit('Slash') ? '/' : '');
    suspendControls();
  }
  if (input.codeHit('KeyQ') && controlsActive()) {
    net.dropItem(input.keys.has('ControlLeft') ? 64 : 1);
  }
  if (controlsActive() && !player.dead && !ui.mapOpen && input.codeHit('KeyR')) {
    if (mountId) net.sendChat('/desmontar');
    else {
      const id = findMount();
      if (id) net.sendChat('/montar ' + id);
    }
  }
  // double-space voo (criativo/espectador)
  if (!mountId && input.enabled && input.codeHit('Space') && (player.gamemode === GM.CRIATIVO || player.gamemode === GM.ESPECTADOR)) {
    const now = performance.now();
    if (now - lastSpace < 280) net.flightToggle();
    lastSpace = now;
  }

  // hotbar
  if (controlsActive() && input.wheelDelta !== 0) {
    player.hotbarSlot = ((player.hotbarSlot + input.wheelDelta) % 9 + 9) % 9;
    ui.hotbarSlot = player.hotbarSlot;
    ui.renderHotbar();
  }
  for (let i = 0; i < 9; i++) {
    if (input.enabled && input.codeHit('Digit' + (i + 1))) {
      player.hotbarSlot = i;
      ui.hotbarSlot = i;
      ui.renderHotbar();
    }
  }

  // física + envio de input
  if (mountId && !player.dead) {
    net.sendInput(++player.seq, player.keysDown(), player.yaw, player.pitch, player.hotbarSlot);
  } else {
    player.tick(dt);
    player.advanceCamera(elapsed / 1000);
  }
  handleInteraction(dt);

  // relight + remesh
  world.processRelight(2);

  if (world.remeshQueue.length) for (const k of world.remeshQueue.splice(0, 3)) {
    const cx = Math.floor(k / 65536) - 32768, cz = (k % 65536) - 32768;
    scheduleMesh(cx, cz);
  }

  // entidades
  for (const v of entities.values()) v.update(world, renderer.day);

  if (mountId) {
    const mount = entities.get(mountId);
    if (mount) {
      mount.group.position.set(player.body.x, player.body.y - 1.1, player.body.z);
      mount.group.rotation.y = player.yaw;
    }
    if (!rider) {
      rider = makePlayerModel(myId);
      rider.legL.rotation.x = rider.legR.rotation.x = 1.14;
      rider.legL.rotation.z = -.38;
      rider.legR.rotation.z = .38;
      rider.armL.rotation.x = rider.armR.rotation.x = .8;
      renderer.entityGroup.add(rider.group);
    }
    rider.group.position.set(player.body.x, player.body.y - .61, player.body.z);
    rider.group.rotation.y = player.yaw;
  }
  if (rider) rider.group.visible = !!mountId && player.camMode !== 0;

  // câmera
  const [cx2, cy2, cz2, cyaw, cpitch] = player.cameraPos();
  if (mountId) {
    mountCameraTarget.set(cx2, cy2, cz2);
    renderer.camera.position.lerp(mountCameraTarget, 1 - Math.exp(-18 * dt));
  } else {
    renderer.camera.position.set(cx2, cy2, cz2);
  }
  renderer.camera.rotation.y = cyaw;
  renderer.camera.rotation.x = cpitch;
  const fov = settings.fov + player.fovKick;
  if (renderer.camera.fov !== fov) {
    renderer.camera.fov = fov;
    renderer.camera.updateProjectionMatrix();
  }
  if (player.camMode === 2) renderer.camera.rotation.y += Math.PI;

  // HUD
  touch.update(!!mountId, player.body.flying);
  updateMountHelp(t);
  ui.updateCompass(player.yaw);
  ui.updateStats(player.health, player.hunger, player.saturation, player.xp, player.level, player.oxygen, armorTotal());
  if (performance.now() - ui.itemNameTimer > 2000) ui.els.itemname.textContent = '';
  const submerged = player.submerged();
  ui.setWaterFog(submerged === 'water');
  ui.setLavaFog(submerged === 'lava');
  ui.els.crosshair.style.display = player.camMode === 0 && !ui.hudHidden ? '' : 'none';

  // clima efetivo: chuva vira neve em biomas frios (servidor só manda chuva/seco)
  const biomeHere = world.biomeAt(Math.floor(player.body.x), Math.floor(player.body.z));
  const snowing = weather === 1 && (biomeHere === BIOME.TUNDRA || (biomeHere === BIOME.MONTANHA && player.body.y > 110));
  const effWeather = snowing ? 2 : weather;

  // debug F3
  if (ui.debug) {
    const b = player.body;
    const biome = BIOME_NAMES[world.biomeAt(Math.floor(b.x), Math.floor(b.z))] ?? '?';
    ui.els.debug.textContent =
      `Blocária ${fps.toFixed(0)} FPS\n` +
      `XYZ ${b.x.toFixed(2)} / ${b.y.toFixed(2)} / ${b.z.toFixed(2)}\n` +
      `Chunk ${Math.floor(b.x / 16)} ${Math.floor(b.z / 16)}\n` +
      `Bioma: ${biome}\n` +
      `Azimute: ${player.azimuth().toFixed(0)}° (${azimuthCardinal(player.azimuth())}) pitch ${(player.pitch * 57.3).toFixed(0)}°\n` +
      `Luz: céu ${world.skyAt(Math.floor(b.x), Math.floor(player.eyeY), Math.floor(b.z))} bloco ${world.blkAt(Math.floor(b.x), Math.floor(player.eyeY), Math.floor(b.z))}\n` +
      `Hora: ${timeTicks} (${Math.floor(timeTicks / 1000 / 60)}min)  Clima: ${['limpo', 'chuva', 'neve'][effWeather]}\n` +
      `Entidades: ${entities.size}  Chunks: ${world.chunks.size}  Ping: ${net.ping}ms\n` +
      `Modo: ${['sobrevivência', 'criativo', 'espectador'][player.gamemode]}`;
  }

  // mundo visual
  renderer.updateSky(timeTicks, renderer.camera.position, effWeather);
  timeTicks += dt * 20; // avanço local entre syncs de WORLD_STATE
  renderer.updateParticles(dt, cx2, cz2, effWeather);
  audio.setListener(cx2, cy2, cz2, player.yaw);

  // som ambiente de chuva (somente quando chove no jogador, não submerso)
  if (weather === 1 && !submerged) {
    rainTimer += dt;
    if (rainTimer > 0.45) { rainTimer = 0; audio.play('rain', undefined, undefined, undefined, 0.35); }
  } else rainTimer = 0;

  // passos
  if (player.body.onGround && Math.hypot(player.body.vx, player.body.vz) > 2 && stepTimer <= 0) {
    const under = world.getBlock(Math.floor(player.body.x), Math.floor(player.body.y - 0.1), Math.floor(player.body.z));
    audio.play(blockSound(under, 'step'));
    stepTimer = 0.35;
    if (settings.particles && Math.random() < 0.5) renderer.spawnParticles(player.body.x, player.body.y + 0.1, player.body.z, 'block', 1, blockDef(under).tiles[0]);
  }
  stepTimer -= dt;

  renderer.render();
  input.endFrame();
  const frameMs = performance.now() - frameT0;
  perf.frames++; perf.frameMsSum += frameMs; if (frameMs > perf.frameMsMax) perf.frameMsMax = frameMs;
}

let lastSpace = 0;
let stepTimer = 0;
let rainTimer = 0;

const BIOME_NAMES: Record<number, string> = { 0: 'Planície', 1: 'Floresta', 2: 'Deserto', 3: 'Tundra', 4: 'Montanha', 5: 'Pântano', 6: 'Oceano', 7: 'Praia' };
function azimuthCardinal(deg: number): string {
  const c = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
  return c[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
function armorTotal(): number {
  let a = 0;
  for (const s of ui?.armor ?? []) if (!isEmpty(s)) a += itemDef(s.id)?.armor ?? 0;
  return a;
}

function quit(): void {
  location.reload();
}

// ---- boot -------------------------------------------------------------------

window.addEventListener('resize', () => renderer.resize());

net = new NetClient(makeHandlers() as never);
ui = new UI(net);
// probe de teste/perf — sem efeito em gameplay
(window as unknown as { __blocaria: unknown }).__blocaria = {
  world, renderer, entities, settings, perf, input,
  get meshIdle() { return !workerBusy.some(Boolean) && !world.relightQueue.length && !world.remeshQueue.length; },
  get net() { return net; }, get player() { return player; }, get ui() { return ui; },
  get mountId() { return mountId; },
  get playing() { return playing; }, get fps() { return fps; },
  get timeTicks() { return timeTicks; }, get weather() { return weather; },
};
function joinGame(url: URL, name: string): void {
  destination = [url.href, name];
  player = new ClientPlayer(world, net, input);
  bindUI();
  input.onUnlock = () => {
    if (!touch.active && controlsActive() && !ui.invOpen && !ui.chatOpen) openPause();
  };
  ui.els.menuroot.innerHTML = '<div class="screen"><div class="panel"><h1>Conectando…</h1></div></div>';
  net.connect(url, name);
}

function boot(): void {
  const retry = sessionStorage.getItem(retryKey);
  if (retry) {
    sessionStorage.removeItem(retryKey);
    try {
      const [address, nameOrPort, legacyName] = JSON.parse(retry);
      if (typeof address === 'string') {
        if (typeof nameOrPort === 'string') {
          joinGame(resolveServerUrl(address, location), nameOrPort);
          return;
        }
        if (Number.isInteger(nameOrPort) && typeof legacyName === 'string') {
          joinGame(resolveServerUrl(`${address}:${nameOrPort}`, location), legacyName);
          return;
        }
      }
    } catch { /* Uma tentativa inválida não impede a entrada pelo menu. */ }
  }
  ui.showMainMenu(joinGame);
}
boot();

requestAnimationFrame(frame);
