// Lote B08 (Gen 2) — modelos voxel das espécies novas #0219 a #0251.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b08.ts, gerado de data/art/b08.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B08 } from './art-b08.js';

export default defineModelBatch(8, 219, 251, ART_B08);
