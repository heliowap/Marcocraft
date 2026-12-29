import { azimuthToCardinal } from '@blocaria/shared';
import { MODE_NAMES, type ClientPlayer } from '../player.js';
import type { ClientWorld } from '../world.js';

const BIOME_NAMES = ['Planície', 'Floresta', 'Deserto', 'Tundra', 'Montanha', 'Pântano', 'Oceano', 'Praia'];

export interface DebugFrame { fps: number; time: number; weather: 'limpo' | 'chuva' | 'neve'; entities: number; ping: number }

/** Tela de depuração (F3). `update` uma vez por quadro; fechada, não custa nada. */
export function createDebug(el: HTMLElement, world: ClientWorld, player: ClientPlayer): { toggle(): void; update(frame: DebugFrame): void } {
  let visible = false;
  return {
    toggle() {
      visible = !visible;
      el.style.display = visible ? 'block' : 'none';
    },
    update({ fps, time, weather, entities, ping }) {
      if (!visible) return;
      const b = player.body, azimuth = player.azimuth();
      const x = Math.floor(b.x), y = Math.floor(player.eyeY), z = Math.floor(b.z);
      el.textContent = [
        `Marcocraft ${fps.toFixed(0)} FPS`,
        `XYZ ${b.x.toFixed(2)} / ${b.y.toFixed(2)} / ${b.z.toFixed(2)}`,
        `Chunk ${Math.floor(b.x / 16)} ${Math.floor(b.z / 16)}`,
        `Bioma: ${BIOME_NAMES[world.biomeAt(x, z)] ?? '?'}`,
        `Azimute: ${azimuth.toFixed(0)}° (${azimuthToCardinal(azimuth)}) pitch ${(player.pitch * 57.3).toFixed(0)}°`,
        `Luz: céu ${world.skyAt(x, y, z)} bloco ${world.blkAt(x, y, z)}`,
        `Hora: ${time} (${Math.floor(time / 1000 / 60)}min)  Clima: ${weather}`,
        `Entidades: ${entities}  Chunks: ${world.chunks.size}  Ping: ${ping}ms`,
        `Modo: ${MODE_NAMES[player.gamemode].toLowerCase()}`,
      ].join('\n');
    },
  };
}
