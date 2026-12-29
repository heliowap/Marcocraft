// O que o jogador faz com o que está na mira: minerar, atacar, usar, colocar e registrar.

import { B, ITEM, MOB, REACH_DISTANCE, blockDef, isEmpty, itemDef, type RayHit } from '@blocaria/shared';
import type { Audio } from './audio.js';
import { guide } from './aurora.js';
import type { EntityView } from './entities.js';
import type { Input } from './input.js';
import type { NetClient } from './net.js';
import type { PlayControls } from './play-controls.js';
import { GM, type ClientPlayer } from './player.js';
import type { Renderer } from './renderer.js';
import type { PlayerItems } from './ui/items.js';
import type { ClientWorld } from './world.js';

const CRACK_TIMEOUT_MS = 300;

export interface Interaction {
  /** Uma vez por quadro, depois do movimento e antes de `input.endFrame()`. */
  update(dt: number): void;
  /** Progresso confirmado pelo servidor, de 0 a 10. */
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

export function createInteraction({ player, items, world, entities, renderer, net, input, controls, audio, mountId, announce, attacked }: {
  player: ClientPlayer;
  items: Readonly<PlayerItems>;
  world: ClientWorld;
  entities: ReadonlyMap<number, EntityView>;
  renderer: Renderer;
  net: NetClient;
  input: Input;
  controls: PlayControls;
  audio: Audio;
  /** Entidade montada, que a mira atravessa. */
  mountId: () => number;
  /** Texto passageiro do HUD. */
  announce: (text: string) => void;
  /** Um golpe foi enviado. */
  attacked: () => void;
}): Interaction {
  let crackUntil = 0;
  let targeting = false;
  let nextHit = 0;
  /** `single`: começou por um toque na mira e continua sem botão pressionado. */
  let dig: { x: number; y: number; z: number; id: number; single: boolean } | null = null;

  const held = () => {
    const stack = items.inv[27 + player.hotbarSlot];
    return stack && !isEmpty(stack) ? stack : null;
  };

  function stopDig(): void {
    if (!dig) return;
    renderer.setCrack(dig.x, dig.y, dig.z, -1);
    dig = null;
    nextHit = 0;
    player.digProgress = 0;
    net.digStop();
  }
  // Sem foco não há quadros para perceber que o botão foi solto.
  window.addEventListener('blur', stopDig);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopDig(); });

  function entityInSight(limit: number): number | null {
    const [dx, dy, dz] = player.lookDir();
    const ex = player.body.x, ey = player.visualEyeY, ez = player.body.z;
    // Cilindro aproximado em volta de cada criatura.
    const radius = 0.7, height = 1.4;
    let best: number | null = null;
    let bestDist = limit;
    for (const v of entities.values()) {
      if (v.snap.id === mountId() || v.kind === MOB.ITEM_DROP || v.kind === MOB.XP_ORB || v.kind === MOB.ARROW) continue;
      const { x: cx, y, z: cz } = v.group.position;
      const cy = y + height / 2;
      const t = (cx - ex) * dx + (cy - ey) * dy + (cz - ez) * dz;
      if (t < 0 || t >= bestDist) continue;
      const off = Math.hypot(ex + dx * t - cx, Math.max(0, Math.abs(ey + dy * t - cy) - height / 2), ez + dz * t - cz);
      if (off < radius) { bestDist = t; best = v.snap.id; }
    }
    return best;
  }

  function outline(hit: RayHit | null): void {
    const box = renderer.selectBox;
    box.visible = !!hit && !player.dead;
    if (!hit) return;
    const part = hit.part ?? { minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 1, maxZ: 1 };
    box.scale.set(part.maxX - part.minX, part.maxY - part.minY, part.maxZ - part.minZ);
    box.position.set(hit.x + (part.maxX + part.minX) / 2, hit.y + (part.maxY + part.minY) / 2, hit.z + (part.maxZ + part.minZ) / 2);
  }

  function attackOrDig(hit: RayHit | null): void {
    // Um toque inicia uma única ação. Segurar Atacar continua minerando.
    const tap = input.aimTapped;
    const pressed = tap || input.leftClicked;
    const acting = pressed || input.leftDown || dig !== null;
    const entity = controls.active && acting ? entityInSight(hit?.dist ?? REACH_DISTANCE) : null;
    const block = hit ? world.getBlock(hit.x, hit.y, hit.z) : 0;
    if (dig && (!controls.active || !hit || entity !== null || input.rightClicked ||
        player.gamemode !== GM.SOBREVIVENCIA || (!dig.single && !input.leftDown) ||
        hit.x !== dig.x || hit.y !== dig.y || hit.z !== dig.z || block !== dig.id)) {
      stopDig();
    }
    if (!controls.active) return;
    if (entity !== null) {
      if (!pressed) return;
      net.attack(entity);
      attacked();
      player.swing = 1;
      return;
    }
    if (!hit || !block || !(pressed || input.leftDown || dig)) return;
    const { x, y, z } = hit;
    if (player.gamemode === GM.CRIATIVO) {
      net.breakBlock(x, y, z);
      player.swing = 1;
    } else if (player.gamemode === GM.SOBREVIVENCIA && blockDef(block).hardness >= 0) {
      if (!dig) {
        dig = { x, y, z, id: block, single: tap };
        net.digStart(x, y, z);
      } else if (tap) dig.single = true;
      if (performance.now() >= nextHit) {
        audio.play('hit_' + blockDef(block).soundType, x + .5, y + .5, z + .5);
        nextHit = performance.now() + 200;
      }
      player.swing = 0.5 + Math.sin(performance.now() / 80) * 0.5;
      if (Math.random() < .3) renderer.spawnParticles(x + .5, y + .5, z + .5, 'block', 1, blockDef(block).tiles[0]);
    }
  }

  function useOrPlace(aimed: RayHit | null): void {
    const stack = held();
    const def = stack && itemDef(stack.id);
    const useInAir = () => net.useItem(
      Math.floor(player.body.x), Math.floor(player.body.y), Math.floor(player.body.z), NO_FACE);
    if (def?.ranged) { useInAir(); return; }
    // O balde vazio mira a fonte, mesmo quando o fundo está fora de alcance.
    const hit = stack?.id === ITEM.BALDE ? player.rayHit(REACH_DISTANCE, true) : aimed;
    const sneaking = input.down('sneak');
    const entity = entityInSight(hit?.dist ?? REACH_DISTANCE + 1);
    if (entity && !sneaking) { net.interactEntity(entity); return; }
    if (!hit) {
      if (def?.food) useInAir();
      return;
    }
    if (blockDef(world.getBlock(hit.x, hit.y, hit.z)).interact && !sneaking) {
      net.useBlock(hit.x, hit.y, hit.z);
    } else if (stack && def) {
      if (def.blockId !== undefined) net.placeBlock(hit.x, hit.y, hit.z, faceOf(hit));
      else if (def.food || def.kind === 'bucket' || def.kind === 'special' || def.tool === 'hoe' ||
          stack.id === ITEM.ISQUEIRO || stack.id === ITEM.SEMENTES) {
        net.useItem(hit.x, hit.y, hit.z, faceOf(hit));
      }
    }
  }

  return {
    update(dt) {
      if (crackUntil && performance.now() > crackUntil) {
        renderer.setCrack(0, 0, 0, -1);
        crackUntil = 0;
      }
      const hit = player.lastHit = player.rayHit();
      outline(hit);
      targeting = controls.active && entityInSight(hit?.dist ?? REACH_DISTANCE) !== null;

      if (guide && controls.active && input.codeHit('KeyG')) {
        const id = entityInSight(hit?.dist ?? REACH_DISTANCE);
        const kind = id === null ? 0 : entities.get(id)!.kind;
        const known = guide.has(kind);
        announce(guide.record(kind));
        if (!known && guide.has(kind)) audio.play('discovery');
      }
      attackOrDig(hit);
      if (controls.active && input.rightClicked) useOrPlace(hit);

      // Comer é decidido pelo servidor; aqui só fica o estado para a animação.
      const stack = held();
      const eating = controls.active && input.rightDown && !!stack && !!itemDef(stack.id)?.food;
      player.using = eating;
      player.useTicks = eating && player.useTicks + dt <= 0.3 ? player.useTicks + dt : 0;

      if (controls.active && input.middleClicked && hit && player.gamemode === GM.CRIATIVO) {
        const id = world.getBlock(hit.x, hit.y, hit.z);
        if (id !== B.AIR) net.pickBlock(id);
      }
    },
    get targeting() { return targeting; },
    confirmDig(x, y, z, stage) {
      if (dig && (dig.x !== x || dig.y !== y || dig.z !== z)) return;
      if (dig) player.digProgress = stage / 10;
      renderer.setCrack(x, y, z, stage >= 10 ? -1 : stage);
      crackUntil = performance.now() + CRACK_TIMEOUT_MS;
    },
  };
}
