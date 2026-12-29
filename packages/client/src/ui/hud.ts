// HUD da partida: barra rápida, estados do jogador, mira, avisos, bússola e névoas de fluido.
// Medidas em px de GUI por `--hud-g` (padrão `--g`); o toque reposiciona com `--hud-g` e `--hud-inset`.

import './font.css';
import './hud.css';
import { attackStrength, azimuthToCardinal, isEmpty, itemDef, xpForLevel, yawToAzimuth } from '@blocaria/shared';
import { displayItem } from '../aurora.js';
import { INV_REGION, type SlotAction } from '../slot-actions.js';
import {
  actionBarOpacity, bubbles, createHealthBlink, fills, foodShake, heartShake, hudParts, itemNameOpacity, type Fill,
} from './hud-rules.js';
import type { PlayerItems } from './items.js';
import { createPlayerList, type PlayerRow } from './playerlist.js';
import type { Slots } from './slot.js';
import { installSprites, type SpriteName } from './sprites.js';

export type { PlayerRow };

export interface HudFrame {
  yaw: number;
  gamemode: number;
  health: number;
  hunger: number;
  saturation: number;
  xp: number;
  level: number;
  /** Como veio em `PLAYER_STATE`: 0–20. */
  oxygen: number;
  submerged: 'water' | 'lava' | null;
  firstPerson: boolean;
  /** Há criatura ou jogador na mira, ao alcance. */
  targeting: boolean;
  /** Tab pressionado. */
  showPlayers: boolean;
}

export interface Hud {
  /** Uma vez por quadro. Só toca o DOM no que mudou. */
  update(frame: HudFrame): void;
  /** Os itens ou o slot ativo mudaram: redesenha a barra; item novo na mão mostra o nome e zera a Carga de ataque. */
  refreshItems(): void;
  /** Aviso passageiro acima da barra rápida. */
  announce(text: string): void;
  /** Um golpe saiu: a Carga de ataque recomeça do zero. */
  attacked(): void;
  flashDamage(): void;
  setPlayers(players: PlayerRow[]): void;
  /** Alterna o HUD inteiro, inclusive chat, F3 e avisos (F1). */
  toggle(): void;
  readonly hidden: boolean;
}

const TICK = 50;
const COMPASS_VISIBLE_DEGREES = 90;

function compassMarks(): string {
  const names: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'L', 135: 'SE', 180: 'S', 225: 'SO', 270: 'O', 315: 'NO' };
  let html = '';
  for (let deg = -360; deg < 720; deg += 15) {
    const base = (deg + 360) % 360;
    html += `<span class="compm ${names[base] ? '' : 'sub'}" data-deg="${deg}">${names[base] ?? `${base}°`}</span>`;
  }
  return html;
}

const sprite = (name: SpriteName) => `var(--spr-${name})`;

