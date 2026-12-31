// O que o jogador faz com o que está na mira: minerar, atacar, usar, colocar e registrar.

import * as THREE from 'three';
import {
  B, EAT_TICKS, ITEM, MAX_HUNGER, MOB, TICK_MS, TICK_RATE, USE_REPEAT_TICKS, blockDef, capturedKind, isCollidable, isEmpty, itemDef, mining, rayAABB, raycast, type RayHit,
} from '@marcocraft/shared';
import type { Audio } from './audio.js';
import { guide } from './aurora.js';
import type { EntityView } from './entities.js';
import type { Input } from './input.js';
import type { NetClient } from './net.js';
import type { Particles } from './particles.js';
import type { PlayControls } from './play-controls.js';
import { GM, type ClientPlayer, type Ray } from './player.js';
import type { TargetOverlay } from './target-overlay.js';
import type { PlayerItems } from './ui/items.js';
import type { ClientWorld } from './world.js';

/** Silêncio do servidor, além da ida e volta, até repetir um pedido de quebra. Ele informa o andamento a cada tick. */
const DIG_RETRY_MS = 700;
/** Pausa depois de o servidor desistir, para não trocar pedidos e recusas sem parar. Sem fonte. */
const DIG_ABORT_TICKS = 5;

export interface Interaction {
  /** Uma vez por quadro, depois do movimento e antes de `input.endFrame()`. */
  update(dt: number): void;
  /** Rachadura confirmada pelo servidor, de 0 a 9, de qualquer jogador. */
  confirmDig(x: number, y: number, z: number, stage: number): void;
  /** O servidor desistiu deste bloco: com o botão ainda apertado, a mineração recomeça do zero. */
  abortDig(x: number, y: number, z: number): void;
  /** Espécie da criatura ou jogador na mira central, ao Alcance, ou null. */
  readonly sighted: number | null;
}

/** Face no protocolo: -y=0, +y=1, -z=2, +z=3, -x=4, +x=5. */
function faceOf({ nx, ny, nz }: RayHit): number {
  if (ny) return ny < 0 ? 0 : 1;
  if (nz) return nz < 0 ? 2 : 3;
  return nx < 0 ? 4 : 5;
}
/** Uso sem bloco na mira. */
const NO_FACE = 255;

