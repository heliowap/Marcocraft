// Cliente principal: composição dos módulos, eventos do servidor e laço de quadros.

// touch.ts carrega touch.css, que precisa vir antes do CSS da interface.
import { touchControls } from './touch.js';
import { aurora, guide } from './aurora.js';
import { B, BIOME, blockDef, capturedKind } from '@blocaria/shared';
import { paintGear } from './gear-art.js';
import { paintCircuit } from './circuit-art.js';
import { buildAtlas, setAtlasCanvas } from './atlas.js';
import { ClientWorld } from './world.js';
import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { NetClient, resolveServerUrl, type NetEvents } from './net.js';
import { ClientPlayer, GM, MODE_NAMES } from './player.js';
import { Audio } from './audio.js';
import { EntityView } from './entities.js';
import { createSettings } from './settings.js';
import { createPlayControls } from './play-controls.js';
import type { SlotAction } from './slot-actions.js';
import { createMeshes } from './meshes.js';
import { createMounts } from './mounts.js';
import { createInteraction } from './interaction.js';
import { UI } from './ui/index.js';
import { createDebug } from './ui/debug.js';
import { createMap } from './ui/map.js';
import { installGuiScale } from './ui/scale.js';

// ---- composição ------------------------------------------------------------

const canvas = document.getElementById('game') as HTMLCanvasElement;
const atlas = buildAtlas();
paintGear(atlas.ctx);
paintCircuit(atlas.ctx);
setAtlasCanvas(atlas.canvas);

