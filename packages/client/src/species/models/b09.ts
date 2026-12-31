// Lote B09 (Gen 3) — modelos voxel das espécies novas #0252 a #0285.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b09.ts, gerado de data/art/b09.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B09 } from './art-b09.js';

export default defineModelBatch(9, 252, 285, ART_B09);