export function createInteraction({ player, items, world, entities, overlay, particles, camera, net, input, controls, audio, mountId, announce, swing }: {
  player: ClientPlayer;
  items: Readonly<PlayerItems>;
  world: ClientWorld;
  entities: ReadonlyMap<number, EntityView>;
  overlay: TargetOverlay;
  particles: Particles;
  /** Só a projeção é lida, para o raio do ponto tocado. */
  camera: THREE.PerspectiveCamera;
  net: NetClient;
  input: Input;
  controls: PlayControls;
  audio: Audio;
  /** Entidade montada, que a mira atravessa. */
  mountId: () => number;
  /** Texto passageiro do HUD. */
  announce: (text: string) => void;
  /** Dá um golpe com o braço. */
  swing: () => void;
}): Interaction {
  let sighted: number | null = null;
  let nextHit = 0;
  let dig: { x: number; y: number; z: number; id: number; heardAt: number } | null = null;
  /** Antes disso não começa outra mineração: a abandonada pelo servidor espera, e varrer a mira troca de bloco uma vez por tick. */
  let nextDig = 0;
  /** Próxima quebra no Criativo com o botão segurado. */
  let nextBreak = 0;
  /** Ação do botão de usar que se repete enquanto ele fica apertado com o mesmo item. */
  let repeat: { itemId: number; at: number } | null = null;
  /** Refeição pedida ao servidor. */
  let meal: { itemId: number; slot: number } | null = null;
  let ticks = 0;
  /** O que o dedo segurado faz, decidido quando começa. */
  let holding: 'mine' | 'use' | 'entity' | null = null;

  const held = () => {
    const stack = items.inv[27 + player.hotbarSlot];
    return stack && !isEmpty(stack) ? stack : null;
  };

  /** `tell`: avisa o servidor; dispensável quando foi ele que desistiu. */
  function stopDig(tell = true): void {
    if (!dig) return;
    overlay.crack(dig.x, dig.y, dig.z, dig.id, -1);
    dig = null;
    nextHit = 0;
    player.digProgress = 0;
    if (tell) net.digStop();
  }
  /** `finished`: o tempo acabou e o servidor consome sozinho. */
  function stopMeal(finished = false): void {
    if (!meal) return;
    meal = null;
    player.using = false;
    player.useTicks = 0;
    if (!finished) net.useStop();
  }
  // Sem foco não há quadros para perceber que o botão foi solto.
  const letGo = () => { stopDig(); stopMeal(); repeat = null; player.release(); };
  window.addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

  /** Raio que passa pelo ponto tocado, calculado do estado do jogador e não do quadro já desenhado. */
  function screenRay({ x, y }: { x: number; y: number }): Ray {
    const [ex, ey, ez, yaw, pitch] = player.cameraPos();
    const dir = new THREE.Vector3(x, y, .5).applyMatrix4(camera.projectionMatrixInverse).normalize()
      .applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
    return { origin: [ex, ey, ez], dir: dir.toArray() };
  }

  /** Criatura na mira ao alcance do golpe. */
  function entityInSight(limit: number, ray?: Ray): number | null {
    return entityWithin(player.reach(held()?.id).entity, limit, ray);
  }

  const isBall = (id: number | undefined) =>
    id !== undefined && (id === ITEM.POKEBOLA || id === ITEM.ESFERA_MESTRA || capturedKind(id) !== undefined);

  /** Blocos que bloqueiam a linha de visão no servidor: sólidos; plantas e substituíveis não contam. */
  const blocksSight = (x: number, y: number, z: number) => {
    const id = world.getBlock(x, y, z);
    if (!isCollidable(id)) return false;
    return blockDef(id).shape?.boxes ?? true;
  };

  /** Criatura na mira ao alcance do uso do item, que na Pokébola é maior que o do golpe. */
  function usableEntity(limit: number, ray?: Ray): number | null {
    const id = held()?.id;
    if (isBall(id)) return ballEntityWithin(player.reach(id).use, ray);
    return entityWithin(player.reach(id).use, limit, ray);
  }

  /**
   * Esfera: procura a criatura pela mesma linha de visão e alcance do servidor, ignorando grama/plantas
   * substituíveis não sólidas que interrompem o raio do bloco mas não bloqueiam o servidor.
   */
  function ballEntityWithin(reach: number, ray?: Ray): number | null {
    const eye = [player.visualX, player.visualEyeY, player.visualZ];
    const { origin: [ex, ey, ez], dir: [dx, dy, dz] } = ray ?? { origin: eye, dir: player.lookDir() };
    const behind = Math.hypot(ex - eye[0], ey - eye[1], ez - eye[2]);
    let best: number | null = null;
    let nearest = reach + behind;
    for (const v of entities.values()) {
      if (v.snap.id === mountId() || v.kind === MOB.ITEM_DROP || v.kind === MOB.XP_ORB || v.kind === MOB.ARROW) continue;
      const dist = rayAABB(ex, ey, ez, dx, dy, dz, v.box, nearest);
      if (!(dist < nearest)) continue;
      const { minX, maxX, minY, maxY, minZ, maxZ } = v.box;
      const tx = (minX + maxX) / 2, ty = (minY + maxY) / 2, tz = (minZ + maxZ) / 2;
      const lx = tx - eye[0], ly = ty - eye[1], lz = tz - eye[2];
      const length = Math.hypot(lx, ly, lz);
      if (length > 1e-6 &&
          raycast(eye[0], eye[1], eye[2], lx / length, ly / length, lz / length, length, blocksSight)) continue;
      nearest = dist;
      best = v.snap.id;
    }
    return best;
  }

  /** Criatura ou jogador mais próximo na mira, ou em `ray`, antes de `limit` blocos e a até `reach` dos olhos. */
  function entityWithin(reach: number, limit: number, ray?: Ray): number | null {
    const eye = [player.visualX, player.visualEyeY, player.visualZ];
    const { origin: [ex, ey, ez], dir: [dx, dy, dz] } = ray ?? { origin: eye, dir: player.lookDir() };
    const behind = Math.hypot(ex - eye[0], ey - eye[1], ez - eye[2]);
    let best: number | null = null;
    let nearest = Math.min(limit, reach + behind);
    for (const v of entities.values()) {
      if (v.snap.id === mountId() || v.kind === MOB.ITEM_DROP || v.kind === MOB.XP_ORB || v.kind === MOB.ARROW) continue;
      const dist = rayAABB(ex, ey, ez, dx, dy, dz, v.box, nearest);
      if (dist < nearest) { nearest = dist; best = v.snap.id; }
    }
    return best;
  }

  function outline(hit: RayHit | null): void {
    overlay.outline(hit && !player.dead && player.gamemode !== GM.ESPECTADOR
      ? { x: hit.x, y: hit.y, z: hit.z, id: world.getBlock(hit.x, hit.y, hit.z) } : null);
  }

  function attack(entity: number): void {
    net.attack(entity);
    player.attack(held()?.id ?? 0);
    swing();
  }

  function attackOrDig(hit: RayHit | null, ray: Ray | undefined): void {
    const pressed = input.hit('attack');
    const digging = input.down('attack') || (input.aimHeld && holding === 'mine');
    const entity = controls.active && (digging || pressed || dig !== null)
      ? entityInSight(hit?.dist ?? Infinity, ray) : null;
    const block = hit ? world.getBlock(hit.x, hit.y, hit.z) : 0;
    if (dig && world.getBlock(dig.x, dig.y, dig.z) === B.AIR) player.resetCharge();
    if (dig && (!controls.active || !hit || entity !== null || input.hit('use') || !digging ||
        player.gamemode !== GM.SOBREVIVENCIA ||
        hit.x !== dig.x || hit.y !== dig.y || hit.z !== dig.z || block !== dig.id)) {
      stopDig();
    }
    if (!controls.active || meal) return;
    if (entity !== null) {
      if (pressed) attack(entity);
      return;
    }
    if (!(pressed || digging)) return;
    if (!hit || !block) {
      if (pressed) swing();
      return;
    }
    const { x, y, z } = hit;
    const now = performance.now();
    if (player.gamemode === GM.CRIATIVO) {
      if (!pressed && now < nextBreak) return;
      const { ticks: needed, delay } = mining(block, held()?.id ?? 0, { onGround: true, submerged: false, creative: true });
      swing();
      if (!Number.isFinite(needed)) return;
      net.breakBlock(x, y, z);
      player.resetCharge();
      nextBreak = now + (delay + 1) * TICK_MS;
    } else if (player.gamemode === GM.SOBREVIVENCIA && blockDef(block).hardness >= 0) {
      if (!dig) {
        if (now < nextDig) return;
        dig = { x, y, z, id: block, heardAt: now };
        nextDig = now + TICK_MS;
        net.digStart(x, y, z);
      }
      if (now - dig.heardAt > DIG_RETRY_MS + net.ping * 2) {
        // O servidor ignora sem avisar um pedido cedo ou longe demais. Repetir não perde o progresso.
        dig.heardAt = now;
        net.digStart(x, y, z);
      }
      swing();
      if (now >= nextHit) {
        audio.play('hit_' + blockDef(block).soundType, x + .5, y + .5, z + .5);
        nextHit = now + 200;
      }
      for (let i = 0; i < ticks; i++) particles.chip(hit, block);
    } else if (pressed) swing();
  }

  function eat(itemId: number): void {
    if (player.hunger >= MAX_HUNGER && player.gamemode !== GM.CRIATIVO) return;
    meal = { itemId, slot: player.hotbarSlot };
    player.using = true;
    player.useTicks = 0;
    useInAir();
  }

  const useInAir = () => net.useItem(
    Math.floor(player.body.x), Math.floor(player.body.y), Math.floor(player.body.z), NO_FACE);

  /** Toque curto: com Esfera, captura ou desafia a criatura sob o dedo; sem ela, ataca. */
  function tap(hit: RayHit | null, ray: Ray | undefined): void {
    const stack = held(), def = stack && itemDef(stack.id);
    const ball = isBall(stack?.id);
    const entity = def?.ranged ? null : ball
      ? usableEntity(hit?.dist ?? Infinity, ray)
      : entityInSight(hit?.dist ?? Infinity, ray);
    if (entity !== null) {
      if (ball) { net.interactEntity(entity); swing(); }
      else attack(entity);
    } else if (!def?.food || (hit && blockDef(world.getBlock(hit.x, hit.y, hit.z)).interact)) useOrPlace(hit, ray);
  }

  /** Toque longo: interage com a criatura, come ou dispara; no resto, minera. Verdadeiro no quadro em que um uso começa. */
  function hold(hit: RayHit | null, ray: Ray | undefined): boolean {
    if (!input.aimHeld) { holding = null; return false; }
    if (holding || !controls.active) return false;
    const stack = held(), def = stack && itemDef(stack.id);
    const entity = usableEntity(hit?.dist ?? Infinity, ray);
    holding = entity !== null ? 'entity' : def?.food || def?.ranged ? 'use' : 'mine';
    if (entity !== null) { net.interactEntity(entity); swing(); }
    return holding === 'use';
  }

  /** Verdadeiro se a ação se repete com o botão apertado. */
  function useOrPlace(aimed: RayHit | null, ray?: Ray): boolean {
    const stack = held();
    const def = stack && itemDef(stack.id);
    if (def?.ranged) { useInAir(); return false; }
    // O balde vazio mira a fonte, mesmo quando o fundo está fora de alcance.
    let hit = stack?.id === ITEM.BALDE ? player.rayHit(undefined, true, ray) : aimed;
    const sneaking = input.down('sneak');
    const entity = usableEntity(hit?.dist ?? Infinity, ray);
    // De mão vazia, agachar ainda permite interagir com a criatura. Com
    // um item na mão, agachar continua priorizando o uso direto do item.
    if (entity !== null && (!sneaking || !stack)) {
      net.interactEntity(entity);
      swing();
      return false;
    }
    if (hit && blockDef(world.getBlock(hit.x, hit.y, hit.z)).interact && !sneaking) {
      net.useBlock(hit.x, hit.y, hit.z);
      swing();
      return false;
    }
    if (!stack || !def) return false;
    if (def.food) { eat(stack.id); return true; }
    if (!hit) return false;
    // Capim e outras plantas substituíveis dão lugar ao que for posto: vale o chão embaixo delas.
    const aimedDef = blockDef(world.getBlock(hit.x, hit.y, hit.z));
    if (aimedDef.replaceable && !aimedDef.fluid) hit = { ...hit, y: hit.y - 1, nx: 0, ny: 1, nz: 0 };
    if (def.blockId !== undefined) {
      net.placeBlock(hit.x, hit.y, hit.z, faceOf(hit));
      const target = blockDef(world.getBlock(hit.x + hit.nx, hit.y + hit.ny, hit.z + hit.nz));
      if (target.id === B.AIR || target.replaceable || target.fluid) swing();
      return true;
    }
    if (def.kind === 'bucket' || def.kind === 'special' || def.tool === 'hoe' || stack.id === ITEM.ISQUEIRO || stack.id === ITEM.SEMENTES) {
      net.useItem(hit.x, hit.y, hit.z, faceOf(hit));
      swing();
      // Soltar ou lançar uma captura é um gesto por clique.
      return def.kind !== 'special';
    }
    return false;
  }

  /** Clique, repetição com o botão apertado e andamento da refeição. */
  function useHeld(hit: RayHit | null, ray: Ray | undefined, dt: number, started: boolean): void {
    const itemId = held()?.id ?? 0;
    const down = input.down('use') || (input.aimHeld && holding === 'use');
    const clicked = input.hit('use') || started;
    if (meal) {
      player.useTicks += dt * TICK_RATE;
      if (!controls.active || !down || meal.itemId !== itemId || meal.slot !== player.hotbarSlot) stopMeal();
      else if (player.useTicks >= EAT_TICKS) stopMeal(true);
      else return;
    }
    if (!controls.active) { repeat = null; return; }
    const now = performance.now();
    if (!clicked && !(repeat && down && repeat.itemId === itemId)) { repeat = null; return; }
    if (!clicked && now < repeat!.at) return;
    repeat = useOrPlace(hit, ray) ? { itemId, at: now + USE_REPEAT_TICKS * TICK_MS } : null;
    // Depois de uma refeição, a próxima espera o mesmo intervalo.
    if (meal && repeat) repeat.at += EAT_TICKS * TICK_MS;
  }

  let clock = 0;
  return {
    update(dt) {
      ticks = Math.floor(clock + dt * TICK_RATE);
      clock += dt * TICK_RATE - ticks;
      player.lastHit = player.rayHit();
      const target = controls.active ? usableEntity(player.lastHit?.dist ?? Infinity) : null;
      sighted = target === null ? null : entities.get(target)!.kind;
      // Toque: o raio sai do ponto do dedo, e sem dedo na cena não há contorno.
      const ray = input.aim ? screenRay(input.aim) : undefined;
      const hit = ray ? player.rayHit(undefined, false, ray) : player.lastHit;
      outline(input.pointAim && !input.aim ? null : hit);

      if (guide && controls.active && input.hit('register')) {
        const id = usableEntity(hit?.dist ?? Infinity);
        const kind = id === null ? 0 : entities.get(id)!.kind;
        const known = guide.has(kind);
        announce(guide.record(kind));
        if (!known && guide.has(kind)) audio.play('discovery');
      }
      // O botão contextual do toque age na criatura da mira central, mesmo agachado.
      if (target !== null && input.codeHit('Interact')) { net.interactEntity(target); swing(); }
      if (controls.active && input.aimTapped) tap(hit, ray);
      const useStarted = hold(hit, ray);
      attackOrDig(hit, ray);
      useHeld(hit, ray, dt, useStarted);

      if (controls.active && input.hit('pickBlock') && hit && player.gamemode === GM.CRIATIVO) {
        const id = world.getBlock(hit.x, hit.y, hit.z);
        if (id !== B.AIR) net.pickBlock(id);
      }
    },
    get sighted() { return sighted; },
    abortDig(x, y, z) {
      if (dig?.x !== x || dig.y !== y || dig.z !== z) return;
      stopDig(false);
      nextDig = performance.now() + DIG_ABORT_TICKS * TICK_MS;
    },
    confirmDig(x, y, z, stage) {
      if (dig && dig.x === x && dig.y === y && dig.z === z) {
        dig.heardAt = performance.now();
        player.digProgress = stage / 10;
      }
      overlay.crack(x, y, z, world.getBlock(x, y, z), stage);
    },
  };
}
