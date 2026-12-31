// Lote B12 (Gen 3) — modelos voxel das espécies novas #0354 a #0386.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b12.ts, gerado de data/art/b12.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B12 } from './art-b12.js';

export default defineModelBatch(12, 354, 386, ART_B12);
