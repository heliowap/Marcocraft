// Lote B29 (Gen 9) — modelos voxel das espécies novas #0906 a #0935.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b29.ts, gerado de data/art/b29.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B29 } from './art-b29.js';

export default defineModelBatch(29, 906, 935, ART_B29);
