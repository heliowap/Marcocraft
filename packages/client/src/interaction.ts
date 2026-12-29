// O que o jogador faz com o que está na mira: minerar, atacar, usar, colocar e registrar.

import {
  B, EAT_TICKS, ITEM, MAX_HUNGER, MOB, TICK_MS, TICK_RATE, USE_REPEAT_TICKS, blockDef, isEmpty, itemDef, mining, rayAABB, type RayHit,
} from '@blocaria/shared';
import type { Audio } from './audio.js';
import { guide } from './aurora.js';
import type { EntityView } from './entities.js';
import type { Input } from './input.js';
import type { NetClient } from './net.js';
import type { Particles } from './particles.js';
import type { PlayControls } from './play-controls.js';
import { GM, type ClientPlayer } from './player.js';
import type { TargetOverlay } from './target-overlay.js';
import type { PlayerItems } from './ui/items.js';
import type { ClientWorld } from './world.js';

/** Espera, além da ida e volta, até repetir um pedido de quebra que o servidor não confirmou. */
const DIG_RETRY_MS = 700;

export interface Interaction {
  /** Uma vez por quadro, depois do movimento e antes de `input.endFrame()`. */
  update(dt: number): void;
  /** Rachadura confirmada pelo servidor, de 0 a 9, de qualquer jogador. */
  confirmDig(x: number, y: number, z: number, stage: number): void;
  /** Há criatura ou jogador na mira, ao alcance. */
  readonly targeting: boolean;
}

/** Face no protocolo: -y=0, +y=1, -z=2, +z=3, -x=4, +x=5. */
function faceOf({ nx, ny, nz }: RayHit): number {
  if (ny) return ny < 0 ? 0 : 1;
  if (nz) return nz < 0 ? 2 : 3;
  return nx < 0 ? 4 : 5;
}
/** Uso sem bloco na mira. */
const NO_FACE = 255;

