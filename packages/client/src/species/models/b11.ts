// Lote B11 (Gen 3) — modelos voxel das espécies novas #0320 a #0353.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b11.ts, gerado de data/art/b11.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B11 } from './art-b11.js';

export default defineModelBatch(11, 320, 353, ART_B11);
