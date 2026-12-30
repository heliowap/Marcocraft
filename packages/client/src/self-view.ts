// O próprio jogador na tela: câmera, mão em primeira pessoa, corpo em terceira e partículas que ele solta.

import { PLAYER_SNEAK_HEIGHT, PLAYER_SWIM_HEIGHT, TICK_RATE } from '@marcocraft/shared';
import { crumbsDue } from './body-motion.js';
import { createCameraRig } from './camera.js';
import { createHand, type Hand } from './hand.js';
import type { Particles } from './particles.js';
import { PlayerBody, skinSeed } from './player-body.js';
import { GM, type ClientPlayer } from './player.js';
import type { Renderer } from './renderer.js';
import type { Settings } from './settings.js';
import type { PlayerItems } from './ui/items.js';
import type { ClientWorld } from './world.js';

const HURT_TICKS = 10;
/** Altura do assento abaixo dos pés simulados. */
const SEAT_DROP = 0.61;

export interface SelfView {
  /** Mão em primeira pessoa; existe depois de `enter`. */
  readonly hand: Hand | null;
  /** Entrou na partida: o nome define a aparência, igual à que os outros veem. */
  enter(name: string): void;
  /** Dá um golpe com o braço. Falso se o golpe anterior ainda não chegou à metade. */
  swing(): boolean;
  /** Vermelho de um golpe recebido. */
  flash(): void;
  /** Inclina a câmera. `direction`: ângulo do mundo até o agressor (0 = -Z), ou null sem agressor. */
  tilt(direction: number | null): void;
  /** Uma vez por quadro, depois da interação. */
  update(dt: number, state: { mounted: boolean; hudHidden: boolean }): void;
}

export function createSelfView({ player, items, world, renderer, particles, settings }: {
  player: ClientPlayer;
  items: Readonly<PlayerItems>;
  world: ClientWorld;
  renderer: Renderer;
  particles: Particles;
  settings: Readonly<Settings>;
}): SelfView {
  const rig = createCameraRig({ camera: renderer.camera, player, settings });
  let hand: Hand | null = null;
  let body: PlayerBody | null = null;
  let hurtTicks = 0;
  let eaten = 0;
  let clock = 0;
  /** Câmera dentro do próprio corpo: esconder com histerese, sem piscar no limite. */
  let insideBody = false;

  function dust(dt: number, mounted: boolean): void {
    const { x, y, z, width, height, onGround, inWater } = player.body;
    const ticks = Math.floor(clock + dt * TICK_RATE);
    clock += dt * TICK_RATE - ticks;
    if (!player.sprinting || !onGround || inWater || mounted || player.speed < 1) return;
    const under = world.getBlock(Math.floor(x), Math.floor(y - 0.1), Math.floor(z));
    for (let i = 0; i < ticks; i++) particles.sprint({ x, y, z, width, height }, under);
  }

  return {
    get hand() { return hand; },
    enter(name) {
      if (body) return;
      const seed = skinSeed(name);
      hand = createHand(renderer.atlasTex, seed);
      body = new PlayerBody(seed, renderer.atlasTex);
      renderer.entityGroup.add(body.group);
    },
    swing: () => body?.arm.start() ?? false,
    flash() { hurtTicks = HURT_TICKS; },
    tilt: rig.hurt,
    update(dt, { mounted, hudHidden }) {
      rig.update(dt, mounted);
      if (!body || !hand) return;
      hurtTicks = Math.max(0, hurtTicks - dt * TICK_RATE);
      dust(dt, mounted);

      const stack = items.inv[27 + player.hotbarSlot];
      const itemId = stack && stack.count > 0 ? stack.id : 0;
      const offhandId = items.offhand.count > 0 ? items.offhand.id : 0;
      const present = !player.dead && player.gamemode !== GM.ESPECTADOR;
      const { visualX: x, visualZ: z, visualEyeY: eyeY, visualY, yaw, pitch } = player;
      const light = world.brightness(x, eyeY, z, renderer.day);
      const using = player.using ? player.useTicks : null;
      const crumbs = using === null ? 0 : crumbsDue(eaten, using);
      eaten = using ?? 0;
      if (crumbs) particles.crumbs({ x, y: eyeY, z }, yaw, pitch, itemId, crumbs);

      body.hold(itemId, offhandId);
      // O corpo acompanha a suavização da câmera nos degraus e o ponto visual único quando montado.
      const feet = visualY + eyeY - player.eyeY;
      body.update(dt, {
        x, y: mounted ? visualY - SEAT_DROP : feet, z, yaw, pitch,
        sneaking: !mounted && player.body.height === PLAYER_SNEAK_HEIGHT, prone: !mounted && player.body.height <= PLAYER_SWIM_HEIGHT,
        inWater: player.body.inWater, riding: mounted, light, hurt: hurtTicks > 0,
      });
      // A câmera de terceira pessoa pode encostar no corpo; esconder só o corpo local, com histerese.
      const cam = renderer.camera.position;
      const near = Math.hypot(cam.x - x, cam.y - eyeY, cam.z - z);
      if (insideBody) insideBody = near < 0.6;
      else insideBody = near < 0.35;
      body.group.visible = present && player.camMode !== 0 && !insideBody;
      hand.update(dt, renderer.camera.aspect, {
        visible: present && player.camMode === 0 && !hudHidden,
        itemId, offhandId, charge: player.charge(itemId), swing: body.arm.progress, using, yaw, pitch, light, shake: rig.shake,
      });
    },
  };
}
