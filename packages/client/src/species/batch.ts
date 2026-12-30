// Base dos 32 módulos lazy de modelo (um por lote de geração).

import {
  generateSpeciesModel, speciesByNo, speciesModelMeta,
  type SpeciesModelSpec,
} from '@marcocraft/shared';

export interface ModelBatchModule {
  readonly id: number;
  readonly firstNo: number;
  readonly lastNo: number;
  /** Constrói (uma vez) as caixas das espécies novas deste lote. */
  load(): Record<number, SpeciesModelSpec>;
}

export function defineModelBatch(id: number, firstNo: number, lastNo: number): ModelBatchModule {
  let models: Record<number, SpeciesModelSpec> | undefined;
  return {
    id, firstNo, lastNo,
    load() {
      if (!models) {
        models = {};
        for (let no = firstNo; no <= lastNo; no++) {
          const species = speciesByNo(no);
          if (!species || species.legacy) continue;
          models[species.kind] = generateSpeciesModel(speciesModelMeta(species));
        }
      }
      return models;
    },
  };
}
