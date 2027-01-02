// Lote B27 (Gen 8) — modelos voxel das espécies novas #0842 a #0873.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b27.ts, gerado de data/art/b27.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B27 } from './art-b27.js';

export default defineModelBatch(27, 842, 873, ART_B27);
