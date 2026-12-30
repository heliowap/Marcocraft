// Cliente principal: composição dos módulos, eventos do servidor e laço de quadros.

import './legacy-storage.js';

// touch.ts carrega touch.css, que precisa vir antes do CSS da interface.
import { touchControls } from './touch.js';
import { aurora, guide } from './aurora.js';
import { setWorldTheme } from './world-theme.js';
import { B, BATTLE_RESULT, BIOME, blockDef, capturedKind, HIT_EFFECT, itemDef } from '@marcocraft/shared';
import { paintCircuit } from './circuit-art.js';
import { paintEffects } from './effect-art.js';
import { buildAtlas, setAtlasCanvas } from './atlas.js';
import { ClientWorld, chunkKey } from './world.js';
import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { NetClient, resolveServerUrl, type NetEvents, type BattleStateInfo } from './net.js';
import { ClientPlayer, GM, MODE_NAMES } from './player.js';
import { Audio } from './audio.js';
import { local, session } from './storage.js';
import { HOTBAR_BINDS } from './keybinds.js';
import { createTerrainGate } from './terrain-gate.js';
import { createPickups } from './pickups.js';
import { createPanorama, type Panorama } from './panorama.js';
import { EntityView } from './entities.js';
import { createSettings } from './settings.js';
import { createPlayControls } from './play-controls.js';
import type { SlotAction } from './slot-actions.js';
import { createMeshes } from './meshes.js';
import { createMounts } from './mounts.js';
import { createInteraction } from './interaction.js';
import { createParticles, isPlant } from './particles.js';
import { skinSeed } from './player-body.js';
import { createSelfView } from './self-view.js';
import { createTargetOverlay } from './target-overlay.js';
import { UI } from './ui/index.js';
import { createBattleUi } from './ui/battle.js';
import { createDebug } from './ui/debug.js';
import { createMap } from './ui/map.js';
import { deathMessage, deathScore } from './ui/death-message.js';
import { nameOfKey } from './ui/options.js';
import { installGuiScale } from './ui/scale.js';

// ---- composição ------------------------------------------------------------

const canvas = document.getElementById('game') as HTMLCanvasElement;
const atlas = buildAtlas();
paintCircuit(atlas.ctx);
paintEffects(atlas.ctx);
setAtlasCanvas(atlas.canvas);

