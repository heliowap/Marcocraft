// Lote B21 (Gen 6) — modelos voxel das espécies novas #0650 a #0685.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b21.ts, gerado de data/art/b21.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B21 } from './art-b21.js';

export default defineModelBatch(21, 650, 685, ART_B21);
