// Slot de item: desenho, dica e o único lugar onde um gesto do ponteiro vira ação.

import { Stack, isEmpty, itemDef, itemTile } from '@blocaria/shared';
import { displayItem } from '../aurora.js';
import { tileUrl } from '../atlas.js';
import type { SlotAction } from '../slot-actions.js';

/** Regiões que só existem na tela; os slots delas precisam de `onActivate`. */
export const VIEW_REGION = { CATALOG: -1, RECIPE: -2, FINISH: -3 } as const;

export interface SlotSpec {
  region: number;
  /** Índice do slot ou, nas regiões da tela, o id do item ou da receita. */
  index: number;
  stack: Stack | undefined;
  selected?: boolean;
  /** Linha extra na descrição do item. */
  note?: string;
  /** Substitui o clique comum. O slot deixa de responder ao botão secundário. */
  onActivate?: () => void;
  /** Vê o gesto antes de todos. Devolva verdadeiro para consumi-lo. */
  intercept?: (gesture: 'primary' | 'secondary', description: string) => boolean;
}

export interface Slots {
  make(spec: SlotSpec): HTMLDivElement;
  /** Chame ao remover slots da tela: o elemento removido não recebe mouseleave. */
  hideTooltip(): void;
}

function describe(stack: Stack, note?: string): string[] {
  const def = itemDef(stack.id);
  const lines = [displayItem(stack.id)];
  if (def?.durability) lines.push(`Durabilidade: ${stack.durability ?? def.durability}/${def.durability}`);
  if (def?.food) lines.push(`+${def.food} fome`);
  if (def?.ranged) lines.push(`Usar para disparar · ${displayItem(def.ranged.ammo)} · Dano ${def.ranged.damage}`);
  if (def?.damage) lines.push(`Dano: ${def.damage}`);
  if (def?.armor) lines.push(`Armadura: +${def.armor}`);
  if (note) lines.push(note);
  return lines;
}

export function itemIcon(id: number): HTMLImageElement {
  const img = document.createElement('img');
  img.src = tileUrl(itemTile(id));
  img.alt = '';
  img.draggable = false;
  return img;
}

export function createSlots(act: (action: SlotAction) => void): Slots {
  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.style.display = 'none';
  document.body.appendChild(tooltip);
  const hideTooltip = () => { tooltip.style.display = 'none'; };

  function drawStack(el: HTMLElement, stack: Stack, lines: string[]): void {
    el.dataset.item = String(stack.id);
    el.setAttribute('aria-label', lines[0]);
    el.append(itemIcon(stack.id));
    if (stack.count > 1) {
      const count = document.createElement('span');
      count.className = 'cnt';
      count.textContent = String(stack.count);
      el.append(count);
    }
    const max = itemDef(stack.id)?.durability;
    if (max && stack.durability !== undefined && stack.durability < max) {
      const bar = document.createElement('div');
      bar.className = 'dur';
      const ratio = stack.durability / max;
      bar.style.width = `calc((100% - 6px) * ${ratio})`;
      // Para quem desenha a barra de 13 px do Java, do verde ao vermelho.
      bar.style.setProperty('--dur-px', String(Math.round(13 * ratio)));
      bar.style.setProperty('--dur-hue', String(Math.round(120 * ratio)));
      el.append(bar);
    }
    el.addEventListener('mouseenter', () => {
      tooltip.style.display = 'block';
      tooltip.textContent = lines.join('\n');
    });
    el.addEventListener('mousemove', e => {
      tooltip.style.left = `${e.clientX + 12}px`;
      tooltip.style.top = `${e.clientY - 10}px`;
    });
    el.addEventListener('mouseleave', hideTooltip);
  }

  function make({ region, index, stack, selected = false, note, onActivate, intercept }: SlotSpec): HTMLDivElement {
    const el = document.createElement('div');
    el.className = 'slot' + (selected ? ' sel' : '');
    el.dataset.region = String(region);
    el.dataset.index = String(index);
    const lines = stack && !isEmpty(stack) ? describe(stack, note) : ['Slot vazio'];
    if (stack && !isEmpty(stack)) drawStack(el, stack, lines);

    const gesture = (button: 0 | 1, shift: boolean) => {
      if (intercept?.(button === 0 ? 'primary' : 'secondary', lines.join('\n'))) return;
      if (onActivate) onActivate();
      else act({ type: 'click', region, slot: index, button, shift });
    };
    el.addEventListener('click', e => gesture(0, e.shiftKey));
    if (!onActivate) {
      el.addEventListener('mousedown', e => {
        if (e.button !== 2) return;
        e.preventDefault();
        gesture(1, e.shiftKey);
      });
    }
    el.addEventListener('contextmenu', e => e.preventDefault());
    return el;
  }

  return { make, hideTooltip };
}