export function createHud(root: HTMLElement, items: PlayerItems, slots: Slots, act: (action: SlotAction) => void): Hud {
  installSprites();
  // Fora de #ui, que forma um contexto próprio: só assim a mira inverte as cores da cena.
  root.insertAdjacentHTML('beforebegin',
    '<div id="crosshair" aria-hidden="true" style="display:none"><i class="cross"></i><i class="charge"><i></i></i><i class="ready"></i></div>');
  const crosshair = document.getElementById('crosshair')!;
  const icons = (count: number) => Array.from({ length: count }, (_, i) => `<i class="ic" style="--i:${i}"></i>`).join('');
  root.insertAdjacentHTML('beforeend', `
    <div id="vign"></div><div id="waterfog"></div><div id="dmgv"></div>
    <div id="compass"><div id="compassInner">${compassMarks()}</div></div>
    <div id="azim"></div>
    <div id="stats">
      <div id="armorbar" class="row left">${icons(10)}</div>
      <div id="oxy" class="row right">${icons(10)}</div>
      <div id="hearts" class="row left">${icons(10)}</div>
      <div id="foods" class="row right">${icons(10)}</div>
      <div id="xpbar"><div id="xpfill"></div></div>
      <div id="xplvl"></div>
    </div>
    <div id="hotbar"></div>
    <div id="offhand" hidden></div>
    <div id="itemname"></div>
    <div id="actionbar" role="status"></div>`);
  const el = (id: string) => root.querySelector<HTMLElement>('#' + id)!;
  const compass = el('compass'), strip = el('compassInner'), azimuth = el('azim');
  const itemName = el('itemname'), actionBar = el('actionbar'), hotbar = el('hotbar'), offhand = el('offhand');
  const xpFill = el('xpfill'), xpLevel = el('xplvl'), damage = el('dmgv'), fluid = el('waterfog');
  const row = (id: string) => [...el(id).children] as HTMLElement[];
  const hearts = row('hearts'), foods = row('foods'), armorRow = row('armorbar'), oxygenRow = row('oxy');
  const charge = crosshair.querySelector<HTMLElement>('.charge')!, ready = crosshair.querySelector<HTMLElement>('.ready')!;
  const marks = [...strip.querySelectorAll<HTMLElement>('.compm')];
  const players = createPlayerList(root);

  let hidden = false;
  let nameAt = -Infinity, actionAt = -Infinity, attackAt = -Infinity, poppedAt = -Infinity;
  let heldId: number | undefined;
  let lastBubbles = 10;
  const blink = createHealthBlink();

  /** Executa `draw` só quando o valor muda desde o quadro anterior. */
  const last = new Map<unknown, unknown>();
  const onChange = <T>(key: unknown, value: T, draw: (value: T) => void) => {
    if (last.has(key) && Object.is(last.get(key), value)) return;
    last.set(key, value);
    draw(value);
  };
  new ResizeObserver(() => last.delete('yaw')).observe(compass);

  /** Camadas de um ícone, de cima para baixo, e o quanto ele saiu do lugar. */
  function paint(icon: HTMLElement, layers: (SpriteName | false | undefined)[], shift = 0, state = ''): void {
    const images = layers.filter((name): name is SpriteName => !!name).map(sprite).join(',');
    onChange(icon, `${images}|${shift}|${state}`, () => {
      icon.style.backgroundImage = images;
      icon.style.setProperty('--y', String(shift));
      icon.dataset.fill = state;
    });
  }

  function turnCompass(yaw: number): void {
    const deg = yawToAzimuth(yaw);
    const width = compass.clientWidth;
    const pxPerDeg = width / COMPASS_VISIBLE_DEGREES;
    // As marcas ficam paradas; a cada quadro só a faixa se move.
    onChange('compassWidth', width, () => {
      for (const mark of marks) mark.style.left = `${Number(mark.dataset.deg) * pxPerDeg}px`;
    });
    strip.style.transform = `translateX(${width / 2 - deg * pxPerDeg}px)`;
    onChange('azimuth', `${Math.round(deg)}° ${azimuthToCardinal(deg)}`, text => { azimuth.textContent = text; });
  }

  function drawHealth(health: number, tick: number): void {
    const { flashing, previous } = blink.step(health, tick);
    const current = fills(health), lost = fills(previous), shake = heartShake(health, Math.random);
    const layer = (fill: Fill, full: SpriteName, half: SpriteName) =>
      fill === 'full' ? full : fill === 'half' && half;
    hearts.forEach((icon, i) => paint(icon, [
      layer(current[i], 'coracao', 'coracao-meio'),
      flashing && layer(lost[i], 'coracao-perdido', 'coracao-perdido-meio'),
      flashing ? 'coracao-piscando' : 'coracao-fundo',
    ], shake[i], current[i]));
  }

  function drawFood(hunger: number, saturation: number, tick: number): void {
    const food = fills(hunger);
    // O tremor é sorteado uma vez por tick, não por quadro.
    const shake = foodShake(hunger, saturation, tick, Math.random);
    foods.forEach((icon, i) => paint(icon,
      [food[i] === 'full' ? 'comida' : food[i] === 'half' && 'comida-meia', 'comida-fundo'], shake[i], food[i]));
  }

  function drawArmor(): void {
    const points = items.armor.reduce((sum, s) => sum + (isEmpty(s) ? 0 : itemDef(s.id)?.armor ?? 0), 0);
    const armor = fills(points);
    el('armorbar').hidden = points === 0;
    armorRow.forEach((icon, i) => paint(icon,
      [armor[i] === 'full' ? 'armadura' : armor[i] === 'half' ? 'armadura-meia' : 'armadura-vazia'], 0, armor[i]));
  }

  function drawOxygen(oxygen: number, now: number): void {
    const lit = bubbles(oxygen);
    el('oxy').hidden = lit === null;
    if (lit !== null && lit < lastBubbles) poppedAt = now;
    lastBubbles = lit ?? 10;
    oxygenRow.forEach((icon, i) => {
      const state = lit === null ? '' : i < lit ? 'full' : i === lit && now - poppedAt < 6 * TICK ? 'half' : 'empty';
      paint(icon, [state === 'full' ? 'bolha' : state === 'half' && 'bolha-estourando'], 0, state);
    });
  }

  function refreshItems(): void {
    const slot = (i: number) => slots.make({
      region: INV_REGION.HOTBAR, index: i, stack: items.inv[27 + i], selected: i === items.hotbarSlot,
      onActivate: () => act({ type: 'select', slot: i }),
    });
    slots.hideTooltip();
    hotbar.replaceChildren(...Array.from({ length: 9 }, (_, i) => slot(i)));
    offhand.hidden = isEmpty(items.offhand);
    offhand.replaceChildren(...(isEmpty(items.offhand) ? []
      : [slots.make({ region: INV_REGION.OFFHAND, index: 0, stack: items.offhand, onActivate: () => {} })]));
    drawArmor();
    const held = items.inv[27 + items.hotbarSlot];
    const id = held && !isEmpty(held) ? held.id : 0;
    if (id === heldId) return;
    // O servidor zera a Carga de ataque quando o item da mão muda; o primeiro começa carregado.
    if (heldId !== undefined) attackAt = performance.now();
    heldId = id;
    itemName.textContent = id ? displayItem(id) : '';
    nameAt = performance.now();
  }

  function drawCrosshair(frame: HudFrame, visible: boolean, now: number): void {
    onChange('crosshair', visible, show => { crosshair.style.display = show ? '' : 'none'; });
    const ticks = Math.floor((now - attackAt) / TICK);
    const strength = attackStrength(ticks, heldId ?? 0);
    const slow = (itemDef(heldId ?? 0)?.meleeCooldownTicks ?? 5) > 5;
    onChange('charge', strength < 1 ? Math.floor(strength * 17) : -1, width => {
      charge.hidden = width < 0;
      charge.style.setProperty('--w', String(Math.max(0, width - 1)));
    });
    onChange('ready', strength >= 1 && slow && frame.targeting, show => { ready.hidden = !show; });
  }

  refreshItems();
  return {
    get hidden() { return hidden; },
    refreshItems,
    announce(text) {
      actionBar.textContent = text;
      actionAt = performance.now();
    },
    attacked() { attackAt = performance.now(); },
    update(frame) {
      const now = performance.now(), tick = Math.floor(now / TICK);
      const parts = hudParts(frame.gamemode);
      onChange('mode', frame.gamemode, gamemode => {
        root.classList.toggle('mode-creative', gamemode === 1);
        root.classList.toggle('mode-spectator', !parts.hotbar);
        el('stats').hidden = !parts.status;
        hotbar.hidden = !parts.hotbar;
        offhand.classList.toggle('off', !parts.hotbar);
      });
      onChange('yaw', frame.yaw, turnCompass);
      if (parts.status) {
        onChange('healthTick', `${tick}|${frame.health}`, () => drawHealth(frame.health, tick));
        onChange('foodTick', `${tick}|${frame.hunger}|${frame.saturation}`, () => drawFood(frame.hunger, frame.saturation, tick));
        drawOxygen(frame.oxygen, now);
        onChange('xp', Math.floor(182 * Math.min(1, frame.xp / xpForLevel(frame.level))), width => {
          xpFill.style.setProperty('--w', String(width));
        });
        onChange('level', frame.level, level => { xpLevel.textContent = level > 0 ? String(level) : ''; });
      }
      drawCrosshair(frame, frame.firstPerson && parts.crosshair && !hidden, now);
      onChange('submerged', frame.submerged, kind => {
        fluid.style.background = kind === 'water' ? 'rgba(20,40,160,0.35)'
          : kind === 'lava' ? 'rgba(200,60,0,0.45)' : 'rgba(0,0,0,0)';
      });
      onChange('players', frame.showPlayers, visible => {
        players.show(visible);
        root.classList.toggle('players-open', visible);
      });
      onChange('nameOpacity', itemNameOpacity((now - nameAt) / TICK), o => { itemName.style.opacity = String(o); });
      onChange('actionOpacity', actionBarOpacity((now - actionAt) / TICK), o => { actionBar.style.opacity = String(o); });
    },
    flashDamage() {
      damage.style.background = 'rgba(255,0,0,0.3)';
      setTimeout(() => { damage.style.background = 'rgba(255,0,0,0)'; }, 150);
    },
    setPlayers: players.set,
    toggle() {
      hidden = !hidden;
      root.classList.toggle('hud-hidden', hidden);
    },
  };
}
