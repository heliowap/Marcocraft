// Mapa de chunks da tela de carregamento: um quadrado por chunk, com o jogador no centro.

/** Estado de um chunk: ainda não chegou, recebido do servidor, ou com a malha pronta para desenhar. */
export type ChunkStage = 0 | 1 | 2;

const COLORS = ['#3a3942', '#8f7f58', '#5fae57'];
/** Lado aproximado do mapa, em px de GUI. */
const SIZE = 70;

export function createTerrainMap(): { element: HTMLCanvasElement; draw(radius: number, stage: (dx: number, dz: number) => ChunkStage): void } {
  const element = document.createElement('canvas');
  element.className = 'terrain-map';
  element.setAttribute('aria-hidden', 'true');
  const ctx = element.getContext('2d')!;
  return {
    element,
    draw(radius, stage) {
      const side = radius * 2 + 1;
      if (element.width !== side) {
        element.width = element.height = side;
        element.style.setProperty('--side', String(side * Math.max(1, Math.floor(SIZE / side))));
      }
      for (let dz = -radius; dz <= radius; dz++) for (let dx = -radius; dx <= radius; dx++) {
        ctx.fillStyle = COLORS[stage(dx, dz)];
        ctx.fillRect(dx + radius, dz + radius, 1, 1);
      }
    },
  };
}
