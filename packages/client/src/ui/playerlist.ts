// Lista de jogadores (Tab): rosto, nome e barras de ping.

import { pingBars } from './hud-rules.js';

export interface PlayerRow { name: string; operator: boolean; mode: string; ping: number }

/** Rosto próprio, 8×8, com cores tiradas do nome. */
function face(name: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 8;
  const ctx = canvas.getContext('2d')!;
  const hash = [...name].reduce((h, c) => (h * 31 + c.codePointAt(0)!) >>> 0, 7);
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  fill(`hsl(${20 + hash % 20} 50% ${45 + (hash >> 5) % 30}%)`, 0, 0, 8, 8);
  const hair = `hsl(${(hash >> 9) % 360} 45% 30%)`;
  fill(hair, 0, 0, 8, 2);
  fill(hair, 0, 2, 1, 2);
  fill(hair, 7, 2, 1, 2);
  fill('#fff', 1, 4, 2, 1);
  fill('#fff', 5, 4, 2, 1);
  fill('#2b3a8c', 2, 4, 1, 1);
  fill('#2b3a8c', 5, 4, 1, 1);
  fill('#6b3b2e', 3, 6, 2, 1);
  return canvas;
}

export function createPlayerList(root: HTMLElement): { set(players: PlayerRow[]): void; show(visible: boolean): void } {
  const list = document.createElement('div');
  list.id = 'playerlist';
  list.style.display = 'none';
  root.append(list);
  let drawn = '';
  return {
    set(players) {
      // O servidor reenvia a lista a cada segundo: só redesenha quando muda o que aparece.
      const key = JSON.stringify(players.map(p => [p.name, p.mode, pingBars(p.ping), p.ping]));
      if (key === drawn) return;
      drawn = key;
      // Uma coluna até 20 nomes, como no Java.
      list.style.setProperty('--rows', String(Math.min(20, Math.max(1, players.length))));
      list.replaceChildren(...[...players].sort((a, b) => a.name.localeCompare(b.name)).map(({ name, mode, ping }) => {
        const line = document.createElement('div');
        line.dataset.mode = mode;
        const who = document.createElement('span');
        // Nomes vêm da rede: sempre por texto, nunca por HTML.
        who.textContent = name;
        const extra = document.createElement('span');
        extra.className = 'sr';
        extra.textContent = `, ${mode}, ${ping} ms`;
        const bars = document.createElement('i');
        bars.className = 'ping';
        bars.dataset.bars = String(pingBars(ping));
        bars.style.backgroundImage = `var(--spr-ping-${pingBars(ping)})`;
        bars.title = `${ping} ms`;
        line.append(face(name), who, extra, bars);
        return line;
      }));
    },
    show(visible) { list.style.display = visible ? '' : 'none'; },
  };
}
