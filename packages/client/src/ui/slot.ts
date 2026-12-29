// Desenho de pilhas e os slots da Barra rápida durante a partida.

import { REGION, Stack, isEmpty, itemDef } from '@marcocraft/shared';
import { displayItem } from '../aurora.js';
import type { SlotAction } from '../slot-actions.js';
import { itemIcon } from './item-icon.js';

export interface SlotSpec {
  region: number;
  index: number;
  stack: Stack | undefined;
  selected?: boolean;
  /** Clique ou toque. */
  onActivate: () => void;
}

export interface Slots {
  /** Slot da Barra rápida ou da mão secundária. Segurar com o dedo um da Barra rápida solta a pilha. */
  make(spec: SlotSpec): HTMLDivElement;
}

/** Segurar o slot para soltar: cerca de 2 s (minecraft.wiki/w/Controls#Touch, marcado lá como «verificar»). */
const HOLD_TO_DROP_MS = 2000;

/** Ícone, quantidade e barra de durabilidade dentro de `el`. Só toca o DOM quando a pilha muda. */
export function paintStack(el: HTMLElement, stack: Stack | undefined, { hideCount = false } = {}): void {
  const item = stack && !isEmpty(stack) ? stack : undefined;
  const count = item && !hideCount && item.count > 1 ? item.count : 0;
  const key = item ? `${item.id}/${count}/${item.durability ?? ''}` : '';
  if (el.dataset.painted === key) return;
  el.dataset.painted = key;
  if (!item) {
    delete el.dataset.item;
    el.replaceChildren();
    return;
  }
  el.dataset.item = String(item.id);
  const parts: HTMLElement[] = [itemIcon(item.id)];
  const max = itemDef(item.id)?.durability;
  if (max && item.durability !== undefined && item.durability < max) {
    const bar = document.createElement('div');
    bar.className = 'dur';
    const left = item.durability / max;
    bar.style.setProperty('--left', String(left));
    // Largura em px do Java, para a barra de 13 px.
    bar.style.setProperty('--dur-px', String(Math.round(13 * left)));
    bar.style.setProperty('--hue', String(Math.round(120 * left)));
    parts.push(bar);
  }
  if (count) {
    const label = document.createElement('span');
    label.className = 'cnt';
    label.textContent = String(count);
    parts.push(label);
  }
  el.replaceChildren(...parts);
}

export function createSlots(act: (action: SlotAction) => void): Slots {
  // Um só para todos e com o fim ouvido na página: o HUD refaz os slots a cada mudança de item,
  // e o elemento em que o toque começou pode não existir mais quando o dedo sai.
  let hold: { pointer: number; timer: number } | null = null;
  const release = () => { window.clearTimeout(hold?.timer); hold = null; };
  /** Só o dedo que segura o slot desiste: os outros andam e olham ao mesmo tempo. */
  const lift = (e: PointerEvent) => { if (e.pointerId === hold?.pointer) release(); };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  window.addEventListener('blur', release);
  return {
    make({ region, index, stack, selected = false, onActivate }) {
      const el = document.createElement('div');
      el.className = 'slot' + (selected ? ' sel' : '');
      el.dataset.region = String(region);
      el.dataset.index = String(index);
      paintStack(el, stack);
      const has = stack && !isEmpty(stack);
      el.setAttribute('aria-label', has ? displayItem(stack.id) : 'Slot vazio');
      el.addEventListener('pointerdown', e => {
        if (!has || region !== REGION.HOTBAR || e.pointerType === 'mouse' || hold) return;
        hold = {
          pointer: e.pointerId,
          timer: window.setTimeout(() => { hold = null; act({ type: 'drop', slot: index }); }, HOLD_TO_DROP_MS),
        };
      });
      el.addEventListener('pointerleave', lift);
      el.addEventListener('contextmenu', e => e.preventDefault());
      el.addEventListener('click', onActivate);
      return el;
    },
  };
}
