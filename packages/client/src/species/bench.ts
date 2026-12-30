// Harness de medição sintética dos modelos (usado por scripts/bench-models.mjs).
// Não é importado pelo jogo nem incluído no build de produção.

import * as THREE from 'three';
import { SPECIES, type SpeciesModelSpec } from '@marcocraft/shared';
import { clearSpeciesRegistry, registryStats } from './registry.js';
import { loadSpeciesModel, modelLoaderStats, resetModelLoaderCache } from './loader.js';
import { buildSpeciesMobModel } from './render.js';
import { clearSharedGeometryCache, disposeModel, sharedGeometryStats } from '../voxels.js';

interface FrameRun {
  creatures: number;
  meshes: number;
  drawCalls: number;
  triangles: number;
  frameMsP50: number;
  frameMsP95: number;
  frameMsMax: number;
  heapMB: number | null;
}

export interface ModelBenchResult {
  loadedModels: number;
  loadedBatches: number;
  totalBoxes: number;
  averageBoxes: number;
  loadMs: number;
  geometryAfterLoad: ReturnType<typeof sharedGeometryStats>;
  heapAfterLoadMB: number | null;
  runs: FrameRun[];
}

function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return sorted[index]!;
}

function heapMB(): number | null {
  const memory = (performance as unknown as { memory?: { usedJSHeapSize?: number } }).memory;
  return memory?.usedJSHeapSize ? Math.round((memory.usedJSHeapSize / 1048576) * 10) / 10 : null;
}

function sampleRender(
  renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, frames = 36,
) {
  const gl = renderer.getContext();
  const samples: number[] = [];
  let drawCalls = 0, triangles = 0;
  const warmup = 8;
  for (let i = 0; i < frames + warmup; i++) {
    const start = performance.now();
    renderer.render(scene, camera);
    gl.finish();
    const ms = performance.now() - start;
    if (i >= warmup) samples.push(ms);
    drawCalls = renderer.info.render.calls;
    triangles = renderer.info.render.triangles;
  }
  samples.sort((a, b) => a - b);
  return {
    frameMsP50: Math.round(percentile(samples, 0.5) * 100) / 100,
    frameMsP95: Math.round(percentile(samples, 0.95) * 100) / 100,
    frameMsMax: Math.round((samples[samples.length - 1] ?? 0) * 100) / 100,
    drawCalls,
    triangles,
  };
}

export async function runModelBenchmark(): Promise<ModelBenchResult> {
  resetModelLoaderCache();
  clearSpeciesRegistry();
  clearSharedGeometryCache(true);
  const startLoad = performance.now();
  const loaded: { kind: number; spec: SpeciesModelSpec }[] = [];
  for (const species of SPECIES) {
    if (species.legacy) continue;
    const spec = await loadSpeciesModel(species.kind);
    if (spec) loaded.push({ kind: species.kind, spec });
  }
  const loadMs = Math.round((performance.now() - startLoad) * 10) / 10;
  const totalBoxes = loaded.reduce((sum, entry) => sum + entry.spec.boxes.length, 0);
  const geometryAfterLoad = sharedGeometryStats();
  const heapAfterLoad = heapMB();

  const canvas = document.getElementById('bench') as HTMLCanvasElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(1);
  renderer.setSize(800, 600, false);
  renderer.setClearColor(0x10141c, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 800 / 600, 0.1, 200);

  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = 64; atlasCanvas.height = 64;
  const actx = atlasCanvas.getContext('2d')!;
  actx.fillStyle = '#d6d0c4'; actx.fillRect(0, 0, 64, 64);
  const atlas = new THREE.CanvasTexture(atlasCanvas);

  const runs: FrameRun[] = [];
  const counts = [0, 32, 64, 96, 128, 192, 256, 384];
  for (const count of counts) {
    clearSharedGeometryCache(true);
    const models: THREE.Group[] = [];
    const span = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, count))));
    for (let i = 0; i < count; i++) {
      const entry = loaded[(i * 37 + 11) % loaded.length]!;
      const model = buildSpeciesMobModel(entry.spec, { kind: entry.kind, theme: 'aurora', atlas });
      const col = i % span, row = Math.floor(i / span);
      model.group.position.set((col - (span - 1) / 2) * 2.1, 0, (row - (span - 1) / 2) * 2.1);
      scene.add(model.group);
      models.push(model.group);
    }
    const side = span * 2.4 + 2;
    camera.position.set(0, side * 0.55 + 1.4, side * 0.85 + 2);
    camera.lookAt(0, 1.0, 0);
    camera.updateMatrixWorld();
    const sampled = sampleRender(renderer, scene, camera);
    const meshCount = models.reduce((sum, group) => {
      let n = 0;
      group.traverse(object => { if ((object as THREE.Mesh).isMesh) n++; });
      return sum + n;
    }, 0);
    runs.push({
      creatures: count,
      meshes: meshCount,
      ...sampled,
      heapMB: heapMB(),
    });
    for (const group of models) {
      scene.remove(group);
      disposeModel(group);
    }
  }
  renderer.dispose();
  atlas.dispose();
  const result: ModelBenchResult = {
    loadedModels: registryStats().models,
    loadedBatches: modelLoaderStats().loadedBatches,
    totalBoxes,
    averageBoxes: Math.round((totalBoxes / Math.max(1, loaded.length)) * 100) / 100,
    loadMs,
    geometryAfterLoad,
    heapAfterLoadMB: heapAfterLoad,
    runs,
  };
  clearSharedGeometryCache(true);
  clearSpeciesRegistry();
  resetModelLoaderCache();
  return result;
}
