// Montaria: procura, câmera, cavaleiro visível e ajuda na tela. O servidor decide quem monta.

import * as THREE from 'three';
import { MOB } from '@blocaria/shared';
import { aurora } from './aurora.js';
import { makePlayerModel, type EntityView } from './entities.js';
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
  /** Uma vez por quadro, depois das entidades. Montado, também move a câmera. */
  update(now: number, dt: number, showHelp: boolean): void;
}

export function createMounts({ player, entities, renderer, helpRoot, isTouch, sendCommand }: {
  player: ClientPlayer;
  entities: ReadonlyMap<number, EntityView>;
  renderer: Renderer;
  helpRoot: HTMLElement;
  isTouch: () => boolean;
  sendCommand: (command: string) => void;
}): Mounts {
  let id = 0;
  let nearby = 0;
  let nextSearch = 0;
  let cameraBefore = 0;
  let rider: ReturnType<typeof makePlayerModel> | undefined;
  const cameraTarget = new THREE.Vector3();

  const help = document.createElement('div');
  help.id = 'mount-help';
  help.hidden = true;
  help.setAttribute('role', 'status');
  help.style.cssText = 'position:absolute;top:62px;left:50%;transform:translateX(-50%);max-width:94vw;text-align:center;color:#fff;background:#111c;padding:5px 8px;font-size:13px;';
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
    if (id) return `${name ?? 'Montaria'} · WASD mover · Espaço subir · Shift descer · R desmontar`;
    return name ? `R para montar ${name}` : '';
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

  function poseRider(): void {
    const { x, y, z } = player.body;
    const mount = entities.get(id);
    if (mount) {
      mount.group.position.set(x, y - 1.1, z);
      mount.group.rotation.y = player.yaw;
    }
    if (!rider) {
      rider = makePlayerModel(player.id);
      rider.legL.rotation.x = rider.legR.rotation.x = 1.14;
      rider.legL.rotation.z = -.38;
      rider.legR.rotation.z = .38;
      rider.armL.rotation.x = rider.armR.rotation.x = .8;
      renderer.entityGroup.add(rider.group);
    }
    rider.group.position.set(x, y - .61, z);
    rider.group.rotation.y = player.yaw;
  }

  return {
    get id() { return id; },
    get near() { return findNearest() !== 0; },
    confirm(next) {
      if (next === id) return;
      player.resetCameraSmoothing();
      if (!id) {
        cameraBefore = player.camMode;
        player.camMode = 1;
        renderer.camera.position.set(player.body.x, player.eyeY, player.body.z);
      } else if (!next) player.camMode = cameraBefore;
      id = next;
      nextSearch = 0;
    },
    toggle() {
      if (id) { sendCommand('/desmontar'); return; }
      const target = findNearest();
      if (target) sendCommand('/montar ' + target);
    },
    update(now, dt, showHelp) {
      if (id) {
        poseRider();
        const [x, y, z] = player.cameraPos();
        renderer.camera.position.lerp(cameraTarget.set(x, y, z), 1 - Math.exp(-18 * dt));
      }
      if (rider) rider.group.visible = !!id && player.camMode !== 0;
      updateHelp(now, showHelp);
    },
  };
}
