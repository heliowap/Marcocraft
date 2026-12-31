// Lote B13 (Gen 4) — modelos voxel das espécies novas #0387 a #0422.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b13.ts, gerado de data/art/b13.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B13 } from './art-b13.js';

export default defineModelBatch(13, 387, 422, ART_B13);