const world = new ClientWorld();
const renderer = new Renderer(canvas, atlas.canvas);
const input = new Input(canvas);
const touch = touchControls(canvas, input, aurora, () => { if (controls.active) ui.chat.open(); }, () => { scale.refresh(); sendSettings(); });
const controls = createPlayControls(input, touch, () => player.release());
const viewDistParam = Number(new URLSearchParams(location.search).get('vd'));
// Quem pede menos movimento ao sistema começa sem os efeitos de câmera; as Opções continuam valendo.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  ? { viewBobbing: false, fovEffects: 0, damageTilt: 0, panoramaSpeed: 0 } : {};
const settings = createSettings(local, {
  defaults: { viewDist: touch.active ? 5 : 8, ...calm },
  session: viewDistParam >= 2 && viewDistParam <= 12 ? { viewDist: viewDistParam } : {},
});
const scale = installGuiScale(settings, () => touch.active);
touch.useSettings(settings);
const audio = new Audio(settings);
const entities = new Map<number, EntityView>();
const pickups = createPickups();
/** Meio do corpo de um jogador à vista, ou null. */
function middleOf(id: number): { x: number; y: number; z: number } | null {
  if (id === player.id) return { x: player.visualX, y: (player.visualY + player.visualEyeY) / 2, z: player.visualZ };
  const other = entities.get(id)?.group.position;
  return other ? { x: other.x, y: other.y + 0.8, z: other.z } : null;
}
const net = new NetClient(serverEvents());
const player = new ClientPlayer(world, net, input);
const ui = new UI({
  controls, settings, input, scale, isTouch: () => touch.active, onSlotAction,
  onSliderSound: () => audio.play('click'),
  windows: {
    isTouch: () => touch.active, binds: input.binds,
    skinSeed: () => skinSeed(destination?.[1] ?? ''),
    sendAction: (seq, action) => net.windowAction(seq, action),
    sendClose: () => net.invClose(),
    sendPick: item => net.pickBlock(item),
    selectSlot,
  },
  onChatSend: text => net.sendChat(text),
  onSwitchMode() {
    if (canSwitchMode()) net.sendChat('/gamemode ' + (player.gamemode === GM.CRIATIVO ? 'sobrevivencia' : 'criativo'));
  },
  onTeleport: where => net.sendChat('/tp ' + where),
  otherPlayers: (): string[] => ui.playerNames.filter((name: string) => name !== destination?.[1]),
  onRespawn: () => net.respawn(),
  onQuit: () => location.reload(),
});
const battleUi = createBattleUi({ root: ui.root, onAction: (action, duelId, turn) => net.battleAction(action, duelId, turn) });
let battleHeld = false;
/** Libera o controle da partida e a interface do duelo em qualquer saída. */
function closeBattle(): void {
  battleUi.clear();
  if (battleHeld) {
    battleHeld = false;
    controls.release('battle');
  }
}
audio.onHear = ui.captions.hear;
const perf = {
  frames: 0, frameMsSum: 0, frameMsMax: 0,
  meshJobs: 0, meshMsSum: 0, meshMsMax: 0, meshStaleDropped: 0,
};
const meshes = createMeshes(world, renderer, perf);
const mounts = createMounts({
  player, entities, renderer, helpRoot: ui.root,
  isTouch: () => touch.active, mountKey: () => nameOfKey(input.binds.mount), sendCommand: command => net.sendChat(command),
});
const overlay = createTargetOverlay(renderer.scene, renderer.atlasTex);
const particles = createParticles({
  scene: renderer.scene, atlas: renderer.atlasTex, getBlock: (x, y, z) => world.getBlock(x, y, z),
  brightness: (x, y, z) => world.brightness(x, y, z, renderer.day),
});
const self = createSelfView({ player, items: ui, world, renderer, particles, settings: settings.values });
const interaction = createInteraction({
  player, items: ui, world, entities, overlay, particles, camera: renderer.camera, net, input, controls, audio,
  mountId: () => mounts.id, announce: ui.hud.announce,
  swing: () => { if (self.swing()) net.swing(); },
});
const debug = createDebug(ui.els.debug, world, player);
const map = createMap(world);

// ---- estado da partida -----------------------------------------------------

/** `menu`: sem servidor. `terreno`: aceito no mundo, esperando o chão. `partida`: jogando. */
let stage: 'menu' | 'terreno' | 'partida' = 'menu';
let panorama: Panorama | null = null;
/** Morte recebida antes de entrar na partida. */
let deadOnArrival: string | null = null;
/** Pontuação antes do último dano: o servidor zera a experiência antes de avisar a morte. */
let score = 0;
let slotKnown = false;
let operator = false;
let serverAllowsSwitch = false;
let serverAllowsTeleport = false;
let timeTicks = 0;
let weather = 0;
let fps = 60;
let lastFrame = 0;
let lastSpace = 0;
let stepDistance = 0;
let lastFeet: { x: number; z: number; ground: boolean; wet: boolean; vy: number } | undefined;

const canSwitchMode = () => operator || serverAllowsSwitch;
const refreshMode = () => ui.screens.setMode({ gamemode: player.gamemode, canSwitch: canSwitchMode(), canTeleport: operator || serverAllowsTeleport });

function selectSlot(index: number): void {
  player.hotbarSlot = index;
  ui.selectSlot(index);
}

function onSlotAction(action: SlotAction): void {
  if (!controls.active) return;
  if (action.type === 'select') selectSlot(action.slot);
  else ui.containers.dropHotbar(action.slot);
}

