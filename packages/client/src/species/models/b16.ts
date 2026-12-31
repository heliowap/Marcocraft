// Lote B16 (Gen 5) — modelos voxel das espécies novas #0494 a #0525.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b16.ts, gerado de data/art/b16.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B16 } from './art-b16.js';

export default defineModelBatch(16, 494, 525, ART_B16);
