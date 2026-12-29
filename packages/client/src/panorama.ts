// Panorama do menu inicial: um pedaço de terreno gerado aqui mesmo e visto por uma câmera que gira.

import { aurora } from './aurora.js';
import type { Meshes } from './meshes.js';
import type { PanoramaJob } from './panorama-worker.js';
import type { Renderer } from './renderer.js';
import type { SettingsStore } from './settings.js';
import type { ClientWorld } from './world.js';

/** Paisagem escolhida a olho: mata e água, com o terreno abaixo da câmera em volta toda. */
const VIEW = { seed: 2024, x: -500, y: 82, z: -750, yaw: 3.3, pitch: -0.16, fov: 80, time: aurora ? 17_300 : 9500 };
const RADIUS = 5;
/** Só aparece com esta área pronta; o resto chega sob a neblina. */
const REVEAL_RADIUS = 3;
const RADIANS_PER_MS = 0.00002;
/** Aparelho que não chega a isto por quadro, em média, fica com a imagem parada. */
const SLOW_FRAME_MS = 90;
const SAMPLE_FRAMES = 12;

export interface Panorama {
  /** Uma vez por quadro, enquanto não houver partida. `elapsed` em ms. */
  update(elapsed: number): void;
  /** Tira o terreno do mundo. Chame antes de receber chunks do servidor. */
  dispose(): void;
}

/** Usa o mundo e a cena da partida, que precisam estar vazios. `onReady` roda no primeiro quadro desenhado. */
export function createPanorama({ world, renderer, meshes, settings, onReady }: {
  world: ClientWorld;
  renderer: Renderer;
  meshes: Meshes;
  settings: SettingsStore;
  onReady(): void;
}): Panorama {
  const centerX = Math.floor(VIEW.x / 16), centerZ = Math.floor(VIEW.z / 16);
  const chunks: [number, number][] = [];
  for (let dx = -RADIUS; dx <= RADIUS; dx++) for (let dz = -RADIUS; dz <= RADIUS; dz++) {
    if (Math.hypot(dx, dz) <= RADIUS) chunks.push([centerX + dx, centerZ + dz]);
  }
  const distance = ([cx, cz]: [number, number]) => Math.hypot(cx - centerX, cz - centerZ);
  chunks.sort((a, b) => distance(a) - distance(b));
  const near = chunks.filter(chunk => distance(chunk) <= REVEAL_RADIUS).length;

  const workers = [0, 1].map(part => {
    const worker = new Worker(new URL('./panorama-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { world.addChunk(data.cx, data.cz, data.blocks, data.biomes); };
    worker.postMessage({ seed: VIEW.seed, chunks: chunks.filter((_, i) => i % 2 === part) } satisfies PanoramaJob);
    return worker;
  });

  renderer.setFogDist(RADIUS - 0.5); // A neblina fecha antes da borda do terreno.
  let yaw = VIEW.yaw;
  let shown = false, frozen = false, stale = true;
  let sampleMs = 0, samples = 0;
  const redraw = () => { stale = true; };
  window.addEventListener('resize', redraw);

  return {
    update(elapsed) {
      const complete = renderer.meshes.size >= chunks.length && meshes.idle;
      if (!complete) { meshes.update(); stale = true; }
      if (document.hidden || renderer.meshes.size < near) return;
      const speed = frozen ? 0 : settings.values.panoramaSpeed;
      if (!speed && !stale) return;

      if (complete && speed) {
        yaw += Math.min(elapsed, 100) * RADIANS_PER_MS * speed;
        sampleMs += Math.min(elapsed, 1000);
        if (++samples === SAMPLE_FRAMES) {
          frozen = sampleMs / samples > SLOW_FRAME_MS;
          sampleMs = samples = 0;
        }
      }
      // Aparelho lento já entra na partida com a resolução reduzida.
      if (shown && !stale || !complete) renderer.adjustResolution(elapsed);
      const { camera } = renderer;
      camera.position.set(VIEW.x, VIEW.y, VIEW.z);
      camera.rotation.set(VIEW.pitch, yaw, 0);
      if (camera.fov !== VIEW.fov) { camera.fov = VIEW.fov; camera.updateProjectionMatrix(); }
      renderer.updateSky(VIEW.time, camera.position, 0);
      renderer.render();
      stale = false;
      if (!shown) { shown = true; onReady(); }
    },
    dispose() {
      for (const worker of workers) worker.terminate();
      window.removeEventListener('resize', redraw);
      for (const { cx, cz } of [...world.chunks.values()]) {
        world.removeChunk(cx, cz);
        meshes.remove(cx, cz);
      }
    },
  };
}