renderer.cloudMesh.visible = settings.values.clouds;
renderer.smoothLighting.value = Number(settings.values.ao);
renderer.setBrightness(settings.values.brightness);
particles.enabled = settings.values.particles;
settings.subscribe((key, { viewDist, clouds, ao, brightness, particles: showParticles }) => {
  if (key === 'viewDist') {
    renderer.setFogDist(viewDist);
    sendSettings();
  } else if (key === 'clouds') renderer.cloudMesh.visible = clouds;
  else if (key === 'ao') renderer.smoothLighting.value = Number(ao);
  else if (key === 'brightness') renderer.setBrightness(brightness);
  else if (key === 'particles') particles.enabled = showParticles;
});

/** Informa ao servidor a distância de visão e se o jogo está no toque, que muda o Alcance de bloco. */
function sendSettings(): void {
  player.touch = touch.active;
  net.setSettings(settings.values.viewDist, touch.active);
}

// ---- eventos do servidor ---------------------------------------------------

function serverEvents(): NetEvents {
  return {
    onInit(init) {
      player.id = init.playerId;
      setWorldTheme(init.worldTheme);
      serverAllowsSwitch = init.allowSelfModeChange;
      serverAllowsTeleport = init.allowSelfTeleport;
      Object.assign(player.body, { x: init.x, y: init.y, z: init.z });
      player.setMountVisual(false);
      player.yaw = init.yaw; player.pitch = init.pitch;
      player.gamemode = init.gamemode;
      player.body.flying = init.gamemode === GM.CRIATIVO;
      player.body.noClip = init.gamemode === GM.ESPECTADOR;
      player.health = init.health; player.hunger = init.hunger;
      player.saturation = init.saturation; player.xp = init.xp; player.level = init.level;
      timeTicks = init.time;
      self.enter(destination?.[1] ?? '');
      refreshMode();
      slotKnown = false;
      ui.containers.setCreative(init.gamemode === GM.CRIATIVO);
      if (init.health <= 0) deadOnArrival = '';
      stage = 'terreno';
      terrainGate = createTerrainGate();
      loadTerrain(0);
      renderer.setFogDist(settings.values.viewDist);
      sendSettings();
      ui.chat.add(`<yellow>${init.motd}</yellow>`);
    },
    onChunk(cx, cz, blocks, biomes) { world.addChunk(cx, cz, blocks, biomes); },
    onUnload(cx, cz) {
      world.removeChunk(cx, cz);
      meshes.remove(cx, cz);
    },
    onBlockUpdate(updates) {
      for (const [x, y, z, id] of updates) {
        const old = world.getBlock(x, y, z);
        world.setBlock(x, y, z, id);
        overlay.crack(x, y, z, id, -1);
        if (id === B.AIR && old !== B.AIR) {
          // Os demais blocos soltam pedaços com o aviso de quebra do servidor.
          if (isPlant(old)) particles.breakBlock(x, y, z, old);
        } else if ((old === B.SWITCH && id === B.SWITCH_ON) || (old === B.SWITCH_ON && id === B.SWITCH)) {
          audio.play('lever', x + .5, y + .5, z + .5);
        } else if ((old === B.LAMP && id === B.LAMP_ON) || (old === B.LAMP_ON && id === B.LAMP)) {
          audio.play('lamp', x + .5, y + .5, z + .5);
        }
      }
    },
    onEntitySpawn(e) {
      if (e.id === player.id) return;
      const known = entities.get(e.id);
      if (known) {
        if (known.kind === e.kind) { known.restack(e.itemCount); return; }
        // Evolução em campo ou em duelo: troca a malha, a definição e a caixa para todos que já veem.
        renderer.entityGroup.remove(known.group);
        known.dispose();
        const view = new EntityView(e, skinSeed(e.name), renderer.atlasTex);
        entities.set(e.id, view);
        renderer.entityGroup.add(view.group);
        return;
      }
      const view = new EntityView(e, skinSeed(e.name), renderer.atlasTex);
      entities.set(e.id, view);
      renderer.entityGroup.add(view.group);
    },
    onEntityDelta(deltas) {
      for (const d of deltas) {
        if (d.id !== player.id) entities.get(d.id)?.pushSnap(d);
      }
    },
    onHeldItem(id, itemId, offhandId) { entities.get(id)?.hold(itemId, offhandId); },
    onEntityRemove(id, collector) {
      const view = entities.get(id);
      if (!view) return;
      entities.delete(id);
      const gone = () => { renderer.entityGroup.remove(view.group); view.dispose(); };
      if (collector) pickups.add(view.group.position, () => middleOf(collector), gone);
      else gone();
    },
    onPlayerState(s) {
      const modeChanged = player.gamemode !== s.gamemode;
      player.health = s.health; player.hunger = s.hunger; player.saturation = s.saturation;
      if (s.flying !== undefined) player.body.flying = s.flying;
      else if (modeChanged) player.body.flying = s.gamemode === GM.CRIATIVO;
      player.body.noClip = s.gamemode === GM.ESPECTADOR;
      for (let n = Math.ceil(player.oxygen / 2); n > Math.ceil(s.oxygen / 2); n--) audio.play(`bubble_${10 - n}`);
      player.oxygen = s.oxygen; player.gamemode = s.gamemode;
      const wasMounted = mounts.id !== 0;
      if (wasMounted || s.mountId) {
        // A montaria é simulada pelo servidor com uma caixa de colisão diferente.
        player.pending.length = 0;
        Object.assign(player.body, { x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz });
      }
      mounts.confirm(s.mountId);
      if (!wasMounted && !s.mountId) {
        player.reconcile(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.seqAck);
      }
      if (modeChanged) {
        refreshMode();
        ui.containers.setCreative(s.gamemode === GM.CRIATIVO);
      }
    },
    onInventory(inv, armor, offhand, cursor, craftGrid, _craftResult, hotbarSlot) {
      const caught = capturedKind(inv[27 + hotbarSlot]?.id);
      if (guide && caught !== undefined && !guide.has(caught)) { guide.record(caught); audio.play('discovery'); }
      // Depois da entrada, o slot ativo é escolha do cliente; o servidor só o muda por onHeldSlot.
      if (!slotKnown) { slotKnown = true; selectSlot(hotbarSlot); }
      ui.containers.confirmItems({ inv, armor, offhand, cursor, craftGrid });
    },
    onHeldSlot: selectSlot,
    onContainerOpen(kind, _x, _y, _z, slots) {
      ui.containers.openContainer(kind, slots);
    },
    onContainerUpdate(slots) { ui.containers.confirmSlots(slots); },
    onContainerClose() { ui.containers.closedByServer(); },
    onWindowAck(seq) { ui.containers.confirmAction(seq); },
    onChat(text, from, notice) {
      if (notice) { ui.hud.announce(text); return; }
      if (from) ui.chat.say(from.name, from.text);
      else ui.chat.add(text);
      audio.play('pop');
    },
    onWorldState(time, nextWeather, _x, _y, _z, sleeping) {
      timeTicks = time;
      weather = nextWeather;
      if (sleeping) ui.hud.announce('Dormindo…');
    },
    onSound(name, x, y, z, vol) { audio.play(name, x, y, z, vol); },
    onParticles(kind, x, y, z, count, arg) { particles.emit(kind, x, y, z, count, arg); },
    onDigProgress(x, y, z, stage) { interaction.confirmDig(x, y, z, stage); },
    onDigAbort(x, y, z) { interaction.abortDig(x, y, z); },
    onDamage(_amount, _cause, direction) {
      score = deathScore(player.level, player.xp);
      self.tilt(direction);
    },
    onDeath(cause) {
      if (stage === 'terreno') deadOnArrival = cause;
      else die(cause);
      audio.play('death');
    },
    onRespawn(x, y, z) {
      lastFeet = undefined;
      player.pending.length = 0;
      player.body.onGround = player.body.inWater = player.body.onLadder = false;
      Object.assign(player.body, { x, y, z, vx: 0, vy: 0, vz: 0 });
      mounts.confirm(0);
      player.resetCameraSmoothing();
      player.resetMountVisual();
      closeBattle();
      deadOnArrival = null;
      if (player.dead) {
        player.dead = false;
        player.health = 20;
        audio.play('respawn');
        controls.release('morte');
      }
    },
    onPlayerList(list) {
      const me = list.find(p => p.id === player.id);
      if (me) { net.ping = me.ping; operator = me.op; refreshMode(); }
      ui.playerNames = list.map(p => p.name);
      ui.hud.setPlayers(list.map(p => ({ name: p.name, operator: p.op, mode: MODE_NAMES[p.gamemode], ping: p.ping })));
    },
    onKick(reason) { disconnect(reason, false); },
    onEffect(effect, entityId) {
      const own = entityId === player.id;
      const view = entities.get(entityId);
      if (!view && !own) return;
      const { x, y, z, width, height } = view ? view.volume : player.body;
      const target = { x, y, z, width, height };
      if (effect === 0 || effect === 1) view ? view.hurt() : self.flash();
      else if (effect === 2) particles.emit('heart', x, y + 1, z, 5, 0);
      else if (effect === HIT_EFFECT.crit) particles.critical(target);
      else if (effect === HIT_EFFECT.sweep) particles.sweep(target, renderer.camera.position);
    },
    onFurnace(burn, cook, burnTotal) { ui.containers.setFurnace({ burn, cook, burnTotal }); },
    onXp(xp, level) {
      if (xp > player.xp || level > player.level) audio.play('xp');
      if (level > player.level) audio.play('levelup');
      player.xp = xp; player.level = level;
    },
    onBattleState(state: BattleStateInfo) {
      if (!battleHeld) {
        battleHeld = true;
        controls.hold('battle');
        battleUi.open(state);
      } else battleUi.update(state);
    },
    onBattleEnd(end) {
      battleUi.close(end);
      if (battleHeld) {
        battleHeld = false;
        controls.release('battle');
      }
      if (end.result === BATTLE_RESULT.WIN && guide) {
        // O guia do Tema Aurora registra a nova forma, mesmo que ela não estivesse vista antes.
        const fresh = !guide.has(end.allyKind);
        guide.record(end.allyKind);
        if (fresh) audio.play('discovery');
      }
      audio.play(end.result === BATTLE_RESULT.WIN ? 'levelup' : end.result === BATTLE_RESULT.LOSS ? 'hurt' : 'click');
    },
    onConnectFail(message) { disconnect(message, true); },
  };
}

