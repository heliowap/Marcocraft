import { azimuthToCardinal, blockDef, isNetherX } from '@marcocraft/shared';
import { MODE_NAMES, type ClientPlayer } from '../player.js';
import type { ClientWorld } from '../world.js';

const BIOME_NAMES = ['Planície', 'Floresta', 'Deserto', 'Tundra', 'Montanha', 'Pântano', 'Oceano', 'Praia'];
const DEG = 180 / Math.PI;

export interface DebugFrame { fps: number; time: number; weather: 'limpo' | 'chuva' | 'neve'; entities: number; ping: number }

/** Para onde o ângulo do Java aponta: 0 é o sul (+Z), 90 o oeste. */
function facing(angle: number): string {
  return ['sul (+Z)', 'oeste (-X)', 'norte (-Z)', 'leste (+X)'][((Math.round(angle / 90) % 4) + 4) % 4];
}

/** Tela de depuração (F3), duas colunas. `update` uma vez por quadro; fechada, não custa nada. */
export function createDebug(el: HTMLElement, world: ClientWorld, player: ClientPlayer): { toggle(): void; update(frame: DebugFrame): void } {
  let visible = false;
  let drawn = '';
  el.append(document.createElement('div'), document.createElement('div'));
  const [left, right] = el.children;
  const fill = (column: Element, lines: string[]) => column.replaceChildren(...lines.map(text => {
    const span = document.createElement('span');
    span.textContent = text;
    return span;
  }));
  return {
    toggle() {
      visible = !visible;
      el.style.display = visible ? 'block' : 'none';
      el.parentElement?.classList.toggle('debug-open', visible);
    },
    update({ fps, time, weather, entities, ping }) {
      if (!visible) return;
      const b = player.body, azimuth = player.azimuth();
      const x = Math.floor(b.x), y = Math.floor(b.y), z = Math.floor(b.z), eye = Math.floor(player.eyeY);
      const yaw = ((((180 - player.yaw * DEG) % 360) + 540) % 360) - 180;
      const heap = (performance as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
      const hit = player.lastHit;
      const lines = [
        [
          `Marcocraft ${fps.toFixed(0)} FPS`,
          `Ping: ${ping} ms`,
          `Chunks: ${world.chunks.size}  Entidades: ${entities}`,
          '',
          `Dimensão: ${isNetherX(x) ? 'Nether' : 'superfície'}`,
          `XYZ: ${b.x.toFixed(3)} / ${b.y.toFixed(5)} / ${b.z.toFixed(3)}`,
          `Bloco: ${x} ${y} ${z}`,
          `Chunk: ${x >> 4} ${y >> 4} ${z >> 4} [${x & 15} ${y & 15} ${z & 15}]`,
          `Voltado para: ${facing(yaw)} (${yaw.toFixed(1)} / ${(-player.pitch * DEG).toFixed(1)})`,
          `Azimute: ${azimuth.toFixed(0)}° (${azimuthToCardinal(azimuth)})`,
          `Luz: céu ${world.skyAt(x, eye, z)}, bloco ${world.blkAt(x, eye, z)}`,
          `Bioma: ${BIOME_NAMES[world.biomeAt(x, z)] ?? '?'}`,
          `Dia ${Math.floor(time / 24000)}, hora ${Math.floor(time % 24000)}, clima ${weather}`,
          `Modo: ${MODE_NAMES[player.gamemode].toLowerCase()}`,
        ],
        [
          ...(heap ? [`Memória: ${Math.round(heap.usedJSHeapSize / 1048576)} / ${Math.round(heap.jsHeapSizeLimit / 1048576)} MB`] : []),
          `Tela: ${window.innerWidth}x${window.innerHeight} (${window.devicePixelRatio}x)`,
          ...(hit ? ['', `Bloco mirado: ${hit.x} ${hit.y} ${hit.z}`, blockDef(world.getBlock(hit.x, hit.y, hit.z)).name] : []),
        ],
      ];
      const key = JSON.stringify(lines);
      if (key === drawn) return;
      drawn = key;
      fill(left, lines[0]);
      fill(right, lines[1]);
    },
  };
}
