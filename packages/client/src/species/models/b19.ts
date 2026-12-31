// Lote B19 (Gen 5) — modelos voxel das espécies novas #0588 a #0618.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b19.ts, gerado de data/art/b19.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B19 } from './art-b19.js';

export default defineModelBatch(19, 588, 618, ART_B19);
