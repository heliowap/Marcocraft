// Base dos 32 módulos lazy de modelo (um por lote de geração).

import {
  generateSpeciesModel, speciesArtFromEntry, speciesByNo, speciesModelMeta,
  type SpeciesArt, type SpeciesArtChunk, type SpeciesModelSpec,
} from '@marcocraft/shared';

export interface ModelBatchModule {
  readonly id: number;
  readonly firstNo: number;
  readonly lastNo: number;
  /** Constrói (uma vez) as caixas das espécies novas deste lote. */
  load(): Record<number, SpeciesModelSpec>;
}

/**
 * Monta o módulo lazy de um lote. `art` é o chunk compacto gerado por
 * scripts/build-species-art.mjs (packages/client/src/species/models/art-bNN.ts):
 * as espécies com arte autoral compilam o descritor reexecutado do chunk;
 * as demais seguem no gerador procedural (fallback até a cobertura total).
 */
export function defineModelBatch(id: number, firstNo: number, lastNo: number, art?: SpeciesArtChunk): ModelBatchModule {
  let models: Record<number, SpeciesModelSpec> | undefined;
  return {
    id, firstNo, lastNo,
    load() {
      if (!models) {
        models = {};
        const authored = new Map<number, SpeciesArt>();
        if (art) {
          for (const [key, entry] of Object.entries(art)) {
            authored.set(Number(key), speciesArtFromEntry(entry));
          }
        }
        for (let no = firstNo; no <= lastNo; no++) {
          const species = speciesByNo(no);
          if (!species || species.legacy) continue;
          const meta = speciesModelMeta(species);
          models[species.kind] = generateSpeciesModel(meta, authored.get(no));
        }
      }
      return models;
    },
  };
}