export function createInteraction({ player, items, world, entities, overlay, particles, net, input, controls, audio, mountId, announce, swing }: {
  player: ClientPlayer;
  items: Readonly<PlayerItems>;
  world: ClientWorld;
  entities: ReadonlyMap<number, EntityView>;
  overlay: TargetOverlay;
  particles: Particles;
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
  let targeting = false;
  let nextHit = 0;
  /** `single`: começou por um toque na mira e continua sem botão pressionado. */
  let dig: { x: number; y: number; z: number; id: number; single: boolean; sentAt: number; confirmed: boolean } | null = null;
  /** Próxima quebra no Criativo com o botão segurado. */
  let nextBreak = 0;
  /** Ação do botão de usar que se repete enquanto ele fica apertado com o mesmo item. */
  let repeat: { itemId: number; at: number } | null = null;
  /** Refeição pedida ao servidor. */
  let meal: { itemId: number; slot: number } | null = null;
  let ticks = 0;

  const held = () => {
    const stack = items.inv[27 + player.hotbarSlot];
    return stack && !isEmpty(stack) ? stack : null;
  };

  function stopDig(): void {
    if (!dig) return;
    overlay.crack(dig.x, dig.y, dig.z, dig.id, -1);
    dig = null;
    nextHit = 0;
    player.digProgress = 0;
    net.digStop();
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
  const letGo = () => { stopDig(); stopMeal(); repeat = null; };
  window.addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

  /** Criatura ou jogador mais próximo na mira, antes de `limit` blocos e dentro do Alcance. */
  function entityInSight(limit: number): number | null {
    const [dx, dy, dz] = player.lookDir();
    let best: number | null = null;
    let nearest = Math.min(limit, player.reach(held()?.id).entity);
    for (const v of entities.values()) {
      if (v.snap.id === mountId() || v.kind === MOB.ITEM_DROP || v.kind === MOB.XP_ORB || v.kind === MOB.ARROW) continue;
      const dist = rayAABB(player.visualX, player.visualEyeY, player.visualZ, dx, dy, dz, v.box, nearest);
      if (dist < nearest) { nearest = dist; best = v.snap.id; }
    }
    return best;
  }

  function outline(hit: RayHit | null): void {
    overlay.outline(hit && !player.dead && player.gamemode !== GM.ESPECTADOR
      ? { x: hit.x, y: hit.y, z: hit.z, id: world.getBlock(hit.x, hit.y, hit.z) } : null);
  }

  function attackOrDig(hit: RayHit | null): void {
    // Um toque inicia uma única ação. Segurar Atacar continua minerando.
    const tap = input.aimTapped;
    const pressed = tap || input.leftClicked;
    const acting = pressed || input.leftDown || dig !== null;
    const entity = controls.active && acting ? entityInSight(hit?.dist ?? Infinity) : null;
    const block = hit ? world.getBlock(hit.x, hit.y, hit.z) : 0;
    if (dig && world.getBlock(dig.x, dig.y, dig.z) === B.AIR) player.resetCharge();
    if (dig && (!controls.active || !hit || entity !== null || input.rightClicked ||
        player.gamemode !== GM.SOBREVIVENCIA || (!dig.single && !input.leftDown) ||
        hit.x !== dig.x || hit.y !== dig.y || hit.z !== dig.z || block !== dig.id)) {
      stopDig();
    }
    if (!controls.active || meal) return;
    if (entity !== null) {
      if (!pressed) return;
      net.attack(entity);
      player.attack(held()?.id ?? 0);
      swing();
      return;
    }
    if (!(pressed || input.leftDown || dig)) return;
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
      nextBreak = now + (delay + 1) * TICK_MS;
    } else if (player.gamemode === GM.SOBREVIVENCIA && blockDef(block).hardness >= 0) {
      if (!dig) {
        dig = { x, y, z, id: block, single: tap, sentAt: now, confirmed: false };
        net.digStart(x, y, z);
      } else if (tap) dig.single = true;
      if (!dig.confirmed && now - dig.sentAt > DIG_RETRY_MS + net.ping * 2) {
        // O pedido pode ter chegado cedo demais ou de longe demais. Sem repetir, a mira ficaria presa neste bloco.
        dig.sentAt = now;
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
    if (player.hunger >= MAX_HUNGER) return;
    meal = { itemId, slot: player.hotbarSlot };
    player.using = true;
    player.useTicks = 0;
    useInAir();
  }

  const useInAir = () => net.useItem(
    Math.floor(player.body.x), Math.floor(player.body.y), Math.floor(player.body.z), NO_FACE);

  /** Verdadeiro se a ação se repete com o botão apertado. */
  function useOrPlace(aimed: RayHit | null): boolean {
    const stack = held();
    const def = stack && itemDef(stack.id);
    if (def?.ranged) { useInAir(); return false; }
    // O balde vazio mira a fonte, mesmo quando o fundo está fora de alcance.
    let hit = stack?.id === ITEM.BALDE ? player.rayHit(undefined, true) : aimed;
    const sneaking = input.down('sneak');
    const entity = entityInSight(hit?.dist ?? Infinity);
    if (entity && !sneaking) {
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
  function useHeld(hit: RayHit | null, dt: number): void {
    const itemId = held()?.id ?? 0;
    if (meal) {
      player.useTicks += dt * TICK_RATE;
      if (!controls.active || !input.rightDown || meal.itemId !== itemId || meal.slot !== player.hotbarSlot) stopMeal();
      else if (player.useTicks >= EAT_TICKS) stopMeal(true);
      else return;
    }
    if (!controls.active) { repeat = null; return; }
    const now = performance.now();
    if (!input.rightClicked && !(repeat && input.rightDown && repeat.itemId === itemId)) { repeat = null; return; }
    if (!input.rightClicked && now < repeat!.at) return;
    repeat = useOrPlace(hit) ? { itemId, at: now + USE_REPEAT_TICKS * TICK_MS } : null;
    // Depois de uma refeição, a próxima espera o mesmo intervalo.
    if (meal && repeat) repeat.at += EAT_TICKS * TICK_MS;
  }

  let clock = 0;
  return {
    update(dt) {
      ticks = Math.floor(clock + dt * TICK_RATE);
      clock += dt * TICK_RATE - ticks;
      const hit = player.lastHit = player.rayHit();
      outline(hit);
      targeting = controls.active && entityInSight(hit?.dist ?? Infinity) !== null;

      if (guide && controls.active && input.codeHit('KeyG')) {
        const id = entityInSight(hit?.dist ?? Infinity);
        const kind = id === null ? 0 : entities.get(id)!.kind;
        const known = guide.has(kind);
        announce(guide.record(kind));
        if (!known && guide.has(kind)) audio.play('discovery');
      }
      attackOrDig(hit);
      useHeld(hit, dt);

      if (controls.active && input.middleClicked && hit && player.gamemode === GM.CRIATIVO) {
        const id = world.getBlock(hit.x, hit.y, hit.z);
        if (id !== B.AIR) net.pickBlock(id);
      }
    },
    get targeting() { return targeting; },
    confirmDig(x, y, z, stage) {
      if (dig && dig.x === x && dig.y === y && dig.z === z) {
        dig.confirmed = true;
        player.digProgress = stage / 10;
      }
      overlay.crack(x, y, z, world.getBlock(x, y, z), stage);
    },
  };
}