const world = new ClientWorld();
const renderer = new Renderer(canvas, atlas.canvas);
const input = new Input(canvas);
const touch = touchControls(canvas, input, aurora, () => { if (controls.active) ui.chat.open(); }, () => scale.refresh());
const controls = createPlayControls(input, touch);
const viewDistParam = Number(new URLSearchParams(location.search).get('vd'));
const settings = createSettings(localStorage, {
  defaults: { viewDist: touch.active ? 5 : 8 },
  session: viewDistParam >= 2 && viewDistParam <= 12 ? { viewDist: viewDistParam } : {},
});
const scale = installGuiScale(settings, () => touch.active);
const audio = new Audio(settings);
const entities = new Map<number, EntityView>();
const net = new NetClient(serverEvents());
const player = new ClientPlayer(world, net, input);
const ui = new UI({
  controls, settings, onSlotAction,
  windows: {
    isTouch: () => touch.active,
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
  onRespawn: () => net.respawn(),
  onQuit: () => location.reload(),
});
const perf = {
  frames: 0, frameMsSum: 0, frameMsMax: 0,
  meshJobs: 0, meshMsSum: 0, meshMsMax: 0, meshStaleDropped: 0,
};
const meshes = createMeshes(world, renderer, perf);
const mounts = createMounts({
  player, entities, renderer, helpRoot: ui.root,
  isTouch: () => touch.active, sendCommand: command => net.sendChat(command),
});
const interaction = createInteraction({
  player, items: ui, world, entities, renderer, net, input, controls, audio,
  mountId: () => mounts.id, announce: ui.hud.announce,
});
const debug = createDebug(ui.els.debug, world, player);
const map = createMap(world);

// ---- estado da partida -----------------------------------------------------

let playing = false;
let slotKnown = false;
let nextDrop = 0;
let operator = false;
let serverAllowsSwitch = false;
let timeTicks = 0;
let weather = 0;
let fps = 60;
let lastFrame = 0;
let lastSpace = 0;
let stepDistance = 0;
let lastFeet: { x: number; z: number; ground: boolean; wet: boolean; vy: number } | undefined;

const canSwitchMode = () => operator || serverAllowsSwitch;
const refreshMode = () => ui.screens.setMode({ gamemode: player.gamemode, canSwitch: canSwitchMode() });

function selectSlot(index: number): void {
  player.hotbarSlot = index;
  ui.selectSlot(index);
}

function onSlotAction(action: SlotAction): void {
  if (!controls.active) return;
  if (action.type === 'select') selectSlot(action.slot);
  else ui.containers.dropHotbar(action.slot);
}

/** A aparência clássica vem do nome, igual para todos os que o veem. */
function skinSeed(name: string): number {
  return name ? [...name].reduce((sum, c) => sum + c.charCodeAt(0) * 31, 7) : 0;
}

renderer.cloudMesh.visible = settings.values.clouds;
settings.subscribe((key, { viewDist, clouds }) => {
  if (key === 'viewDist') {
    renderer.setFogDist(viewDist);
    net.setSettings(viewDist);
  } else if (key === 'clouds') renderer.cloudMesh.visible = clouds;
});

// ---- eventos do servidor ---------------------------------------------------

function serverEvents(): NetEvents {
  return {
    onInit(init) {
      player.id = init.playerId;
      serverAllowsSwitch = init.allowSelfModeChange;
      Object.assign(player.body, { x: init.x, y: init.y, z: init.z });
      player.resetCameraSmoothing();
      player.yaw = init.yaw; player.pitch = init.pitch;
      player.gamemode = init.gamemode;
      player.body.flying = init.gamemode === GM.CRIATIVO;
      player.body.noClip = init.gamemode === GM.ESPECTADOR;
      player.health = init.health; player.hunger = init.hunger;
      player.saturation = init.saturation; player.xp = init.xp; player.level = init.level;
      timeTicks = init.time;
      refreshMode();
      slotKnown = false;
      ui.containers.setCreative(init.gamemode === GM.CRIATIVO);
      playing = true;
      ui.screens.close();
      if (init.health <= 0) die('Você renasceu derrotado');
      controls.release('fora');
      renderer.setFogDist(settings.values.viewDist);
      net.setSettings(settings.values.viewDist);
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
        if (id === B.AIR && old !== B.AIR) {
          renderer.spawnParticles(x + 0.5, y + 0.5, z + 0.5, 'block', 12, blockDef(old).tiles[0]);
        } else if ((old === B.SWITCH && id === B.SWITCH_ON) || (old === B.SWITCH_ON && id === B.SWITCH)) {
          audio.play('lever', x + .5, y + .5, z + .5);
        } else if ((old === B.LAMP && id === B.LAMP_ON) || (old === B.LAMP_ON && id === B.LAMP)) {
          audio.play('lamp', x + .5, y + .5, z + .5);
        }
      }
    },
    onEntitySpawn(e) {
      if (e.id === player.id || entities.has(e.id)) return;
      const view = new EntityView(e, skinSeed(e.name));
      entities.set(e.id, view);
      renderer.entityGroup.add(view.group);
    },
    onEntityDelta(deltas) {
      for (const d of deltas) {
        const view = d.id === player.id ? undefined : entities.get(d.id);
        if (!view) continue;
        view.pushSnap(d.x, d.y, d.z, d.yaw);
        view.lastHeadYaw = d.headYaw;
        view.lastPitch = d.pitch;
      }
    },
    onEntityRemove(id) {
      const view = entities.get(id);
      if (!view) return;
      renderer.entityGroup.remove(view.group);
      view.dispose();
      entities.delete(id);
    },
    onPlayerState(s) {
      const modeChanged = player.gamemode !== s.gamemode;
      const hurt = s.health < player.health;
      player.health = s.health; player.hunger = s.hunger; player.saturation = s.saturation;
      if (s.flying !== undefined) player.body.flying = s.flying;
      else if (modeChanged) player.body.flying = s.gamemode === GM.CRIATIVO;
      player.body.noClip = s.gamemode === GM.ESPECTADOR;
      for (let n = Math.ceil(player.oxygen / 2); n > Math.ceil(s.oxygen / 2); n--) audio.play(`bubble_${10 - n}`);
      player.oxygen = s.oxygen; player.gamemode = s.gamemode;
      const wasMounted = mounts.id !== 0;
      mounts.confirm(s.mountId);
      if (wasMounted || mounts.id) {
        // A montaria é simulada pelo servidor com uma caixa de colisão diferente.
        player.pending.length = 0;
        Object.assign(player.body, { x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz });
      } else {
        player.reconcile(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.seqAck);
      }
      if (modeChanged) {
        refreshMode();
        ui.containers.setCreative(s.gamemode === GM.CRIATIVO);
      }
      if (hurt) ui.hud.flashDamage();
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
    onChat(text) { ui.chat.add(text); audio.play('pop'); },
    onWorldState(time, nextWeather, _x, _y, _z, sleeping) {
      timeTicks = time;
      weather = nextWeather;
      if (sleeping) ui.chat.add('<gray>Dormindo…</gray>');
    },
    onSound(name, x, y, z, vol) { audio.play(name, x, y, z, vol); },
    onParticles(kind, x, y, z, count, arg) {
      if (settings.values.particles) renderer.spawnParticles(x, y, z, kind, count, arg);
    },
    onDigProgress(x, y, z, stage) { interaction.confirmDig(x, y, z, stage); },
    onDamage(amount, cause) {
      ui.hud.flashDamage();
      ui.chat.add(`<red>−${Number(amount.toFixed(1))} PV · ${cause}</red>`);
    },
    onDeath(cause) {
      die(cause);
      audio.play('death');
    },
    onRespawn(x, y, z) {
      lastFeet = undefined;
      player.pending.length = 0;
      player.body.onGround = player.body.inWater = player.body.onLadder = false;
      Object.assign(player.body, { x, y, z, vx: 0, vy: 0, vz: 0 });
      player.resetCameraSmoothing();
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
      ui.hud.setPlayers(list.map(p => ({ name: p.name, operator: p.op, mode: MODE_NAMES[p.gamemode], ping: p.ping })));
    },
    onKick(reason) { disconnect(reason, false); },
    onEffect(effect, entityId) {
      const view = entities.get(entityId);
      if (!view) return;
      if (effect === 0 || effect === 1) view.hurtFlash = 1;
      if (effect === 2) renderer.spawnParticles(view.group.position.x, view.group.position.y + 1, view.group.position.z, 'heart', 5);
    },
    onFurnace(burn, cook, burnTotal) { ui.containers.setFurnace({ burn, cook, burnTotal }); },
    onXp(xp, level) {
      if (xp > player.xp || level > player.level) audio.play('xp');
      if (level > player.level) audio.play('levelup');
      player.xp = xp; player.level = level;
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
  mounts.confirm(0);
  closeOverlays();
  ui.screens.showDeath(cause);
}

const retryKey = 'blocaria.retry';
let destination: [address: string, name: string] | undefined;

function disconnect(message: string, retry: boolean): void {
  const joined = playing;
  playing = false;
  controls.hold('fora');
  mounts.confirm(0);
  mounts.update(0, 0, false);
  closeOverlays();
  map.close();
  audio.surroundings();
  ui.screens.showError(joined ? 'Conexão perdida' : 'Falha ao entrar', message, retry ? () => {
    // Recomece com mundo, malhas e entrada limpos. A tentativa só vale uma vez.
    sessionStorage.setItem(retryKey, JSON.stringify(destination));
    location.reload();
  } : undefined);
}

// ---- laço principal --------------------------------------------------------

function screenshot(): void {
  renderer.render();
  const link = document.createElement('a');
  link.download = `marcocraft-${Date.now()}.png`;
  link.href = canvas.toDataURL();
  link.click();
}

function handleKeys(): void {
  if (input.codeHit('F5')) player.camMode = (player.camMode + 1) % 3;
  if (input.codeHit('F3')) debug.toggle();
  if (input.codeHit('F1')) ui.hud.toggle();
  if (input.codeHit('F2')) screenshot();
  if (input.codeHit('KeyM')) map.toggle(player.body.x, player.body.z);

  if (input.codeHit('Escape') && !controls.back()) ui.screens.showPause();
  if (input.codeHit('KeyE')) {
    if (ui.containers.isOpen) ui.containers.close();
    else if (controls.active) ui.containers.openInventory();
  }
  if (!controls.active) { lastSpace = 0; return; }

  if (input.codeHit('KeyT') || input.codeHit('Slash')) ui.chat.open(input.codeHit('Slash') ? '/' : '');
  if (input.codeHit('KeyF')) net.swapHands();
  // Segurar Q solta um a um, um por tick depois da pausa inicial (ritmo sem fonte).
  const now = performance.now();
  if (input.codeHit('KeyQ') || (input.keys.has('KeyQ') && now >= nextDrop)) {
    net.dropItem(input.keys.has('ControlLeft') ? 64 : 1);
    nextDrop = now + (input.codeHit('KeyQ') ? 500 : 50);
  }
  if (input.codeHit('KeyR') && !map.isOpen) mounts.toggle();

  // Dois toques em Espaço alternam o voo.
  if (mounts.id) lastSpace = 0;
  else if (input.codeHit('Space') && player.gamemode !== GM.SOBREVIVENCIA) {
    if (now - lastSpace < 280) net.flightToggle();
    lastSpace = now;
  }

  if (input.wheelDelta !== 0) selectSlot(((player.hotbarSlot + input.wheelDelta) % 9 + 9) % 9);
  for (let i = 0; i < 9; i++) if (input.codeHit('Digit' + (i + 1))) selectSlot(i);
}

function moveCamera(): [x: number, y: number, z: number] {
  const [x, y, z, yaw, pitch] = player.cameraPos();
  if (!mounts.id) renderer.camera.position.set(x, y, z);
  renderer.camera.rotation.y = yaw + (player.camMode === 2 ? Math.PI : 0);
  renderer.camera.rotation.x = pitch;
  const fov = settings.values.fov + player.fovKick;
  if (renderer.camera.fov !== fov) {
    renderer.camera.fov = fov;
    renderer.camera.updateProjectionMatrix();
  }
  return [x, y, z];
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
    if (!inWater && settings.values.particles && Math.random() < 0.5) renderer.spawnParticles(x, y + 0.1, z, 'block', 1, under.tiles[0]);
  }
}

function frame(t: number): void {
  requestAnimationFrame(frame);
  const frameT0 = performance.now();
  const elapsed = t - lastFrame;
  const dt = Math.min(0.1, elapsed / 1000);
  lastFrame = t;
  if (!playing) return;
  fps = 1000 / (0.9 * (1000 / fps) + 0.1 * Math.max(1, elapsed));
  if (!document.hidden) renderer.adjustResolution(elapsed);

  if (controls.active) {
    const { sens, invertY } = settings.values;
    player.yaw += input.mouseDX * 0.0022 * sens;
    player.pitch += input.mouseDY * 0.0022 * sens * (invertY ? -1 : 1);
    player.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, player.pitch));
  }
  handleKeys();

  // física + envio de input
  if (mounts.id && !player.dead) {
    net.sendInput(++player.seq, player.keysDown(), player.yaw, player.pitch, player.hotbarSlot);
  } else {
    player.tick(dt);
    player.advanceCamera(elapsed / 1000);
  }
  interaction.update(dt);
  meshes.update();

  for (const view of entities.values()) view.update(world, renderer.day);
  const showPlayers = input.enabled && input.keys.has('Tab');
  const [cameraX, cameraY, cameraZ] = moveCamera();
  mounts.update(t, dt, controls.active && !ui.hud.hidden && !map.isOpen && !showPlayers);
  touch.update(!!mounts.id, player.body.flying);

  const submerged = player.submerged();
  ui.hud.update({
    yaw: player.yaw, health: player.health, hunger: player.hunger, xp: player.xp, level: player.level,
    oxygen: player.oxygen, submerged, firstPerson: player.camMode === 0, showPlayers,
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
  renderer.updateParticles(dt, cameraX, cameraZ, visibleWeather);
  const camera = renderer.camera;
  audio.setListener(camera.position.x, camera.position.y, camera.position.z, camera.rotation.y, camera.rotation.x);
  audio.surroundings(world, entities.values(), renderer.day < .4, visibleWeather === 1 && !submerged);
  footsteps(submerged === 'water');

  renderer.render();
  input.endFrame();
  const frameMs = performance.now() - frameT0;
  perf.frames++;
  perf.frameMsSum += frameMs;
  perf.frameMsMax = Math.max(perf.frameMsMax, frameMs);
}

// ---- entrada ---------------------------------------------------------------

function joinGame(url: URL, name: string): void {
  destination = [url.href, name];
  ui.screens.showConnecting();
  net.connect(url, name);
}

/** Endereço e nome guardados por «Reconectar», inclusive no formato antigo com a porta separada. */
function takeRetry(): [URL, string] | null {
  const retry = sessionStorage.getItem(retryKey);
  if (!retry) return null;
  sessionStorage.removeItem(retryKey);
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
Object.assign(window, { __blocaria: {
  world, renderer, entities, settings: settings.values, perf, input, net, player, ui,
  get meshIdle() { return meshes.idle; },
  get mountId() { return mounts.id; },
  get playing() { return playing; }, get fps() { return fps; },
  get timeTicks() { return timeTicks; }, get weather() { return weather; },
} });

const retry = takeRetry();
if (retry) joinGame(...retry);
else ui.screens.showMainMenu(joinGame);
requestAnimationFrame(frame);
