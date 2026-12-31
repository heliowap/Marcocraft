// Lote B23 (Gen 7) — modelos voxel das espécies novas #0722 a #0751.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b23.ts, gerado de data/art/b23.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B23 } from './art-b23.js';

export default defineModelBatch(23, 722, 751, ART_B23);