/** Fecha o que estiver por cima da partida. `controls` só retoma se ninguém mais o segurar. */
function closeOverlays(): void {
  ui.chat.close();
  ui.containers.close();
  ui.screens.close();
}

function die(cause: string): void {
  player.dead = true;
  controls.hold('morte');
  closeBattle();
  mounts.confirm(0);
  closeOverlays();
  ui.screens.showDeath(deathMessage(destination?.[1] ?? '', cause), score);
}

/** Raio, em chunks, do terreno exigido para entrar. O servidor manda logo os 12 chunks mais próximos. */
const ENTRY_RADIUS = 1;
let terrainGate = createTerrainGate();

/** Prepara o mundo sem desenhá-lo e entra quando houver chão em volta do jogador. */
function loadTerrain(elapsed: number): void {
  const cx = Math.floor(player.body.x / 16), cz = Math.floor(player.body.z / 16);
  const chunkStage = (dx: number, dz: number) =>
    renderer.meshes.has(chunkKey(cx + dx, cz + dz)) ? 2 : world.get(cx + dx, cz + dz) ? 1 : 0;
  const deadline = performance.now() + 12;
  while (meshes.update() && performance.now() < deadline);

  let steps = 0;
  for (let dx = -ENTRY_RADIUS; dx <= ENTRY_RADIUS; dx++) {
    for (let dz = -ENTRY_RADIUS; dz <= ENTRY_RADIUS; dz++) steps += chunkStage(dx, dz);
  }
  const done = steps / (2 * (2 * ENTRY_RADIUS + 1) ** 2);
  const next = terrainGate({ done, ground: chunkStage(0, 0) === 2, activity: world.chunks.size + renderer.meshes.size }, elapsed);
  if (next === 'fail') {
    net.cancel();
    disconnect('O servidor aceitou a entrada, mas não enviou o terreno.', true);
    return;
  }
  if (next === 'wait') {
    ui.screens.showLoading({ done, radius: settings.values.viewDist, stage: chunkStage }, () => location.reload());
    return;
  }
  stage = 'partida';
  document.body.classList.add('scene', 'in-game');
  ui.screens.close();
  if (deadOnArrival !== null) die(deadOnArrival);
  deadOnArrival = null;
  controls.release('fora');
}

