// Lote B10 (Gen 3) — modelos voxel das espécies novas #0286 a #0319.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b10.ts, gerado de data/art/b10.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B10 } from './art-b10.js';

export default defineModelBatch(10, 286, 319, ART_B10);
