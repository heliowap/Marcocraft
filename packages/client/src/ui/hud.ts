// HUD da partida: barra rápida, estados do jogador, bússola, névoas de fluido e lista de jogadores.

import './hud.css';
import { azimuthToCardinal, isEmpty, itemDef, yawToAzimuth } from '@blocaria/shared';
import { displayItem } from '../aurora.js';
import { INV_REGION, type SlotAction } from '../slot-actions.js';
import type { PlayerItems } from './items.js';
import type { Slots } from './slot.js';

export interface HudFrame {
  yaw: number;
  health: number;
  hunger: number;
  xp: number;
  level: number;
  oxygen: number;
  submerged: 'water' | 'lava' | null;
  firstPerson: boolean;
  /** Tab pressionado. */
  showPlayers: boolean;
}

export interface PlayerRow { name: string; operator: boolean; mode: string; ping: number }

export interface Hud {
  /** Uma vez por quadro. Só toca o DOM no que mudou. */
  update(frame: HudFrame): void;
  /** Os itens ou o slot ativo mudaram: redesenha a barra e mostra o nome do item na mão. */
  refreshItems(): void;
  /** Texto passageiro acima da barra rápida. */
  announce(text: string): void;
  flashDamage(): void;
  setPlayers(players: PlayerRow[]): void;
  /** Alterna o HUD inteiro (F1). */
  toggle(): void;
  readonly hidden: boolean;
}

const ANNOUNCE_MS = 2000;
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

export function createHud(root: HTMLElement, items: PlayerItems, slots: Slots, act: (action: SlotAction) => void): Hud {
  root.insertAdjacentHTML('beforeend', `
    <div id="vign"></div><div id="waterfog"></div><div id="dmgv"></div>
    <div id="crosshair">+</div>
    <div id="compass"><div id="compassInner">${compassMarks()}</div></div>
    <div id="azim"></div>
    <div id="itemname"></div>
    <div id="stats"><div id="bars"><div id="hearts"></div><div id="foods"></div></div>
      <div id="armorbar"></div><div id="xpbar"><div id="xpfill"></div><div id="xplvl"></div></div>
      <div id="oxy"></div></div>
    <div id="hotbar"></div>
    <div id="playerlist"></div>`);
  const el = (id: string) => root.querySelector<HTMLElement>('#' + id)!;
  const crosshair = el('crosshair'), compass = el('compass'), strip = el('compassInner'), azimuth = el('azim');
  const itemName = el('itemname'), hotbar = el('hotbar'), stats = el('stats'), playerList = el('playerlist');
  const hearts = el('hearts'), foods = el('foods'), armorBar = el('armorbar'), oxygenBar = el('oxy');
  const xpFill = el('xpfill'), xpLevel = el('xplvl'), damage = el('dmgv'), fluid = el('waterfog');
  const marks = [...strip.querySelectorAll<HTMLElement>('.compm')];

  let hidden = false;
  let announcedAt = 0;

  /** Executa `draw` só quando o valor muda desde o quadro anterior. */
  const last = new Map<string, unknown>();
  const onChange = <T>(key: string, value: T, draw: (value: T) => void) => {
    if (last.has(key) && Object.is(last.get(key), value)) return;
    last.set(key, value);
    draw(value);
  };
  new ResizeObserver(() => last.delete('yaw')).observe(compass);

  function icons(target: HTMLElement, draw: (i: number) => [text: string, color: string]): void {
    target.replaceChildren(...Array.from({ length: 10 }, (_, i) => {
      const icon = document.createElement('span');
      [icon.textContent, icon.style.color] = draw(i);
      return icon;
    }));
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

  function announce(text: string): void {
    itemName.textContent = text;
    announcedAt = performance.now();
  }

  function refreshItems(): void {
    hotbar.replaceChildren(...Array.from({ length: 9 }, (_, i) => slots.make({
      region: INV_REGION.HOTBAR, index: i, stack: items.inv[27 + i], selected: i === items.hotbarSlot,
      onActivate: () => act({ type: 'select', slot: i }),
    })));
    const held = items.inv[27 + items.hotbarSlot];
    if (held && !isEmpty(held)) announce(displayItem(held.id));
  }

  const armorPoints = () => items.armor.reduce((sum, s) => sum + (isEmpty(s) ? 0 : itemDef(s.id)?.armor ?? 0), 0);

  refreshItems();
  return {
    get hidden() { return hidden; },
    announce,
    refreshItems,
    update(frame) {
      onChange('yaw', frame.yaw, turnCompass);
      onChange('health', frame.health, hp => icons(hearts, i =>
        [hp >= (i + 1) * 2 ? '♥' : hp > i * 2 ? '♡' : '🖤', hp > i * 2 ? '#e33' : '#555']));
      onChange('hunger', frame.hunger, food => icons(foods, i => ['◆', food > i * 2 ? '#d93' : '#555']));
      onChange('armor', armorPoints(), armor => {
        const text = document.createElement('span');
        text.style.color = '#9ad';
        text.textContent = `${'▣'.repeat(Math.ceil(armor / 2))} ${armor}`;
        armorBar.replaceChildren(...(armor > 0 ? [text] : []));
      });
      onChange('xp', frame.xp, xp => { xpFill.style.width = `${Math.min(100, xp % 100)}%`; });
      onChange('level', frame.level, level => { xpLevel.textContent = level > 0 ? String(level) : ''; });
      onChange('oxygen', frame.oxygen, oxygen => {
        if (oxygen < 20) icons(oxygenBar, i => ['●', oxygen > i * 2 ? '#7df' : '#345']);
        else oxygenBar.replaceChildren();
      });
      onChange('submerged', frame.submerged, kind => {
        fluid.style.background = kind === 'water' ? 'rgba(20,40,160,0.35)'
          : kind === 'lava' ? 'rgba(200,60,0,0.45)' : 'rgba(0,0,0,0)';
      });
      onChange('crosshair', frame.firstPerson && !hidden, visible => { crosshair.style.display = visible ? '' : 'none'; });
      onChange('players', frame.showPlayers, visible => { playerList.style.display = visible ? 'block' : 'none'; });
      if (performance.now() - announcedAt > ANNOUNCE_MS) onChange('expired', announcedAt, () => { itemName.textContent = ''; });
    },
    flashDamage() {
      damage.style.background = 'rgba(255,0,0,0.3)';
      setTimeout(() => { damage.style.background = 'rgba(255,0,0,0)'; }, 150);
    },
    setPlayers(players) {
      // Nomes vêm da rede: sempre por texto, nunca por HTML.
      playerList.replaceChildren(...players.map(({ name, operator, mode, ping }) => {
        const line = document.createElement('div');
        const who = document.createElement('span');
        who.append(name);
        if (operator) {
          const star = document.createElement('span');
          star.style.color = '#fa5';
          star.textContent = '★';
          who.append(' ', star);
        }
        who.append(` · ${mode}`);
        const latency = document.createElement('span');
        latency.textContent = `${ping}ms`;
        line.append(who, latency);
        return line;
      }));
    },
    toggle() {
      hidden = !hidden;
      for (const part of [hotbar, stats, compass, azimuth, itemName]) part.style.display = hidden ? 'none' : '';
    },
  };
}