const retryKey = 'marcocraft.retry';
let destination: [address: string, name: string] | undefined;

function disconnect(message: string, retry: boolean): void {
  const joined = stage !== 'menu';
  stage = 'menu';
  document.body.classList.remove('in-game');
  controls.hold('fora');
  closeBattle();
  mounts.confirm(0);
  mounts.update(0, 0, false);
  closeOverlays();
  map.close();
  audio.surroundings();
  ui.screens.showError(joined ? 'Conexão perdida' : 'Falha ao entrar', message, retry ? () => {
    // Recomece com mundo, malhas e entrada limpos. A tentativa só vale uma vez.
    session.setItem(retryKey, JSON.stringify(destination));
    location.reload();
  } : undefined);
}

// ---- laço principal --------------------------------------------------------

function screenshot(): void {
  renderer.render(self.hand);
  const link = document.createElement('a');
  link.download = `marcocraft-${Date.now()}.png`;
  link.href = canvas.toDataURL();
  link.click();
}

function handleKeys(): void {
  if (input.hit('camMode')) player.camMode = (player.camMode + 1) % 3;
  if (input.hit('debug')) debug.toggle();
  if (input.hit('hideHud')) ui.hud.toggle();
  if (input.hit('screenshot')) screenshot();
  if (input.hit('map')) map.toggle(player.body.x, player.body.z);

  if (input.codeHit('Escape') && !controls.back()) ui.screens.showPause();
  if (input.hit('inventory')) {
    if (ui.containers.isOpen) ui.containers.close();
    else if (controls.active) ui.containers.openInventory();
  }
  if (!controls.active) { lastSpace = 0; return; }

  // Com a tecla padrão, valem também o «/» do teclado ABNT2 (IntlRo) e o do teclado numérico.
  const slash = input.hit('command') ||
    (input.binds.command === 'Slash' && (input.codeHit('IntlRo') || input.codeHit('NumpadDivide')));
  if (input.hit('chat') || slash) ui.chat.open(slash ? '/' : '');
  if (input.hit('swapHands')) net.swapHands();
  // Segurar repete no ritmo do teclado; quem marca a repetição é `input`.
  if (input.hit('drop')) net.dropItem(input.keys.has('ControlLeft') || input.keys.has('ControlRight') ? 64 : 1);
  if (input.hit('mount') && !map.isOpen) mounts.toggle();
  if (input.codeHit('ToggleFlight') && !mounts.id) net.flightToggle();

  // Dois toques em Pular alternam o voo.
  if (mounts.id) lastSpace = 0;
  else if (input.hit('jump') && player.gamemode !== GM.SOBREVIVENCIA) {
    const now = performance.now();
    if (now - lastSpace < 280) net.flightToggle();
    lastSpace = now;
  }

  if (input.wheelDelta !== 0) selectSlot(((player.hotbarSlot + input.wheelDelta) % 9 + 9) % 9);
  HOTBAR_BINDS.forEach((action, i) => { if (input.hit(action)) selectSlot(i); });
}

