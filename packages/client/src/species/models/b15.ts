// Lote B15 (Gen 4) — modelos voxel das espécies novas #0459 a #0493.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b15.ts, gerado de data/art/b15.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B15 } from './art-b15.js';

export default defineModelBatch(15, 459, 493, ART_B15);
