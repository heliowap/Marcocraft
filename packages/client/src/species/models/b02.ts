// Lote B02 (Gen 1) — modelos voxel das espécies novas #0032 a #0061.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b02.ts, gerado de data/art/b02.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B02 } from './art-b02.js';

export default defineModelBatch(2, 32, 61, ART_B02);