function footsteps(submerged: boolean): void {
  const { x, y, z, vy, onGround, inWater } = player.body;
  const previous = lastFeet;
  lastFeet = { x, z, ground: onGround, wet: submerged, vy };
  if (!previous || mounts.id || player.dead || player.body.flying) { stepDistance = 0; return; }
  if (submerged && !previous.wet) audio.play('splash');
  const distance = Math.hypot(x - previous.x, z - previous.z);
  if (distance > 3) { stepDistance = 0; return; }
  const under = blockDef(world.getBlock(Math.floor(x), Math.floor(y - .1), Math.floor(z)));
  if (onGround && !previous.ground && previous.vy < -2 && !inWater) audio.play('fall_' + under.soundType);
  if ((!onGround && !inWater) || input.down('sneak')) { stepDistance = 0; return; }
  stepDistance += distance;
  if (stepDistance >= 1.65) {
    stepDistance %= 1.65;
    audio.play(inWater ? 'swim' : 'step_' + under.soundType);
  }
}

function frame(t: number): void {
  requestAnimationFrame(frame);
  const frameT0 = performance.now();
  const elapsed = t - lastFrame;
  const dt = Math.min(0.1, elapsed / 1000);
  lastFrame = t;
  if (stage !== 'partida') {
    if (input.codeHit('Escape')) controls.back();
    input.endFrame();
    if (stage === 'terreno') loadTerrain(elapsed);
    else panorama?.update(elapsed);
    return;
  }
  fps = 1000 / (0.9 * (1000 / fps) + 0.1 * Math.max(1, elapsed));
  if (!document.hidden) renderer.adjustResolution(elapsed);

  if (controls.active) {
    const { sens, invertY } = settings.values;
    player.yaw += input.mouseDX * 0.0022 * sens;
    player.pitch += input.mouseDY * 0.0022 * sens * (invertY ? -1 : 1);
    player.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, player.pitch));
  }
  handleKeys();

  const inHand = ui.inv[27 + player.hotbarSlot];
  const held = inHand?.id ?? 0;
  if (slotKnown) player.hold(held, elapsed / 1000);

  // física + envio de input
  if (mounts.id && !player.dead) {
    player.steer(dt);
  } else {
    player.tick(dt);
    player.advanceCamera(elapsed / 1000);
  }
  // O ponto visual do conjunto é avançado uma única vez, antes da mira/interação e da câmera.
  mounts.advance(dt);
  interaction.update(dt);
  meshes.update();

  for (const view of entities.values()) view.update(dt, world, renderer.day, particles);
  pickups.update(dt);
  const showPlayers = input.down('playerList');
  // A câmera é calculada uma única vez no rig; depois a Montaria recebe a pose e a visibilidade local.
  self.update(dt, { mounted: !!mounts.id, hudHidden: ui.hud.hidden });
  mounts.update(t, dt, controls.active && !ui.hud.hidden && !map.isOpen && !showPlayers, false);
  touch.update({
    mounted: !!mounts.id, flying: player.body.flying, swimming: player.body.inWater, mountNear: mounts.near,
    held, target: interaction.sighted, dig: player.digProgress,
    ranged: !!inHand && !!itemDef(inHand.id)?.ranged,
  });

  const submerged = player.submerged();
  ui.hud.update({
    charge: player.charge(held),
    light: world.brightness(player.body.x, player.eyeY, player.body.z, renderer.day),
    yaw: player.yaw, gamemode: player.gamemode, health: player.health, hunger: player.hunger,
    saturation: player.saturation, xp: player.xp, level: player.level, oxygen: player.oxygen, submerged,
    firstPerson: player.camMode === 0, targeting: interaction.sighted !== null, showPlayers,
  });

  // O servidor só manda chuva ou seco; em biomas frios a chuva vira neve.
  const biome = world.biomeAt(Math.floor(player.body.x), Math.floor(player.body.z));
  const snowing = weather === 1 && (biome === BIOME.TUNDRA || (biome === BIOME.MONTANHA && player.body.y > 110));
  const visibleWeather = snowing ? 2 : weather;
  debug.update({
    fps, time: timeTicks, weather: (['limpo', 'chuva', 'neve'] as const)[visibleWeather],
    entities: entities.size, ping: net.ping,
  });

  renderer.updateSky(timeTicks, renderer.camera.position, visibleWeather);
  timeTicks += dt * 20; // avanço local entre os envios do servidor
  particles.update(dt, renderer.camera, visibleWeather);
  overlay.update(renderer.camera.position);
  const camera = renderer.camera;
  audio.setListener(camera.position.x, camera.position.y, camera.position.z, camera.rotation.y, camera.rotation.x);
  ui.captions.update({ x: camera.position.x, y: camera.position.y, z: camera.position.z, yaw: camera.rotation.y, pitch: camera.rotation.x });
  audio.surroundings(world, entities.values(), renderer.day < .4, visibleWeather === 1 && !submerged);
  footsteps(submerged === 'water');

  renderer.render(self.hand);
  input.endFrame();
  const frameMs = performance.now() - frameT0;
  perf.frames++;
  perf.frameMsSum += frameMs;
  perf.frameMsMax = Math.max(perf.frameMsMax, frameMs);
}

