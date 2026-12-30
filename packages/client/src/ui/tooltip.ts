// Dica de item. Conteúdo e ordem: minecraft.wiki/w/Tooltip#Description_of_item_tooltip_lines.

import { isEmpty, itemDef, type ArmorSlot, type Stack } from '@marcocraft/shared';
import { displayItem } from '../aurora.js';

export interface TooltipLine { text: string; color?: string }

const GRAY = '#aaaaaa', DARK_GRAY = '#555555', BLUE = '#5555ff', GREEN = '#00aa00';
const WORN: Record<ArmorSlot, string> = { head: 'na cabeça', chest: 'no corpo', legs: 'nas pernas', feet: 'nos pés' };

let advanced = false;
/** F3+H: mostra também durabilidade e ID. Devolve o novo estado. */
export const toggleAdvancedTooltips = (): boolean => (advanced = !advanced);

/** `notes` entram logo abaixo do nome, em azul: a categoria no catálogo, por exemplo. */
export function describeStack(stack: Stack | undefined, notes: string[] = []): TooltipLine[] {
  const def = stack && !isEmpty(stack) ? itemDef(stack.id) : undefined;
  if (!stack || !def) return [];
  const lines: TooltipLine[] = [{ text: displayItem(stack.id) }, ...notes.map(text => ({ text, color: BLUE }))];
  if (def.hint) lines.push({ text: def.hint, color: GRAY });
  if (def.ranged) {
    lines.push({ text: `Usar para disparar · ${displayItem(def.ranged.ammo)}`, color: GRAY }, { text: `Dano do disparo: ${def.ranged.damage}`, color: GRAY });
  }
  if (def.damage) {
    lines.push({ text: '' }, { text: 'Quando na mão principal:', color: GRAY }, { text: ` ${def.damage} de Dano de ataque`, color: GREEN });
  }
  if (def.armor && def.armorSlot) {
    lines.push({ text: '' }, { text: `Quando ${WORN[def.armorSlot]}:`, color: GRAY }, { text: `+${def.armor} de Armadura`, color: BLUE });
  }
  if (advanced) {
    if (def.durability) lines.push({ text: `Durabilidade: ${stack.durability ?? def.durability} / ${def.durability}` });
    lines.push({ text: `#${stack.id} ${def.name}`, color: DARK_GRAY });
  }
  return lines;
}

export interface Tooltip {
  /** Mostra ao lado do ponteiro (px CSS), sem sair da tela. Sem linhas, esconde. */
  show(lines: TooltipLine[], x: number, y: number): void;
  hide(): void;
}

export function createTooltip(parent: HTMLElement): Tooltip {
  const el = document.createElement('div');
  el.className = 'g-tooltip';
  el.hidden = true;
  parent.append(el);
  let shown = '';
  return {
    show(lines, x, y) {
      el.hidden = !lines.length;
      if (el.hidden) return;
      const key = JSON.stringify(lines);
      if (key !== shown) {
        shown = key;
        el.replaceChildren(...lines.map(({ text, color }) => {
          const line = document.createElement('div');
          line.textContent = text || '\u00a0';
          if (color) line.style.color = color;
          return line;
        }));
      }
      const g = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--g')) || 1;
      // À direita e acima do ponteiro; sem espaço, passa para a esquerda. Distâncias sem fonte.
      const { offsetWidth: w, offsetHeight: h } = el;
      const right = x + 9 * g;
      el.style.left = `${Math.max(g, right + w > innerWidth ? x - 9 * g - w : right)}px`;
      el.style.top = `${Math.max(g, Math.min(y - 15 * g, innerHeight - h - g))}px`;
    },
    hide() { el.hidden = true; },
  };
}
