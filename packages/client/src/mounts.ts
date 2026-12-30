// Montaria: procura, câmera e ajuda na tela. O servidor decide quem monta.

import { MOB, MOBS } from '@marcocraft/shared';
import { aurora } from './aurora.js';
import { placeCamera } from './camera.js';
import type { EntityView } from './entities.js';
import type { ClientPlayer } from './player.js';
import type { Renderer } from './renderer.js';

const NAMES: Partial<Record<number, string>> = {
  [MOB.PIRRE]: aurora ? 'Charizard' : 'Pirrê',
  [MOB.BRASILHA]: aurora ? 'Zekrom' : 'Brasilha',
};
const REACH_SQUARED = 25;
const SEARCH_INTERVAL_MS = 200;

export interface Mounts {
  /** Id da entidade montada, ou 0. */
  readonly id: number;
  /** Há montaria ao alcance de um pedido para montar. */
  readonly near: boolean;
  /** Montaria confirmada pelo servidor; 0 desmonta. Entra em terceira pessoa e, na saída, restaura a câmera. */
  confirm(id: number): void;
  /** Pede ao servidor para montar na mais próxima, com preferência pela que está à frente, ou desmontar. */
  toggle(): void;
  /** Avança o ponto visual do conjunto uma única vez por quadro, antes da mira e da interação. */
  advance(dt: number): void;
  /** Uma vez por quadro, depois das entidades. `placeCamera: false` reaproveita a câmera já calculada pelo jogador. */
  update(now: number, dt: number, showHelp: boolean, placeCamera?: boolean): void;
}

export function createMounts({ player, entities, renderer, helpRoot, isTouch, mountKey, sendCommand }: {
  player: ClientPlayer;
  entities: ReadonlyMap<number, EntityView>;
  renderer: Renderer;
  helpRoot: HTMLElement;
  isTouch: () => boolean;
  /** Nome da tecla de montar. */
  mountKey: () => string;
  sendCommand: (command: string) => void;
}): Mounts {
  let id = 0;
  let nearby = 0;
  let nextSearch = 0;
  let cameraBefore = 0;
  let advanced = false;
  /** Malha local da Montaria escondida quando a câmera de terceira pessoa entra nela. */
  let mountHidden = false;

  const help = document.createElement('div');
  help.id = 'mount-help';
  help.hidden = true;
  help.setAttribute('role', 'status');
  helpRoot.append(help);

  function findNearest(): number {
    const { x, y, z } = player.body;
    const forwardX = -Math.sin(player.yaw), forwardZ = -Math.cos(player.yaw);
    let closest = 0, closestDist = REACH_SQUARED;
    let front = 0, frontDist = REACH_SQUARED;
    for (const [candidate, view] of entities) {
      if (!NAMES[view.kind] || view.deathT >= 0) continue;
      const dx = view.snapB.x - x, dy = view.snapB.y - y, dz = view.snapB.z - z;
      const dist = dx * dx + dy * dy + dz * dz;
      if (dist <= closestDist) { closest = candidate; closestDist = dist; }
      if (dist <= frontDist && dx * forwardX + dz * forwardZ > Math.hypot(dx, dz) * 0.5) {
        front = candidate;
        frontDist = dist;
      }
    }
    return front || closest;
  }

  function helpText(): string {
    const view = entities.get(id || nearby);
    const name = view && NAMES[view.kind];
    if (isTouch()) return id ? name ?? 'Montaria' : name ? 'Toque em Montar · ' + name : '';
    if (id) return `${name ?? 'Montaria'} · WASD mover · Espaço subir · Shift descer · ${mountKey()} desmontar`;
    return name ? `${mountKey()} para montar ${name}` : '';
  }

  function updateHelp(now: number, show: boolean): void {
    if (!show) { help.hidden = true; return; }
    if (!id && now >= nextSearch) {
      nearby = findNearest();
      nextSearch = now + SEARCH_INTERVAL_MS;
    }
    const text = helpText();
    if (help.textContent !== text) help.textContent = text;
    help.hidden = !text;
  }

  function poseMount(): void {
    const mount = entities.get(id);
    if (mount) {
      // O mesmo ponto visual do cavaleiro e da câmera move a Montaria inteira, preservando os pivôs.
      mount.group.position.set(player.visualX, player.visualY - MOBS[mount.kind]!.mount!.seat, player.visualZ);
      mount.group.rotation.y = player.yaw;
    }
  }

  /** Restaura a malha local da Montaria (saída, desmontagem ou troca de entidade). */
  function restoreMount(): void {
    const current = entities.get(id);
    if (current) current.group.visible = true;
    mountHidden = false;
  }

  /** Oculta só a malha local quando a câmera de terceira pessoa fica dentro dela, com histerese. */
  function updateMountVisibility(mount: EntityView): void {
    if (player.camMode === 0 || player.dead) {
      mountHidden = false;
      mount.group.visible = true;
      return;
    }
    const def = MOBS[mount.kind];
    const seat = def?.mount?.seat ?? 1.1;
    const cam = renderer.camera.position;
    const dx = cam.x - player.visualX, dy = cam.y - player.visualEyeY, dz = cam.z - player.visualZ;
    const eyeDist = Math.hypot(dx, dy, dz);
    const halfWidth = Math.max(0.75, (def?.width ?? 0.6) / 2 + 0.5);
    const depth = Math.max(1.15, (def?.height ?? 1) / 2 + 1);
    const relativeY = cam.y - (player.visualY - seat);
    const insideBox = (margin: number) =>
      Math.abs(dx) <= halfWidth + margin && Math.abs(dz) <= depth + margin &&
      relativeY >= -0.1 - margin && relativeY <= 2.15 + margin;
    const inside = mountHidden
      ? eyeDist < 1.35 || insideBox(0.25)
      : eyeDist < 1.05 || insideBox(0);
    mountHidden = inside;
    mount.group.visible = !mountHidden;
  }

  return {
    get id() { return id; },
    get near() { return findNearest() !== 0; },
    confirm(next) {
      if (next === id) return;
      restoreMount();
      if (!id && next) {
        cameraBefore = player.camMode;
        player.camMode = 1;
      } else if (id && !next) player.camMode = cameraBefore;
      id = next;
      nextSearch = 0;
      advanced = false;
      player.setMountVisual(next !== 0);
      if (next) {
        const mount = entities.get(next);
        if (mount) mount.group.visible = true;
        placeCamera(renderer.camera, player);
      }
    },
    toggle() {
      if (id) { sendCommand('/desmontar'); return; }
      const target = findNearest();
      if (target) sendCommand('/montar ' + target);
    },
    advance(dt) {
      if (!id) { advanced = false; return; }
      player.advanceMountVisual(dt);
      advanced = true;
    },
    update(now, dt, showHelp, place = true) {
      if (id) {
        if (!advanced) player.advanceMountVisual(dt);
        advanced = false;
        poseMount();
        // Testes e chamadas isoladas ainda recebem a câmera; no laço principal o jogador já a calculou uma vez.
        if (place) placeCamera(renderer.camera, player);
        const mount = entities.get(id);
        if (mount) updateMountVisibility(mount);
      } else {
        advanced = false;
      }
      updateHelp(now, showHelp);
    },
  };
}