// ---- entrada ---------------------------------------------------------------

function joinGame(url: URL, name: string): void {
  destination = [url.href, name];
  // Um quadro do panorama fica atrás das telas de conexão.
  if (document.body.classList.contains('scene')) {
    renderer.render();
    ui.screens.setStill(canvas);
  }
  panorama?.dispose();
  panorama = null;
  ui.screens.showConnecting(() => { net.cancel(); showStart(); });
  net.connect(url, name);
}

function showStart(): void {
  panorama ??= createPanorama({
    world, renderer, meshes, settings, onReady: () => document.body.classList.add('scene'),
  });
  ui.screens.showMainMenu(joinGame);
}

/** Endereço e nome guardados por «Reconectar», inclusive no formato antigo com a porta separada. */
function takeRetry(): [URL, string] | null {
  const retry = session.getItem(retryKey);
  if (!retry) return null;
  session.removeItem(retryKey);
  try {
    const [address, nameOrPort, legacyName] = JSON.parse(retry);
    if (typeof address !== 'string') return null;
    if (typeof nameOrPort === 'string') return [resolveServerUrl(address, location), nameOrPort];
    if (Number.isInteger(nameOrPort) && typeof legacyName === 'string') {
      return [resolveServerUrl(`${address}:${nameOrPort}`, location), legacyName];
    }
  } catch { /* Uma tentativa inválida não impede a entrada pelo menu. */ }
  return null;
}

window.addEventListener('resize', () => renderer.resize());
// Com o ponteiro capturado, o navegador consome o Esc: a página só vê a captura terminar.
input.onUnlock = () => { if (!touch.active && controls.active) ui.screens.showPause(); };

// Sonda dos testes e das medições; não afeta a partida.
Object.assign(window, { __marcocraft: {
  world, renderer, entities, particles, settings: settings.values, perf, input, net, player, ui, battle: battleUi,
  get meshIdle() { return meshes.idle; },
  get mountId() { return mounts.id; },
  get playing() { return stage === 'partida'; }, get fps() { return fps; },
  get timeTicks() { return timeTicks; }, get weather() { return weather; },
} });

const retry = takeRetry();
if (retry) joinGame(...retry);
else showStart();
requestAnimationFrame(frame);
