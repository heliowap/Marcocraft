// Carregador lazy dos modelos por lote/geração: um import() dinâmico por lote,
// com deduplicação de promessas em voo e registro no catálogo de arte.

import { isNewKind, type SpeciesModelSpec } from '@marcocraft/shared';
import { registerSpeciesModels, registryStats, speciesModel } from './registry.js';
import { MODEL_BATCHES, type ModelBatchEntry } from './models/index.js';

const batchPromises = new Map<number, Promise<Record<number, SpeciesModelSpec>>>();
const loadedBatches = new Set<number>();

export function batchForKind(kind: number): ModelBatchEntry | undefined {
  if (!Number.isInteger(kind) || kind <= 1000) return undefined;
  const no = kind - 1000;
  return MODEL_BATCHES.find(entry => no >= entry.firstNo && no <= entry.lastNo);
}

export async function loadSpeciesModel(kind: number): Promise<SpeciesModelSpec | undefined> {
  if (!isNewKind(kind)) return undefined;
  const already = speciesModel(kind);
  if (already) return already;
  const entry = batchForKind(kind);
  if (!entry) return undefined;
  let promise = batchPromises.get(entry.id);
  if (!promise) {
    promise = entry.load()
      .then(module => {
        const models = module.default.load();
        registerSpeciesModels(models);
        loadedBatches.add(entry.id);
        return models;
      })
      .catch(error => {
        batchPromises.delete(entry.id);
        throw error;
      });
    batchPromises.set(entry.id, promise);
  }
  const models = await promise;
  return models[kind] ?? speciesModel(kind);
}

export function resetModelLoaderCache(): void {
  batchPromises.clear();
  loadedBatches.clear();
}

export function modelLoaderStats(): { loadedBatches: number; pendingBatches: number; registeredModels: number } {
  return {
    loadedBatches: loadedBatches.size,
    pendingBatches: batchPromises.size,
    registeredModels: registryStats().models,
  };
}
